// All input stays in the current browser. Only local worker code and language files are fetched.
export async function readSheet(file: File, pageNumber: number, progress: (label: string) => void) {
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose a file smaller than 15 MB.");
  if (/\.(csv|txt)$/i.test(file.name)) return file.text();
  if (!/\.pdf$/i.test(file.name)) return recognize(file, progress);

  progress("Reading PDF…");
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdf.GlobalWorkerOptions.workerSrc = "/readers/pdf.worker.min.mjs";
  const document = await pdf.getDocument({
    data: await file.arrayBuffer(), isEvalSupported: false, useSystemFonts: true,
  }).promise;
  try {
    if (pageNumber < 1 || pageNumber > document.numPages || !Number.isInteger(pageNumber)) {
      throw new Error("Choose a PDF page from 1 to " + document.numPages + ".");
    }
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    let text = "";
    for (const item of content.items) {
      if ("str" in item) text += item.str + (item.hasEOL ? "\n" : " ");
    }
    if (extractGrades(text).length) return text;

    const size = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 2400 / Math.max(size.width, size.height) });
    const canvas = window.document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext("2d")!, viewport }).promise;
    return await recognize(canvas, progress);
  } finally {
    await document.destroy();
  }
}

async function recognize(image: File | HTMLCanvasElement, progress: (label: string) => void) {
  progress("Starting local image reader…");
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    workerPath: "/readers/worker.min.js",
    corePath: "/readers/tesseract-core-lstm.wasm.js",
    langPath: location.origin + "/readers",
    workerBlobURL: false,
    logger: info => {
      if (info.status === "recognizing text") progress("Reading grades · " + Math.round(100 * info.progress) + "%");
    },
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    return (await worker.recognize(image)).data.text;
  } finally {
    await worker.terminate();
  }
}

// Avoid matching a single letter inside a subject name, grade code or word.
export function extractGrades(text: string) {
  return text.toUpperCase().replace(/([ABC])[ \t]+\+/g, "$1+")
    .match(/(?<![\w+\-])(?:[ABC]\+?|D|F)(?![\w+\-])/g) ?? [];
}

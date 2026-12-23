import { mkdirSync, copyFileSync } from "node:fs";

mkdirSync("public/readers", { recursive: true });
for (const source of [
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
]) {
  copyFileSync("node_modules/" + source, "public/readers/" + source.split("/").pop());
}

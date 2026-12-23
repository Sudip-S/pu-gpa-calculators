import { download, formatGPA, type Summary } from "./gradebook";

export async function report(heading: string, groups: Summary[], overall: Summary) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.09, 0.18, 0.21);
  const green = rgb(0.02, 0.42, 0.37);
  pdf.setTitle("PU Gradebook - " + heading);

  function addPage() {
    const page = pdf.addPage([595, 842]);
    page.drawText("PU Gradebook", { x: 40, y: 782, font: bold, size: 21, color: green });
    page.drawText(heading, { x: 40, y: 754, font: bold, size: 14, color: ink });
    page.drawText("GPA   " + formatGPA(overall.result) + "   /   4.00", { x: 413, y: 780, font: bold, size: 14, color: green });
    page.drawText(overall.result.totalCredits.toFixed(2) + " graded credits", { x: 413, y: 754, font, size: 11, color: ink });
    page.drawText("Unofficial estimate   /   Blank grades excluded   /   " + new Date().toISOString().slice(0, 10),
      { x: 40, y: 32, font, size: 10, color: ink });
    page.drawText(String(pdf.getPageCount()), { x: 540, y: 32, font, size: 10 });
    return page;
  }

  let page = addPage();
  let y = 710;
  for (const [index, group] of groups.entries()) {
    for (const [i, row] of group.rows.entries()) {
      if (!i || y < 70) {
        if (y < 70 + Math.min(group.rows.length, 7) * 22) {
          page = addPage();
          y = 710;
        }
        const title = groups.length > 1 ? "Semester " + (index + 1) + "    /    SGPA " + formatGPA(group.result) : "Subjects";
        page.drawRectangle({ x: 35, y: y - 7, width: 525, height: 24, color: rgb(.89, .96, .94) });
        for (const [x, text] of [[42, title], [423, "Credits"], [505, "Grade"]] as const) {
          page.drawText(text, { x, y, size: 11, font: bold, color: green });
        }
        y -= 27;
      }
      const name = row.subject.title;
      if (/^[ -~]+$/.test(name) && font.widthOfTextAtSize(name, 11) < 365) {
        page.drawText(name, { x: 42, y, size: 11, font, color: ink });
      } else {
        // Use browser fonts for custom titles outside Helvetica's character set.
        const canvas = document.createElement("canvas");
        canvas.width = 1100;
        canvas.height = 60;
        const ctx = canvas.getContext("2d")!;
        ctx.font = "33px sans-serif";
        ctx.fillText(name, 0, 43, 1090);
        const image = await pdf.embedPng(canvas.toDataURL());
        page.drawImage(image, { x: 42, y: y - 6, width: 365, height: 20 });
      }
      page.drawText(String(row.subject.creditHours), { x: 430, y, size: 11, font, color: ink });
      page.drawText(row.grade || "—", { x: 510, y, size: 11, font: bold, color: green });
      y -= 22;
    }
    y -= 15;
  }
  download("pu-gradebook.pdf", new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" }));
}

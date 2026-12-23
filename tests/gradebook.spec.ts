import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const grade = (page: Page, subject: string, name: string) =>
  page.getByRole("group", { name: subject + " grade" }).getByRole("button", { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(grade(page, "Communicative English", "B")).toBeEnabled();
});

test("weighted GPA distinguishes an F from a blank and preserves other semesters", async ({ page }) => {
  const score = page.locator(".score strong");
  await grade(page, "Computer Programming", "A+").click();
  await grade(page, "Communicative English", "B").click();
  await expect(score).toHaveText("3.57");
  await grade(page, "Communicative English", "B").click();
  await expect(score).toHaveText("4.00");
  await grade(page, "Communicative English", "F").click();
  await expect(score).toHaveText("2.29");
  await button(page, "Next semester").click();
  await grade(page, "Chemistry", "B").click();
  await expect(score).toHaveText("2.50");
  await button(page, "Reset semester").click();
  await button(page, "Confirm reset").click();
  await page.reload();
  await expect(score).toHaveText("2.29");
});

test("mobile bulk entry requires review and custom courses stay separate", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await button(page, "Import grades").click();
  await page.getByLabel("Paste grades").fill("A+, A, B+, B, A, A+, B");
  await button(page, "Preview grades").click();
  await expect(page.locator(".review-row")).toHaveCount(7);
  await expect(page.locator(".score strong")).toHaveText("—");
  await button(page, "Apply grades").click();
  await expect(page.locator(".score strong")).toHaveText("3.63");
  await button(page, "Quick GPA").click();
  await page.getByLabel("Subject 1", { exact: true }).fill("Art");
  await grade(page, "Art", "A").click();
  await expect(page.locator(".score strong")).toHaveText("3.75");
  await button(page, "Full CGPA").click();
  await expect(page.locator(".score strong")).toHaveText("3.63");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("target planner rounds up and flags impossible goals", async ({ page }) => {
  await button(page, "Target GPA").click();
  await button(page, "Enter manually").click();
  await page.getByLabel("Current CGPA").fill("3.25");
  await page.getByLabel("Graded credits").fill("72");
  await expect(page.locator(".answer strong")).toHaveText("3.75");
  await page.getByLabel("Target CGPA").fill("4");
  await expect(page.locator(".answer")).toContainText("out of reach");
  await page.getByLabel("Graded credits").fill("145");
  await expect(page.locator(".answer")).toContainText("No credits remaining");
});

test("offline reload, PDF import and report download", async ({ page, context }) => {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await button(page, "Import grades").click();
  await page.locator("summary").click();
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText("English    B+\nPhysics    A\nComputer   C+", { x: 50, y: 600 });
  await page.getByLabel("Marksheet", { exact: true }).setInputFiles({
    name: "sample.pdf", mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()),
  });
  await button(page, "Read file").click();
  await expect(page.getByLabel("Paste grades")).toHaveValue("B+, A, C+");
  await button(page, "Apply grades").click();
  await expect(page.locator(".score strong")).toHaveText("3.17");
  const download = page.waitForEvent("download");
  await button(page, "Download PDF").click();
  expect((await download).suggestedFilename()).toBe("pu-gradebook.pdf");
});

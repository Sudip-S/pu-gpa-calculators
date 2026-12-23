import { batches, gradePoints, type GradeLetter, type Subject } from "./batches";
import { calcGPA } from "./gpa";

export const letters = Object.keys(gradePoints) as Exclude<GradeLetter, "">[];
export type Row = { key: string; subject: Subject; grade: GradeLetter };
export type Course = { title: string; credits: string; grade: GradeLetter };
export type Book = { version: 2; grades: Record<string, GradeLetter>; quick: Course[] };
export const curriculum = batches["2010-2020"].semesters.map(semester =>
  semester.subjects.map(subject => ({
    subject, key: semester.id + ":" + (subject.code ?? subject.title),
  }))
);
const keys = new Set(curriculum.flat().map(row => row.key));
export const totalCredits = curriculum.flat().reduce((sum, row) => sum + row.subject.creditHours, 0);
export const blankCourse = (): Course => ({ title: "", credits: "3", grade: "" });
export function emptyBook(): Book {
  return { version: 2, grades: {}, quick: Array.from({ length: 4 }, blankCourse) };
}

export function validCredit(value: string) {
  return Number(value) > 0 && Number(value) <= 100 && /^\d*(?:\.\d{1,2})?$/.test(value);
}

function isGrade(value: unknown) {
  return typeof value === "string" && Object.hasOwn(gradePoints, value);
}

export function parseBook(text: string): Book {
  const data = JSON.parse(text);
  if (data?.version !== 2 || !data.grades || typeof data.grades !== "object" ||
    Array.isArray(data.grades) || !Object.entries(data.grades).every(([key, grade]) =>
      keys.has(key) && isGrade(grade)) ||
    !Array.isArray(data.quick) || !data.quick.length || data.quick.length > 50 ||
    !data.quick.every((row: Course) => row && typeof row.title === "string" &&
      row.title.length <= 100 && typeof row.credits === "string" && row.credits.length <= 16 &&
      (row.credits === "" || Number.isFinite(Number(row.credits))) &&
      (row.grade === "" || isGrade(row.grade)))) {
    throw new Error("Invalid gradebook");
  }
  return { version: 2, grades: data.grades, quick: data.quick.map(
    ({ title, credits, grade }: Course) => ({ title, credits, grade })) };
}

export function summarize(rows: Row[]) {
  return {
    rows, result: calcGPA(rows),
    credits: rows.reduce((sum, row) => sum + row.subject.creditHours, 0),
    complete: rows.every(row => row.grade),
  };
}

export type Summary = ReturnType<typeof summarize>;

export function formatGPA(result: Summary["result"]) {
  return result.totalCredits ? result.gpa.toFixed(2) : "—";
}

export function quickRows(quick: Course[]): Row[] {
  return quick.map(({ title, credits, grade }, i) => ({
    key: String(i), grade,
    subject: {
      title: title.trim() || "Subject " + (i + 1),
      creditHours: validCredit(credits) ? Number(credits) : 0,
    },
  }));
}

export function download(name: string, blob: Blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

import { gradePoints, GradeLetter, Subject } from "./batches";

export function gradeToPoint(letter: GradeLetter): number | null {
  if (!letter) return null;
  return gradePoints[letter];
}

export function calcGPA(rows: Array<{ subject: Subject; grade: GradeLetter }>) {
  let totalCredits = 0;
  let totalPoints = 0;

  for (const r of rows) {
    const gp = gradeToPoint(r.grade);
    if (gp === null) continue; // ignore unfilled
    totalCredits += r.subject.creditHours;
    totalPoints += gp * r.subject.creditHours;
  }

  const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
  return { totalCredits, totalPoints, gpa };
}
"use client";

import React, { useMemo, useState } from "react";
import { batches, BatchKey, GradeLetter } from "@/lib/batches";
import { calcGPA } from "@/lib/gpa";

const gradeOptions: GradeLetter[] = ["", "A+", "A", "B+", "B", "C+", "C", "D", "F"];

type GradeState = Record<string, GradeLetter>; 
// key format: `${semesterId}__${subjectIndex}`

export default function Page() {
  const [batch, setBatch] = useState<BatchKey>("2010-2020");
  const [grades, setGrades] = useState<GradeState>({});

  const batchData = batches[batch];

  const semesterSummaries = useMemo(() => {
    return batchData.semesters.map((sem) => {
      const rows = sem.subjects.map((subj, idx) => ({
        subject: subj,
        grade: grades[`${sem.id}__${idx}`] ?? "",
      }));
      return { sem, ...calcGPA(rows) };
    });
  }, [batchData.semesters, grades]);

  const overall = useMemo(() => {
    const allRows = batchData.semesters.flatMap((sem) =>
      sem.subjects.map((subj, idx) => ({
        subject: subj,
        grade: grades[`${sem.id}__${idx}`] ?? "",
      }))
    );
    return calcGPA(allRows);
  }, [batchData.semesters, grades]);

  function setGrade(semesterId: string, idx: number, letter: GradeLetter) {
    const key = `${semesterId}__${idx}`;
    setGrades((prev) => ({ ...prev, [key]: letter }));
  }

  function resetAll() {
    setGrades({});
  }

  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 26, marginBottom: 8 }}>PU Nepal GPA / CGPA Calculator</h1>
      <p style={{ marginTop: 0, opacity: 0.8 }}>
        Select your batch, enter grades, and get SGPA semester-wise + overall CGPA.
      </p>

      <div style={{ display: "flex", gap: 12, alignItems: "center", margin: "16px 0" }}>
        <label>
          <span style={{ display: "block", fontSize: 12, opacity: 0.7 }}>Batch</span>
          <select
            value={batch}
            onChange={(e) => {
              setBatch(e.target.value as BatchKey);
              setGrades({});
            }}
            style={{ padding: 8, minWidth: 220 }}
          >
            {Object.entries(batches).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>

        <button onClick={resetAll} style={{ padding: "8px 12px", cursor: "pointer" }}>
          Reset
        </button>

        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Overall CGPA (filled subjects only)</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{overall.gpa.toFixed(2)}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Credits counted: {overall.totalCredits}</div>
        </div>
      </div>

      {batchData.semesters.map((sem, sIdx) => {
        const summary = semesterSummaries[sIdx];

        return (
          <section key={sem.id} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12, marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>{sem.name}</h2>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, opacity: 0.7 }}>SGPA (filled only)</div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{summary.gpa.toFixed(2)}</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>Credits counted: {summary.totalCredits}</div>
              </div>
            </div>

            {sem.subjects.length === 0 ? (
              <p style={{ opacity: 0.7, marginBottom: 0 }}>
                No subjects defined for this batch/semester yet. Add them in <code>src/lib/batches.ts</code>.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
                  <thead>
                    <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
                      <th style={{ padding: 8 }}>Subject</th>
                      <th style={{ padding: 8, width: 140 }}>Credit Hours</th>
                      <th style={{ padding: 8, width: 160 }}>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sem.subjects.map((subj, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f0f0f0" }}>
                        <td style={{ padding: 8 }}>{subj.title}</td>
                        <td style={{ padding: 8 }}>{subj.creditHours}</td>
                        <td style={{ padding: 8 }}>
                          <select
                            value={grades[`${sem.id}__${idx}`] ?? ""}
                            onChange={(e) => setGrade(sem.id, idx, e.target.value as GradeLetter)}
                            style={{ padding: 6, minWidth: 90 }}
                          >
                            {gradeOptions.map((g) => (
                              <option key={g || "blank"} value={g}>
                                {g || "—"}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      <footer style={{ marginTop: 24, opacity: 0.7, fontSize: 12 }}>
        Note: CGPA/SGPA calculations use weighted average by credit hours (filled grades only).
      </footer>
    </main>
  );
}
import { useState } from "react";
import { formatGPA, letters, totalCredits, type Summary } from "@/lib/gradebook";

export function Planner({ overall }: { overall: Summary["result"] }) {
  const [target, setTarget] = useState("3.50");
  const [custom, setCustom] = useState(false);
  const [average, setAverage] = useState(overall.gpa.toFixed(2));
  const [creditInput, setCreditInput] = useState(String(overall.totalCredits));
  const [total, setTotal] = useState(String(totalCredits));
  const credits = custom ? Number(creditInput) : overall.totalCredits;
  const possible = custom ? Number(total) : totalCredits;
  const points = custom ? Number(average) * credits : overall.totalPoints;
  const remaining = possible - credits;
  const goal = Number(target);
  const required = (goal * possible - points) / remaining;
  const maximum = (points + remaining * 4) / possible;
  const valid = target !== "" && goal >= 0 && goal <= 4 && (!custom ||
    (creditInput !== "" && credits >= 0 && possible > 0 && remaining >= 0 &&
      Number.isFinite(possible) && average !== "" && Number(average) >= 0 && Number(average) <= 4));
  return (
    <section className="card planner">
      <h2>Target CGPA</h2>
      <p>Find the average you need across your remaining credits.</p>
      <div className="switches">
        <button aria-pressed={!custom} onClick={() => setCustom(false)}>Use my grades</button>
        <button aria-pressed={custom} onClick={() => setCustom(true)}>Enter manually</button>
      </div>
      <div className="fields">
        <label>Current CGPA<input type="number" min="0" max="4" step="0.01" disabled={!custom}
          value={custom ? average : overall.gpa.toFixed(2)} onChange={e => setAverage(e.target.value)} /></label>
        <label>Graded credits<input type="number" min="0" disabled={!custom}
          value={custom ? creditInput : credits} onChange={e => setCreditInput(e.target.value)} /></label>
        <label>Total program credits<input type="number" min="1" disabled={!custom}
          value={custom ? total : possible} onChange={e => setTotal(e.target.value)} /></label>
        <label>Target CGPA<input type="number" min="0" max="4" step="0.05"
          value={target} onChange={e => setTarget(e.target.value)} /></label>
      </div>
      <div className="answer" role="status">
        {!valid ? "Use GPAs between 0 and 4 and a positive program total at least as large as graded credits." :
          !remaining ? (points + 1e-9 >= goal * possible ? "Target reached." : "Target missed.") + " No credits remaining." :
          required > 4 + 1e-9 ? <>This target is out of reach. With all A+ grades, your highest possible CGPA is <strong>{maximum.toFixed(2)}</strong></> :
          required <= 0 ? "Your existing points cover this goal even with zero additional points." :
          <>Required GPA over {Number(remaining.toFixed(2))} remaining credits
            <strong>{(Math.ceil(required * 100 - 1e-8) / 100).toFixed(2)}</strong>
            Rounded up to the nearest hundredth.</>}
      </div>
      <p className="hint">Assumes every graded credit stays in your average, including F grades. Retakes are excluded from this projection.</p>
    </section>
  );
}

export function Analytics({ summaries, overall }: { summaries: Summary[]; overall: Summary }) {
  const rows = overall.rows;
  const graded = rows.filter(row => row.grade);
  const earned = graded.filter(row => row.grade !== "F").reduce((sum, r) => sum + r.subject.creditHours, 0);
  const best = Math.max(...summaries.filter(s => s.complete).map(s => s.result.gpa));
  const winners = summaries.flatMap((s, i) => s.complete && s.result.gpa === best ? [i + 1] : []);
  const percent = Math.round(100 * earned / totalCredits);
  return (
    <section className="card analytics">
      <h2>Academic progress</h2>
      <div className="stats">
        <div>Credits passed<strong>{percent}%</strong>{earned} of {totalCredits} credits</div>
        <div>Subjects remaining<strong>{rows.length - graded.length}</strong>Awaiting a grade</div>
        <div>Best complete semester<strong>{winners.length ? winners.join(", ") : "—"}</strong>
          {winners.length ? best.toFixed(2) + " SGPA" : "No semester finished"}</div>
      </div>
      <div className="charts">
        <div>
          <h3>Semester GPA</h3>
          <div className="bars">
            {summaries.map(({ result }, i) => (
              <div key={i}><span>{formatGPA(result)}</span>
                <div className="track"><div style={{ height: result.gpa * 25 + "%" }} /></div>S{i + 1}
              </div>
            ))}
          </div>
          <p className="hint">Includes partial semesters. A dash indicates no grades.</p>
        </div>
        <div>
          <h3>Grade distribution</h3>
          {letters.map(letter => {
            const count = graded.filter(row => row.grade === letter).length;
            return <div key={letter} className="distribution">{letter}
              <div className="track"><div style={{ width: 100 * count / (graded.length || 1) + "%" }} /></div>{count}</div>;
          })}
        </div>
      </div>
    </section>
  );
}

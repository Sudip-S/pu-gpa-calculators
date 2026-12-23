"use client";

import { useRef, useState } from "react";
import { gradePoints, type GradeLetter } from "@/lib/batches";
import {
  blankCourse, curriculum, download, emptyBook, formatGPA, parseBook, quickRows,
  summarize, validCredit, type Book, type Course,
} from "@/lib/gradebook";
import { report } from "@/lib/report";
import { Bulk } from "./bulk";
import { GradeButtons } from "./grade-buttons";
import { usePreferences } from "./preferences";
import { Analytics, Planner } from "./progress";
import { useGrades } from "./use-grades";

const icons = {
  moon: "M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12Z",
  sun: "M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  upload: "M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4",
  tools: "M3 7h18M3 12h18M3 17h18",
  cap: "M2 9l10-5 10 5-10 5z M6 11v6q6 4 12 0v-6 M22 9v7",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  reset: "M3 5v6h6 M3 11a9 9 0 1 1 2 7",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  saved: "M7 18H6a4 4 0 0 1-1-8 7 7 0 0 1 14 0 4 4 0 0 1-1 8h-1 M9 15l2 2 5-5",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12l5 5L20 7",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}


const modes = ["Full CGPA", "Quick GPA", "Target GPA"] as const;
type Dialog = "scale" | "reset" | "clear" | "bulk" | "tools";

export default function Page() {
  const { book, save, status } = useGrades();
  const { dark, toggle, offline, prompt } = usePreferences();
  const [mode, setMode] = useState<typeof modes[number]>("Full CGPA");
  const [index, setIndex] = useState(0);
  const [dialog, setDialog] = useState<Dialog>();
  const [backup, setBackup] = useState<Book>();
  const [error, setError] = useState("");
  const [printing, setPrinting] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const quick = mode === "Quick GPA";
  const full = mode === "Full CGPA";
  const loading = status === "loading";
  const summaries = curriculum.map(rows =>
    summarize(rows.map(row => ({ ...row, grade: book.grades[row.key] ?? "" }))));
  const overall = quick ? summarize(quickRows(book.quick)) : summarize(summaries.flatMap(s => s.rows));
  const count = overall.rows.filter(row => row.grade).length;
  const current = quick ? overall : summaries[index];
  const invalid = quick && book.quick.some(c => !validCredit(c.credits));
  const title = quick ? "Custom subjects" : "Semester " + (index + 1);

  function open(name: Dialog) {
    setBackup(undefined);
    setError("");
    setDialog(name);
    modal.current?.showModal();
  }

  function updateGrades(changes: Record<string, GradeLetter>) {
    if (quick) {
      save({ ...book, quick: book.quick.map((row, i) => ({ ...row, grade: changes[i] ?? row.grade })) });
    } else {
      const grades = { ...book.grades };
      for (const [key, grade] of Object.entries(changes)) {
        if (grade) grades[key] = grade;
        else delete grades[key];
      }
      save({ ...book, grades });
    }
  }

  function edit(i: number, change: Partial<Course>) {
    save({ ...book, quick: book.quick.map((row, j) => i === j ? { ...row, ...change } : row) });
  }

  async function exportPDF() {
    setPrinting(true);
    setError("");
    try {
      await report(quick ? "Quick GPA" : "Purbanchal University / BE Computer / 2010-2020",
        quick ? [overall] : summaries, overall);
    } catch {
      setError("Could not generate the report. Please try again.");
    } finally {
      setPrinting(false);
    }
  }

  async function importBackup(file: File) {
    setError("");
    setBackup(undefined);
    try {
      if (file.size > 100000) throw new Error();
      setBackup(parseBook(await file.text()));
    } catch {
      setError("Choose a valid PU Gradebook JSON backup. Your grades are unchanged.");
    }
  }

  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <div className="wrap bar">
          <div className="brand"><span className="logo"><Icon name="cap" /></span>PU Gradebook</div>
          <button aria-label="Grading scale" onClick={() => open("scale")}>
            <Icon name="book" /> <span>Grading scale</span>
          </button>
          <button aria-label={dark ? "Light mode" : "Dark mode"} onClick={toggle}>
            <Icon name={dark ? "sun" : "moon"} />
          </button>
          <button aria-label="Tools" onClick={() => open("tools")}><Icon name="tools" />Tools</button>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <div>
            <h1>GPA Calculator</h1>
            <p>{quick ? "Custom subjects · PU grading scale" : "Purbanchal University · BE Computer Engineering"}</p>
          </div>
          {full && <select aria-label="Curriculum batch" defaultValue="2010-2020">
            <option value="2010-2020">PU Batch 2010–2020</option>
            <option disabled value="2020+">PU Batch 2020+ (Coming soon)</option>
          </select>}
        </div>
        <div className="toolbar">
          <div className="switches" aria-label="Calculator mode" role="group">
            {modes.map(name => <button key={name} aria-pressed={name === mode}
              onClick={() => { setMode(name); setError(""); }}>{name}</button>)}
          </div>
          {mode !== "Target GPA" && <button className="outline pdf" disabled={!count || invalid || printing}
            onClick={exportPDF}><Icon name="down" />{printing ? "Preparing…" : "Download PDF"}</button>}
        </div>
        {error && !dialog && <p role="alert">{error}</p>}
        <div className="dashboard">
          <aside>
            <section className="overall" aria-live="polite" aria-atomic="true">
              <h2>{quick ? "Quick GPA" : "Overall CGPA"}</h2>
              <div className="score"><strong>{invalid ? "—" : formatGPA(overall.result)}</strong> / 4.00</div>
              <p>{invalid ? "Check credit values" :
                count + " of " + overall.rows.length + " subjects · " +
                Number(overall.result.totalCredits.toFixed(2)) + " credits"}</p>
            </section>
            {full && <><nav className="card" aria-label="Semesters">
              <div className="nav-heading">Semesters <span>SGPA</span></div>
              {summaries.map(({ result, complete }, i) => (
                <button key={i} aria-current={index === i ? "step" : undefined}
                  onClick={() => setIndex(i)}>
                  <span className={complete ? "number done" : "number"}>
                    {complete ? <Icon name="check" /> : i + 1}
                  </span>
                  Semester {i + 1}
                  <span className="nav-gpa">{formatGPA(result)}</span>
                </button>
              ))}
            </nav>
            <select className="mobile-nav" aria-label="Choose semester" value={index}
              onChange={(event) => setIndex(Number(event.target.value))}>
              {summaries.map(({ result }, i) => (
                <option key={i} value={i}>
                  Semester {i + 1} {result.totalCredits ? " · SGPA " + formatGPA(result) : ""}
                </option>
              ))}
            </select>
          </>}
            {!full && <div className="card sidebar-note">
              <h3>{quick ? "A separate worksheet" : "Planning with your grades"}</h3>
              <p>{quick ? "Add subjects and credits for any semester. Your university grades stay separate." :
                "Use your Full CGPA results, or enter a different starting point. Planning won’t change your grades."}</p>
            </div>}
          </aside>
          {mode === "Target GPA" ? <Planner overall={overall.result} /> :
          <section className="card semester" ref={panel} tabIndex={-1} aria-labelledby="semester">
            <div className="semester-head">
              <div>
                <h2 id="semester">{title}</h2>
                <p>{!quick && "Year " + (Math.floor(index / 2) + 1) + " · "}{current.rows.length} subjects
                  {!invalid && " · " + Number(current.credits.toFixed(2)) + " credits"}</p>
              </div>
              {!quick && <div className="sgpa" aria-live="polite" aria-atomic="true">
                SGPA <strong>{formatGPA(current.result)}</strong>
              </div>}
            </div>
            <div className="entry-tools">
              <button disabled={loading} onClick={() => open("bulk")}><Icon name="upload" />Import grades</button>
              <button disabled={loading || (!quick && !current.result.totalCredits)} onClick={() => open("clear")}>
                <Icon name="reset" />{quick ? "Reset worksheet" : "Reset semester"}
              </button>
            </div>
            {invalid && <p role="alert">Use credits above 0 and up to 100, with up to two decimal places.</p>}
            <table className="entry" aria-label={title + " grades"}>
              <thead><tr><th>Subject</th><th>Credits</th><th>Grade</th></tr></thead>
              <tbody>
                {current.rows.map(({ subject, key, grade }, i) => (
                  <tr key={key}>
                    <th scope="row">{quick ?
                      <div className="custom-name">
                        <button disabled={loading || book.quick.length === 1} aria-label={"Remove subject " + (i + 1)}
                          onClick={() => save({ ...book, quick: book.quick.filter((_, j) => j !== i) })}><Icon name="close" /></button>
                        <input aria-label={"Subject " + (i + 1)} placeholder={"Subject " + (i + 1)}
                          disabled={loading} maxLength={100} value={book.quick[i].title}
                          onChange={e => edit(i, { title: e.target.value })} />
                      </div> : subject.title}</th>
                    <td>{quick ? <input aria-label={"Credits " + (i + 1)} type="number" step=".01" min=".01" max="100"
                      disabled={loading} aria-invalid={!validCredit(book.quick[i].credits)}
                      value={book.quick[i].credits} onChange={e => edit(i, { credits: e.target.value.slice(0, 16) })} />
                      : <>{subject.creditHours}<span className="unit"> credits</span></>}</td>
                    <td><GradeButtons subject={subject.title} grade={grade} disabled={loading}
                      onChange={value => updateGrades({ [key]: value })} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="actions">
              <span role="status" className={status}>
                {status === "saved" && <Icon name="saved" />}
                {status === "unavailable" ? "Saving unavailable in this browser" :
                  loading ? "Loading grades…" : "Saved in this browser"}
              </span>
              {quick ? <button className="primary" disabled={loading || book.quick.length >= 50}
                onClick={() => save({ ...book, quick: [...book.quick, blankCourse()] })}>+ Add subject</button> :
                <button className="primary" onClick={() => {
                  if (index === summaries.length - 1) {
                    document.querySelector(".analytics")?.scrollIntoView();
                  } else {
                    setIndex(index + 1);
                    panel.current?.focus({ preventScroll: true });
                    if ((panel.current?.getBoundingClientRect().top ?? 0) < 90) panel.current?.scrollIntoView();
                  }
                }}>{index === summaries.length - 1 ? "View progress" : "Next semester"} <Icon name="arrow" /></button>}
            </div>
          </section>}
          {full && <Analytics summaries={summaries} overall={overall} />}
        </div>
        <footer>Unofficial estimates. Select a grade again to clear it. Blank grades are excluded.</footer>
      </main>

      <dialog ref={modal} aria-labelledby="dialog-title" onClose={() => { setDialog(undefined); setError(""); }}>
        <button className="close" aria-label="Close" onClick={() => modal.current?.close()}><Icon name="close" /></button>
        {dialog === "scale" && <><h2 id="dialog-title">Grading scale</h2>
        <p>Each grade earns points per credit. Blank grades are excluded. An F counts toward credits and earns zero points.</p>
        <dl>
          {Object.entries(gradePoints).map(([letter, points]) => (
            <div key={letter}><dt>{letter}</dt><dd>{points.toFixed(2)}</dd></div>
          ))}
        </dl>
        <p>Multiply each grade’s points by its credits. Divide their sum by the graded credits for one semester (SGPA) or all semesters (CGPA).</p>
      </>}
        {dialog === "bulk" && <Bulk rows={current.rows} apply={values => {
          updateGrades(Object.fromEntries(current.rows.flatMap((row, i) => values[i] ? [[row.key, values[i]]] : [])));
          modal.current?.close();
        }} />}
        {(dialog === "clear" || dialog === "reset") && <>
          <h2 id="dialog-title">{dialog === "reset" ? "Reset all data?" : "Reset " + title.toLowerCase() + "?"}</h2>
          <p>{dialog === "reset" ? "This erases all eight semesters and your Quick GPA worksheet." :
            quick ? "Only your custom worksheet will be cleared." : "Only grades in this semester will be cleared."} You can’t undo this.</p>
          <form method="dialog" className="choices">
            <button>Cancel</button>
            <button className="primary danger" onClick={() => {
              if (dialog === "reset") save(emptyBook());
              else if (quick) save({ ...book, quick: emptyBook().quick });
              else updateGrades(Object.fromEntries(current.rows.map(row => [row.key, ""])));
            }}>Confirm reset</button>
          </form>
        </>}
        {dialog === "tools" && <>
          <h2 id="dialog-title">Gradebook tools</h2>
          <h3>Back up your grades</h3>
          <p>Save both worksheets to a JSON file. Keep it private. Anyone with the file can read the grades.</p>
          <button className="outline" disabled={loading} onClick={() =>
            download("pu-gradebook.json", new Blob([JSON.stringify(book)], { type: "application/json" }))}>Export backup</button>
          <label className="restore">Import backup
            <input type="file" accept=".json" onChange={e => {
              const file = e.target.files?.[0];
              if (file) importBackup(file);
            }} />
          </label>
          {error && <p role="alert">{error}</p>}
          {backup && <>
            <p>Replace both worksheets with {Object.keys(backup.grades).length} university grades and {backup.quick.length} custom rows?</p>
            <button className="primary" onClick={() => { save(backup); modal.current?.close(); }}>Replace worksheets</button>
          </>}
          <h3>Install &amp; offline access</h3>
          <p>{offline ? "Ready offline on this device." : "Offline access requires a production build and a successful first visit."}
            {" "}Use your browser’s Install app or Add to Home Screen option when available.</p>
          {prompt && <button className="outline" onClick={prompt}>Install app</button>}
          <button className="reset-all" disabled={loading} onClick={() => setDialog("reset")}>Reset all data</button>
        </>}
      </dialog>
    </div>
  );
}

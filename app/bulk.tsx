import { useState } from "react";
import { letters, type Row } from "@/lib/gradebook";
import type { GradeLetter } from "@/lib/batches";
import { extractGrades, readSheet } from "@/lib/reader";

export function Bulk({ rows, apply }: { rows: Row[]; apply: (values: GradeLetter[]) => void }) {
  const [text, setText] = useState("");
  const [values, setValues] = useState<GradeLetter[]>([]);
  const [file, setFile] = useState<File>();
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  function preview(input: string) {
    const tokens = input.toUpperCase().trim().split(/[,;\s]+/);
    if (!input.trim() || tokens.length > rows.length ||
      tokens.some(token => token !== "-" && !letters.some(g => g === token)) ||
      /[,;]\s*[,;]|^[,;]|[,;]$/.test(input.trim())) {
      setMessage("Enter up to " + rows.length + " grades. Use a dash to skip a subject. Check for unsupported grades or empty entries.");
      setValues([]);
      return;
    }
    setMessage("");
    setValues(rows.map((_, i) => tokens[i] && tokens[i] !== "-" ? tokens[i] as GradeLetter : ""));
  }

  async function scan() {
    if (!file) return;
    setValues([]);
    setMessage("");
    setBusy("Reading file…");
    try {
      const tokens = extractGrades(await readSheet(file, page, setBusy));
      const input = tokens.join(", ");
      setText(input);
      if (!tokens.length) setMessage("No grades detected. Try a clearer crop or paste the grades.");
      else {
        preview(input);
        setMessage(tokens.length + " grades detected. " + (tokens.length > rows.length ?
          "Remove extra grades before previewing." : "Check the order and correct any misread grades."));
      }
    } catch (error) {
      setMessage(error instanceof Error && error.message.startsWith("Choose") ? error.message :
        "Could not read this file. Try a clear PNG, JPEG or unlocked PDF, or paste grades.");
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <h2 id="dialog-title">Import grades</h2>
      <p>Paste grades in subject order. Use a dash to keep a subject unchanged.</p>
      <textarea aria-label="Paste grades" placeholder="A+, A, B+, B, A, A+, B" disabled={!!busy}
        value={text} onChange={e => { setText(e.target.value); setValues([]); setMessage(""); }} />
      <button className="primary" disabled={!text.trim() || !!busy} onClick={() => preview(text)}>Preview grades</button>
      <details>
        <summary>Read a marksheet or file</summary>
        <p>Use a clear image of the grade column, one PDF page, CSV or text. Recognition runs on this device and may miss or misread grades.</p>
        <input type="file" aria-label="Marksheet" disabled={!!busy} accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv"
          onChange={e => { setFile(e.target.files?.[0]); setPage(1); setValues([]); setMessage(""); }} />
        {file?.name.toLowerCase().endsWith(".pdf") && <label>PDF page
          <input type="number" min="1" value={page} disabled={!!busy}
            onChange={e => { setPage(Number(e.target.value)); setValues([]); }} /></label>}
        <button className="outline" disabled={!!busy || !file} onClick={scan}>Read file</button>
      </details>
      <p role="status">{busy || message}</p>
      {values.length > 0 && <>
        <h3>Review subject order</h3>
        {rows.map(({ subject, key, grade }, i) => (
          <label key={key} className="review-row">{subject.title}
            <select value={values[i]} onChange={e => setValues(values.map((value, j) =>
              i === j ? e.target.value as GradeLetter : value))}>
              <option value="">Keep {grade || "blank"}</option>
              {letters.map(g => <option key={g}>{g}</option>)}
            </select>
          </label>
        ))}
        <button className="primary" disabled={!values.some(Boolean)} onClick={() => apply(values)}>Apply grades</button>
      </>}
    </>
  );
}

import { letters } from "@/lib/gradebook";
import type { GradeLetter } from "@/lib/batches";

type Props = {
  subject: string;
  grade: GradeLetter;
  onChange: (value: GradeLetter) => void;
  disabled: boolean;
};

export function GradeButtons({ subject, grade, onChange, disabled }: Props) {
  return (
    <div className="grades" role="group" aria-label={subject + " grade"}>
      {letters.map((letter, i) => (
        <button key={letter} disabled={disabled} aria-pressed={grade === letter}
          tabIndex={grade === letter || (!grade && !i) ? 0 : -1}
          onKeyDown={event => {
            const button = event.currentTarget;
            const group = button.parentElement!;
            const row = group.closest("tr")!;
            const moves: Record<string, Element | null> = {
              ArrowRight: button.nextElementSibling ?? group.firstElementChild,
              ArrowLeft: button.previousElementSibling ?? group.lastElementChild,
              ArrowUp: row.previousElementSibling?.querySelectorAll(".grades button")[i] ?? null,
              ArrowDown: row.nextElementSibling?.querySelectorAll(".grades button")[i] ?? null,
            };
            if (moves[event.key] instanceof HTMLElement) {
              event.preventDefault();
              (moves[event.key] as HTMLElement).focus();
            }
            if (event.key === "Delete" || event.key === "Backspace") {
              event.preventDefault();
              onChange("");
            }
          }}
          onClick={event => {
            onChange(grade === letter ? "" : letter);
            if (grade !== letter && event.detail && window.matchMedia("(max-width: 790px)").matches) {
              const next = event.currentTarget.closest("tr")?.nextElementSibling;
              next?.querySelector<HTMLButtonElement>(".grades button[tabindex='0']")?.focus({ preventScroll: true });
              next?.scrollIntoView({ block: "nearest" });
            }
          }}>{letter}</button>
      ))}
    </div>
  );
}

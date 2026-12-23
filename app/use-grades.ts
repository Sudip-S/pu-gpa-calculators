import { useEffect, useState } from "react";
import { emptyBook, parseBook, type Book } from "@/lib/gradebook";

const storageKey = "pu-gpa:gradebook:v2";
const legacyKey = "pu-gpa:2010-2020:v1";

export function useGrades() {
  const [book, setBook] = useState(emptyBook);
  const [status, setStatus] = useState<"loading" | "saved" | "unavailable">("loading");

  useEffect(() => {
    function restore() {
      try {
        const saved = localStorage.getItem(storageKey);
        const legacy = !saved && localStorage.getItem(legacyKey);
        if (saved) setBook(parseBook(saved));
        else if (legacy) setBook(parseBook(JSON.stringify({ ...emptyBook(), grades: JSON.parse(legacy) })));
        else setBook(emptyBook());
        setStatus("saved");
      } catch {
        setStatus("unavailable");
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) restore();
    }
    restore();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function save(next: Book) {
    setBook(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      localStorage.removeItem(legacyKey);
      setStatus("saved");
    } catch {
      setStatus("unavailable");
    }
  }

  return { book, status, save };
}

import { useEffect, useRef, useState } from "react";

/** State kept on this device under one key per signed-in user. Falls back to plain state if storage is blocked. */
export function useDeviceState<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const initialRef = useRef(initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      setValue(raw ? (JSON.parse(raw) as T) : initialRef.current);
    } catch {
      setValue(initialRef.current);
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked or full */
    }
  }, [key, value, ready]);

  return [value, setValue, ready];
}

/** Builds a CSV file and starts a download in the browser. */
export function downloadCsv(fileName: string, rows: (string | number)[][]) {
  const esc = (c: string | number) => {
    const s = String(c);
    // Stop spreadsheet apps treating a cell as a formula.
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

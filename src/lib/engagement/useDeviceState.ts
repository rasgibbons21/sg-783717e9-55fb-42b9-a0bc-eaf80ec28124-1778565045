import { useCallback, useEffect, useState } from "react";

const EVENT = "sbw-device-change";

/** A value kept in this browser, shared live between every component and tab that reads the same key. */
export function useDeviceState<T>(key: string, fallback: T, clean: (raw: unknown) => T = (raw) => raw as T): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const raw = window.localStorage.getItem(key);
        setValue(raw ? clean(JSON.parse(raw)) : fallback);
      } catch {
        setValue(fallback);
      }
    };
    read();
    setReady(true);
    const onChange = (e: Event) => {
      if (e instanceof StorageEvent ? e.key === key || e.key === null : (e as CustomEvent<string>).detail === key) read();
    };
    window.addEventListener("storage", onChange);
    window.addEventListener(EVENT, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(EVENT, onChange);
    };
    // fallback and clean are treated as fixed for a key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(v));
          queueMicrotask(() => window.dispatchEvent(new CustomEvent(EVENT, { detail: key })));
        } catch {
          // Storage can be full or blocked; the change still shows for this visit.
        }
        return v;
      });
    },
    [key],
  );

  return [value, update, ready];
}

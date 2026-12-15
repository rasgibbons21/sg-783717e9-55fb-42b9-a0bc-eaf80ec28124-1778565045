import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as typedClient } from "@/integrations/supabase/client";
import { EMPTY_ACADEMY, normalizeAcademy, type AcademyState } from "./progress";

const db = typedClient as unknown as SupabaseClient;
const TABLE = "income_academy_progress";
const deviceKey = (userId: string | null) => `sbw-income-academy-${userId ?? "guest"}`;
const notesKey = (userId: string | null) => `sbw-income-academy-notes-${userId ?? "guest"}`;

/** "account" once the income_academy_progress table exists; "device" keeps progress in this browser until then. */
export type AcademySaveMode = "account" | "device";

function readDevice(userId: string | null): AcademyState | null {
  try {
    const raw = window.localStorage.getItem(deviceKey(userId));
    return raw ? normalizeAcademy(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeDevice(userId: string | null, state: AcademyState) {
  try {
    window.localStorage.setItem(deviceKey(userId), JSON.stringify(state));
  } catch {
    // Storage can be full or blocked; progress still works for this visit.
  }
}

const hasProgress = (s: AcademyState) => Object.keys(s.courses).length > 0 || !!s.finder;

export function useIncomeAcademy(userId: string | null) {
  const [state, setState] = useState<AcademyState>(EMPTY_ACADEMY);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<AcademySaveMode>("device");
  const modeRef = useRef<AcademySaveMode>("device");

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    (async () => {
      const device = readDevice(userId);
      let next = device ?? EMPTY_ACADEMY;
      let nextMode: AcademySaveMode = "device";
      if (userId) {
        const { data, error } = await db.from(TABLE).select("user_id, progress").eq("user_id", userId).maybeSingle();
        if (!error) {
          nextMode = "account";
          const fromAccount = data ? normalizeAcademy(data.progress) : null;
          if (fromAccount && hasProgress(fromAccount)) next = fromAccount;
          else if (device && hasProgress(device)) await db.from(TABLE).upsert({ user_id: userId, progress: device, updated_at: new Date().toISOString() });
        }
      }
      if (cancelled) return;
      modeRef.current = nextMode;
      setMode(nextMode);
      setState(next);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const update = useCallback(
    (change: (s: AcademyState) => AcademyState) => {
      setState((prev) => {
        const next = change(prev);
        if (next === prev) return prev;
        writeDevice(userId, next);
        if (userId && modeRef.current === "account") {
          void db
            .from(TABLE)
            .upsert({ user_id: userId, progress: next, updated_at: new Date().toISOString() })
            .then(({ error }) => {
              if (error) {
                modeRef.current = "device";
                setMode("device");
              }
            });
        }
        return next;
      });
    },
    [userId],
  );

  return { state, loaded, mode, update };
}

/** Assignment answers stay on her device: they can be personal, and they're hers to keep. */
export function readNote(userId: string | null, key: string): string {
  try {
    const raw = window.localStorage.getItem(notesKey(userId));
    const all = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    return typeof all[key] === "string" ? all[key] : "";
  } catch {
    return "";
  }
}

export function writeNote(userId: string | null, key: string, value: string) {
  try {
    const raw = window.localStorage.getItem(notesKey(userId));
    const all = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    if (value.trim()) all[key] = value.slice(0, 5000);
    else delete all[key];
    window.localStorage.setItem(notesKey(userId), JSON.stringify(all));
  } catch {
    // Ignore storage errors; the box still shows what she typed.
  }
}

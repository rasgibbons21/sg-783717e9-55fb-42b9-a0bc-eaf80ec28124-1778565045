import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as typedClient } from "@/integrations/supabase/client";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { EMPTY_LAB, mergeLab, normalizeLab, type LabProject, type LabState } from "./model";

const db = typedClient as unknown as SupabaseClient;
const TABLE = "lab_workspace";
const deviceKey = (userId: string | null) => `sbw-lab-v1:${userId ?? "guest"}`;

/** "account" once the lab_workspace table exists and she's signed in; "device" keeps projects in this browser. */
export type LabSaveMode = "account" | "device";

function readDevice(userId: string | null): LabState | null {
  try {
    const raw = window.localStorage.getItem(deviceKey(userId));
    return raw ? normalizeLab(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeDevice(userId: string | null, state: LabState) {
  try {
    window.localStorage.setItem(deviceKey(userId), JSON.stringify(state));
  } catch {
    /* storage blocked or full */
  }
}

/** Bloom Product Lab projects: saved to her account when it can be, and always on this device as a backup. */
export function useLab() {
  const { userId } = useSubscription();
  const uid = userId ?? null;
  const [state, setState] = useState<LabState>(EMPTY_LAB);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<LabSaveMode>("device");
  const modeRef = useRef<LabSaveMode>("device");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    (async () => {
      const device = readDevice(uid) ?? EMPTY_LAB;
      let next = device;
      let nextMode: LabSaveMode = "device";
      if (uid) {
        const { data, error } = await db.from(TABLE).select("user_id, data").eq("user_id", uid).maybeSingle();
        if (!error) {
          nextMode = "account";
          next = mergeLab(data ? normalizeLab(data.data) : EMPTY_LAB, device);
          if (next.projects.length !== (data ? normalizeLab(data.data).projects.length : 0)) {
            await db.from(TABLE).upsert({ user_id: uid, data: next, updated_at: new Date().toISOString() });
          }
        }
      }
      if (cancelled) return;
      modeRef.current = nextMode;
      setMode(nextMode);
      setState(next);
      writeDevice(uid, next);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const pushToAccount = useCallback(
    (next: LabState) => {
      if (!uid || modeRef.current !== "account") return;
      if (timer.current) clearTimeout(timer.current);
      // Typing saves often, so wait for a short pause before writing to the account.
      timer.current = setTimeout(() => {
        void db
          .from(TABLE)
          .upsert({ user_id: uid, data: next, updated_at: new Date().toISOString() })
          .then(({ error }) => {
            if (error) {
              modeRef.current = "device";
              setMode("device");
            }
          });
      }, 800);
    },
    [uid],
  );

  const save = useCallback(
    (fn: (s: LabState) => LabState) => {
      setState((prev) => {
        const next = fn(prev);
        writeDevice(uid, next);
        pushToAccount(next);
        return next;
      });
    },
    [uid, pushToAccount],
  );

  const updateProject = useCallback(
    (id: string, fn: (p: LabProject) => LabProject) => save((s) => ({ projects: s.projects.map((p) => (p.id === id ? fn(p) : p)) })),
    [save],
  );

  return { state, ready, save, updateProject, mode, signedIn: !!uid };
}

import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as typedClient } from "@/integrations/supabase/client";
import { EMPTY_JOURNEY, normalizeJourney, type JourneyState } from "./logic";

const db = typedClient as unknown as SupabaseClient;
const deviceKey = (userId: string | null) => `sbw-journey-${userId ?? "guest"}`;

/** "account" once the journey_progress table exists; "device" keeps progress in this browser until then. */
export type JourneySaveMode = "account" | "device";

function readDevice(userId: string | null): JourneyState | null {
  try {
    const raw = window.localStorage.getItem(deviceKey(userId));
    return raw ? normalizeJourney(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeDevice(userId: string | null, state: JourneyState) {
  try {
    window.localStorage.setItem(deviceKey(userId), JSON.stringify(state));
  } catch {
    // Storage can be full or blocked; the journey still works for this visit.
  }
}

const toRow = (userId: string, s: JourneyState) => ({
  user_id: userId,
  answers: s.answers ?? {},
  start_stage: s.startStage,
  done_steps: s.doneSteps,
  skipped_stages: s.skippedStages,
  challenges_done: s.challengesDone,
  updated_at: new Date().toISOString(),
});

export function useJourney(userId: string | null) {
  const [state, setState] = useState<JourneyState>(EMPTY_JOURNEY);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<JourneySaveMode>("device");
  const modeRef = useRef<JourneySaveMode>("device");

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    (async () => {
      const device = readDevice(userId);
      let next = device ?? EMPTY_JOURNEY;
      let nextMode: JourneySaveMode = "device";
      if (userId) {
        const { data, error } = await db.from("journey_progress").select("*").eq("user_id", userId).maybeSingle();
        if (!error) {
          nextMode = "account";
          if (data) next = normalizeJourney(data);
          else if (device) await db.from("journey_progress").upsert(toRow(userId, device));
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
    (change: (s: JourneyState) => JourneyState) => {
      setState((prev) => {
        const next = change(prev);
        writeDevice(userId, next);
        if (userId && modeRef.current === "account") {
          void db
            .from("journey_progress")
            .upsert(toRow(userId, next))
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

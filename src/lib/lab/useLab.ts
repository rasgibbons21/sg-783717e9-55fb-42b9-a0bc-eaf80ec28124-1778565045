import { useCallback, useMemo } from "react";
import { useDeviceState } from "@/lib/business/localStore";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { EMPTY_LAB, normalizeLab, type LabProject, type LabState } from "./model";

/** Bloom Product Lab projects, saved on this device for each signed-in member (or a guest). */
export function useLab() {
  const { userId } = useSubscription();
  const [raw, setRaw, ready] = useDeviceState<LabState>(`sbw-lab-v1:${userId ?? "guest"}`, EMPTY_LAB);
  const state = useMemo(() => normalizeLab(raw), [raw]);

  const save = useCallback((fn: (s: LabState) => LabState) => setRaw((prev) => fn(normalizeLab(prev))), [setRaw]);

  const updateProject = useCallback(
    (id: string, fn: (p: LabProject) => LabProject) => save((s) => ({ projects: s.projects.map((p) => (p.id === id ? fn(p) : p)) })),
    [save],
  );

  return { state, ready, save, updateProject, signedIn: !!userId };
}

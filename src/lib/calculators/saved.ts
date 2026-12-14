import type { RawInputs } from "./engine";

/** A result the person chose to keep. It stays in this browser only. */
export interface SavedResult {
  id: string;
  calcId: string;
  /** ISO time it was saved. */
  at: string;
  currency: string;
  headline: string;
  inputs: RawInputs;
}

export const SAVED_KEY = "sbw-calc-saved";
export const MAX_SAVED = 30;

/** Adds a result to the front of the list, keeping at most MAX_SAVED. */
export function addSaved(list: SavedResult[], item: SavedResult): SavedResult[] {
  return [item, ...list.filter((s) => s.id !== item.id)].slice(0, MAX_SAVED);
}

export function removeSaved(list: SavedResult[], id: string): SavedResult[] {
  return list.filter((s) => s.id !== id);
}

/** Reads a stored list, dropping anything that doesn't look like a saved result. */
export function readSaved(raw: unknown): SavedResult[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (s): s is SavedResult =>
        !!s &&
        typeof s === "object" &&
        typeof (s as SavedResult).id === "string" &&
        typeof (s as SavedResult).calcId === "string" &&
        typeof (s as SavedResult).headline === "string" &&
        typeof (s as SavedResult).at === "string" &&
        typeof (s as SavedResult).currency === "string" &&
        !!(s as SavedResult).inputs &&
        typeof (s as SavedResult).inputs === "object",
    )
    .slice(0, MAX_SAVED);
}

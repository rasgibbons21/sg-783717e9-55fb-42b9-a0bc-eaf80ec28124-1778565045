/** Ask Pansy to pop up and celebrate (PansyCheer listens for this). Safe to call on the server; it does nothing there. */
export const CHEER_EVENT = "pansy:cheer";

export function cheerPansy() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CHEER_EVENT));
}

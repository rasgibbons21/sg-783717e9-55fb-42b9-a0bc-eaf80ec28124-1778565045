/**
 * Where the "confirm your email" link sends a new member back to.
 * Each Bloom app signs people up on its own address, so the link has to come back to that same address:
 * the sign-in code it carries can only be finished in the browser, on the address, that asked for it.
 * Supabase only follows addresses on its Redirect URLs list; anything else falls back to its Site URL.
 */
import { MAIN_ORIGIN } from "@/lib/apps";

/** shebloomswealth.app and its own subdomains (income., money.), https only. */
const OUR_ORIGIN = /^https:\/\/([a-z0-9-]+\.)?shebloomswealth\.app$/;

/** The address she is on, if it is one of ours; otherwise the main site. */
export function authOrigin(origin: string | null | undefined): string {
  return origin && OUR_ORIGIN.test(origin) ? origin : MAIN_ORIGIN;
}

export function authCallbackUrl(origin: string | null | undefined): string {
  return `${authOrigin(origin)}/auth/callback`;
}

/**
 * Where the password reset email sends her. Like the confirmation link, it has to come back to the
 * address that asked for it (Bloom Income, Bloom Money or the main site), or the link can't finish.
 */
export function passwordResetUrl(origin: string | null | undefined): string {
  return `${authOrigin(origin)}/reset-password`;
}

/** Where to go after confirming, kept in the browser while the member opens her email. */
export const RETURN_TO_KEY = "sbw.afterConfirm";
const KEEP_MS = 7 * 86_400_000;

export function rememberReturnTo(returnTo: string | null | undefined, now = Date.now()) {
  try {
    if (returnTo) window.localStorage.setItem(RETURN_TO_KEY, JSON.stringify({ returnTo, at: now }));
    else window.localStorage.removeItem(RETURN_TO_KEY);
  } catch {
    // Storage blocked: she lands on her usual first page instead.
  }
}

/** Reads and forgets the saved return address. A stale one (over a week) is dropped. */
export function takeReturnTo(now = Date.now()): string | null {
  try {
    const raw = window.localStorage.getItem(RETURN_TO_KEY);
    window.localStorage.removeItem(RETURN_TO_KEY);
    const v = JSON.parse(raw ?? "null") as { returnTo?: unknown; at?: unknown } | null;
    if (!v || typeof v.returnTo !== "string" || typeof v.at !== "number" || now - v.at > KEEP_MS) return null;
    return v.returnTo;
  } catch {
    return null;
  }
}

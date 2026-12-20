// When the site may ask an Android visitor to review She Blooms Wealth on Google Play.
// The same rules as CinderVault Capital's card. Pure, so they are tested (reviewPrompt.test.ts).
//
// Play's rules: everyone gets the same ask (no "do you like us?" step first, no stars that sort
// happy people from unhappy ones, no reward), it comes after real use, and not often.
// The Android app is a Trusted Web Activity that runs in Chrome, so this card also shows inside it.

export type ReviewState = {
  /** Distinct days (YYYY-MM-DD) this device opened the site, newest last, at most 10 kept. */
  days: string[];
  /** When the card last showed (ms), or 0. */
  lastShown: number;
  /** How many times it has shown. */
  shown: number;
  /** The visitor pressed "Write a review": never ask again. */
  done: boolean;
};

export const EMPTY_REVIEW: ReviewState = { days: [], lastShown: 0, shown: 0, done: false };
/** Real use: the site opened on at least this many different days. */
export const MIN_DAYS = 3;
/** Days between asks. */
export const GAP_DAYS = 60;
/** It never shows more than this many times on one device. */
export const MAX_SHOWN = 2;
const DAY = 86_400_000;

export const PLAY_PACKAGE = "app.shebloomswealth.mobile";
/** Opens the She Blooms Wealth listing on its reviews. */
export const PLAY_REVIEWS_URL = `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}&showAllReviews=true`;

/**
 * Pages where a card would get in the way: welcome pages, sign-up and sign-in, lessons being read,
 * quizzes and assessments, account, admin and checkout.
 */
const QUIET = [
  /^\/$/,
  /^\/(income|money)$/,
  /^\/onboarding/,
  /^\/auth(\/|$)/,
  /^\/(forgot|reset)-password/,
  /^\/journey\/start/,
  /^\/lessons\/[^/]+/,
  /^\/income-academy\/[^/]+\/[^/]+/,
  /^\/review$/,
  /^\/(profile|delete-account|admin|premium|app\/)/,
  /^\/404/,
];

/** Android phone browsers (Chrome, and the Android app, which runs in Chrome), not other apps' in-app WebViews ("; wv)"). */
export function isAndroidBrowser(userAgent: string): boolean {
  return /Android/i.test(userAgent) && !/; wv\)/.test(userAgent);
}

/** The page path without a language prefix, query or hash. */
export function plainPath(asPath: string): string {
  return asPath.split(/[?#]/)[0].replace(/^\/(es|fr|pt)(?=\/|$)/, "") || "/";
}

export function parseReviewState(raw: string | null): ReviewState {
  try {
    const v = JSON.parse(raw ?? "") as Partial<ReviewState>;
    return {
      days: Array.isArray(v.days) ? v.days.filter((d) => typeof d === "string").slice(-10) : [],
      lastShown: Number(v.lastShown) || 0,
      shown: Number(v.shown) || 0,
      done: v.done === true,
    };
  } catch {
    return { ...EMPTY_REVIEW };
  }
}

/** Records today's visit. */
export function recordVisit(s: ReviewState, day: string): ReviewState {
  return s.days.includes(day) ? s : { ...s, days: [...s.days, day].slice(-10) };
}

export function shouldShowReview(s: ReviewState, now: number, path: string, userAgent: string): boolean {
  if (s.done || s.shown >= MAX_SHOWN) return false;
  if (!isAndroidBrowser(userAgent)) return false;
  if (QUIET.some((r) => r.test(path))) return false;
  if (s.days.length < MIN_DAYS) return false;
  return !s.lastShown || now - s.lastShown >= GAP_DAYS * DAY;
}

export const markShown = (s: ReviewState, now: number): ReviewState => ({ ...s, lastShown: now, shown: s.shown + 1 });
export const markDone = (s: ReviewState): ReviewState => ({ ...s, done: true });

import { describe, expect, it } from "vitest";
import {
  EMPTY_REVIEW,
  GAP_DAYS,
  MAX_SHOWN,
  PLAY_REVIEWS_URL,
  isAndroidBrowser,
  markDone,
  markShown,
  parseReviewState,
  plainPath,
  recordVisit,
  shouldShowReview,
} from "./reviewPrompt";

const CHROME_ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const WEBVIEW = "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const DAY = 86_400_000;
const regular = { ...EMPTY_REVIEW, days: ["2026-12-01", "2026-12-05", "2026-12-09"] };

describe("review card rules", () => {
  it("asks Android Chrome (and the app, which runs in Chrome) but not WebViews or iPhones", () => {
    expect(isAndroidBrowser(CHROME_ANDROID)).toBe(true);
    expect(isAndroidBrowser(WEBVIEW)).toBe(false);
    expect(isAndroidBrowser(IPHONE)).toBe(false);
  });

  it("waits for visits on three different days", () => {
    let s = EMPTY_REVIEW;
    for (const d of ["2026-12-01", "2026-12-01", "2026-12-02"]) s = recordVisit(s, d);
    expect(s.days).toEqual(["2026-12-01", "2026-12-02"]);
    expect(shouldShowReview(s, Date.now(), "/home", CHROME_ANDROID)).toBe(false);
    expect(shouldShowReview(recordVisit(s, "2026-12-03"), Date.now(), "/home", CHROME_ANDROID)).toBe(true);
  });

  it("stays off sign-up, sign-in, lessons and the welcome pages", () => {
    for (const p of ["/", "/onboarding", "/auth/callback", "/reset-password", "/lessons/reading-a-stock-chart", "/income-academy/printables/pricing", "/journey/start", "/income", "/money", "/admin"]) {
      expect(shouldShowReview(regular, Date.now(), p, CHROME_ANDROID), p).toBe(false);
    }
    for (const p of ["/home", "/budget", "/tools/calculators", "/lessons", "/income-academy"]) {
      expect(shouldShowReview(regular, Date.now(), p, CHROME_ANDROID), p).toBe(true);
    }
  });

  it("asks at most twice, 60 days apart, and never after Write a review", () => {
    const now = Date.UTC(2026, 11, 20);
    const once = markShown(regular, now);
    expect(shouldShowReview(once, now + (GAP_DAYS - 1) * DAY, "/home", CHROME_ANDROID)).toBe(false);
    expect(shouldShowReview(once, now + GAP_DAYS * DAY, "/home", CHROME_ANDROID)).toBe(true);
    let s = regular;
    for (let i = 0; i < MAX_SHOWN; i++) s = markShown(s, now - 400 * DAY);
    expect(shouldShowReview(s, now, "/home", CHROME_ANDROID)).toBe(false);
    expect(shouldShowReview(markDone(regular), now, "/home", CHROME_ANDROID)).toBe(false);
  });

  it("reads saved state safely and strips language prefixes", () => {
    expect(parseReviewState("not json")).toEqual(EMPTY_REVIEW);
    expect(parseReviewState('{"days":["a",3],"shown":"1","done":true}')).toEqual({ days: ["a"], lastShown: 0, shown: 1, done: true });
    expect(plainPath("/es/lessons/x?y=1")).toBe("/lessons/x");
    expect(plainPath("/fr")).toBe("/");
    expect(plainPath("/home#top")).toBe("/home");
  });

  it("sends people to the She Blooms Wealth listing's reviews", () => {
    expect(PLAY_REVIEWS_URL).toBe("https://play.google.com/store/apps/details?id=app.shebloomswealth.mobile&showAllReviews=true");
  });
});

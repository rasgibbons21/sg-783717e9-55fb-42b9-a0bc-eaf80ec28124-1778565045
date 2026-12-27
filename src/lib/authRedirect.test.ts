import { beforeEach, describe, expect, it } from "vitest";
import { RETURN_TO_KEY, authCallbackUrl, passwordResetUrl, rememberReturnTo, takeReturnTo } from "./authRedirect";

describe("email confirmation link", () => {
  it("comes back to the app she signed up in", () => {
    expect(authCallbackUrl("https://shebloomswealth.app")).toBe("https://shebloomswealth.app/auth/callback");
    expect(authCallbackUrl("https://income.shebloomswealth.app")).toBe("https://income.shebloomswealth.app/auth/callback");
    expect(authCallbackUrl("https://money.shebloomswealth.app")).toBe("https://money.shebloomswealth.app/auth/callback");
  });

  it("uses the main site for anything else", () => {
    for (const o of [null, "http://localhost:3000", "https://sbw-playstore-abc.vercel.app", "https://shebloomswealth.app.evil.com", "http://shebloomswealth.app"]) {
      expect(authCallbackUrl(o)).toBe("https://shebloomswealth.app/auth/callback");
    }
  });
});

describe("password reset link", () => {
  it("comes back to the app she asked from", () => {
    expect(passwordResetUrl("https://shebloomswealth.app")).toBe("https://shebloomswealth.app/reset-password");
    expect(passwordResetUrl("https://income.shebloomswealth.app")).toBe("https://income.shebloomswealth.app/reset-password");
    expect(passwordResetUrl("https://money.shebloomswealth.app")).toBe("https://money.shebloomswealth.app/reset-password");
  });

  it("uses the main site for anything else", () => {
    for (const o of [null, "http://localhost:3000", "https://shebloomswealth.app.evil.com", "http://money.shebloomswealth.app"]) {
      expect(passwordResetUrl(o)).toBe("https://shebloomswealth.app/reset-password");
    }
  });
});

// A plain in-memory localStorage, since these tests run in Node.
const store = new Map<string, string>();
(globalThis as { window?: unknown }).window = {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
};

describe("where she goes after confirming", () => {
  beforeEach(() => store.clear());

  it("remembers the return address once", () => {
    rememberReturnTo("/income-academy", 1000);
    expect(takeReturnTo(2000)).toBe("/income-academy");
    expect(takeReturnTo(3000)).toBeNull();
  });

  it("drops one older than a week, or a broken one", () => {
    rememberReturnTo("/budget", 0);
    expect(takeReturnTo(8 * 86_400_000)).toBeNull();
    store.set(RETURN_TO_KEY, "{oops");
    expect(takeReturnTo()).toBeNull();
  });

  it("clears it when there is none", () => {
    rememberReturnTo("/budget", 0);
    rememberReturnTo(null);
    expect(store.has(RETURN_TO_KEY)).toBe(false);
  });
});

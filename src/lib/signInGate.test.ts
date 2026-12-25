import { describe, expect, it } from "vitest";
import { postAuthPath } from "./postAuthPath";
import { needsAccount, signInHref } from "./signInGate";

describe("sign-in gate", () => {
  const gated = ["/journey", "/budget", "/ask-pansy", "/practice", "/journal", "/leaderboard", "/lessons", "/markets", "/news", "/scanner", "/glossary", "/work-from-home", "/tools", "/tools/bills", "/tools/net-worth"];

  it("asks for an account on the app's own pages", () => {
    for (const p of [...gated, "/markets/[symbol]", "/work-from-home/[slug]", "/tools/calculators/[id]"]) expect(needsAccount(p), p).toBe(true);
  });

  it("leaves the front page, legal, help and password pages open", () => {
    for (const p of ["/", "/about", "/privacy", "/terms", "/disclaimer", "/refund-policy", "/contact", "/delete-account", "/forgot-password", "/reset-password", "/onboarding", "/auth/callback", "/offline", "/404", "/brokers", "/brokers/[slug]", "/income", "/money", "/income-academy", "/tools/content-calendar"]) {
      expect(needsAccount(p), p).toBe(false);
    }
  });

  it("brings the member back to the page she wanted", () => {
    for (const p of [...gated, "/markets/AAPL", "/tools/calculators/compound-interest"]) {
      const back = new URL(signInHref(p, "signup"), "https://x.test").searchParams.get("returnTo");
      expect(postAuthPath({ onboarding_complete: true }, back), p).toBe(p);
    }
    expect(signInHref("/tools", "login")).toBe("/onboarding?mode=login&returnTo=%2Ftools");
  });
});

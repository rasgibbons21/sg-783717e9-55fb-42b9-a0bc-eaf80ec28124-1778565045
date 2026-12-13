import { describe, expect, it } from "vitest";
import { WORK_FROM_HOME, getWorkFromHomeTutorial } from "./work-from-home";
import { RETIRED_ROUTES } from "@/config/retiredRoutes.mjs";

describe("work-from-home tutorials", () => {
  it("has unique, url-safe slugs", () => {
    const slugs = WORK_FROM_HOME.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
  });

  it("gives every tutorial needs, at least three steps and a warning", () => {
    for (const t of WORK_FROM_HOME) {
      expect(t.needs.length).toBeGreaterThan(0);
      expect(t.steps.length).toBeGreaterThanOrEqual(3);
      expect(t.watchOut.length).toBeGreaterThan(0);
    }
  });

  it("never promises income", () => {
    const text = JSON.stringify(WORK_FROM_HOME.map((t) => [t.title, t.blurb, t.needs, t.steps, t.watchOut])).toLowerCase();
    for (const phrase of ["guarantee", "get rich", "per month", "$"]) expect(text).not.toContain(phrase);
  });

  it("finds a tutorial by slug", () => {
    expect(getWorkFromHomeTutorial("virtual-assistant")?.title).toBe("Virtual assistant");
    expect(getWorkFromHomeTutorial("nope")).toBeUndefined();
  });

  it("is not on a retired route", () => {
    expect(RETIRED_ROUTES.some((r) => r.source.startsWith("/work-from-home"))).toBe(false);
  });
});

import fs from "fs";
import { describe, expect, it } from "vitest";
import { ALL_COURSES } from "@/data/income-academy";
import { ACADEMY_TOOLS } from "./tools";
import { LAUNCH_STAGES } from "./launchSteps";
import { MASTERCLASSES } from "./masterclasses";
import { PLANNERS } from "./planners";
import { CALC_INFO } from "@/lib/calculators/catalog";
import { STAGES } from "@/lib/journey/stages";

/** True when a link opens a page that the app builds. */
function opens(href: string): boolean {
  const path = href.split(/[#?]/)[0].replace(/\/$/, "") || "/index";
  if (path.startsWith("/income-academy/tools/")) return PLANNERS.some((p) => p.id === path.split("/")[3]);
  if (path.startsWith("/tools/calculators/")) return CALC_INFO.some((c) => c.id === path.split("/")[3]);
  if (/^\/income-academy\/[^/]+$/.test(path) && ALL_COURSES.some((c) => `/income-academy/${c.slug}` === path)) return true;
  return [`src/pages${path}.tsx`, `src/pages${path}/index.tsx`].some((f) => fs.existsSync(f));
}

describe("Income Academy links", () => {
  it("every course tool and next step opens a real page", () => {
    for (const c of ALL_COURSES) {
      expect(opens(c.tool.href), `${c.slug} tool ${c.tool.href}`).toBe(true);
      expect(opens(c.nextStep.href), `${c.slug} next ${c.nextStep.href}`).toBe(true);
    }
  });
  it("every hub tool and launch step opens a real page", () => {
    for (const t of ACADEMY_TOOLS) expect(opens(t.href), t.href).toBe(true);
    for (const s of LAUNCH_STAGES.flatMap((x) => x.steps)) if (s.href) expect(opens(s.href), s.href).toBe(true);
  });
  it("every planner belongs to a real course", () => {
    for (const p of PLANNERS) expect(ALL_COURSES.some((c) => c.slug === p.course), p.id).toBe(true);
  });
  it("masterclasses never link to a page that isn't set", () => {
    for (const m of MASTERCLASSES) {
      if (m.registrationUrl) expect(m.registrationUrl.startsWith("https://")).toBe(true);
      if (m.relatedCourse) expect(ALL_COURSES.some((c) => c.slug === m.relatedCourse)).toBe(true);
    }
    expect(MASTERCLASSES.filter((m) => m.featured).map((m) => m.title)).toEqual(["From Financial Stress to Financial Confidence"]);
  });
  it("the income stage of the journey links into the academy", () => {
    const income = STAGES.find((s) => s.id === "income");
    expect(income?.tools.some((t) => t.href === "/income-academy")).toBe(true);
    expect(income?.steps.map((s) => s.id)).toEqual(["income-skills", "income-interests", "grow-hustle", "income-pick", "income-costs", "income-plan", "income-goal", "income-track", "income-review"]);
  });
  it("no lesson slug collides with a course page route", () => {
    for (const c of ALL_COURSES) for (const l of c.lessons) expect(["assessment", "workbook", "certificate"]).not.toContain(l.slug);
  });
});

describe("Income Academy promo card", () => {
  it("names real pathways and the right total", async () => {
    const { PROMO_PATHWAYS, PROMO_TOTAL } = await import("./promo");
    expect(PROMO_TOTAL).toBe(ALL_COURSES.length);
    expect(PROMO_PATHWAYS).toEqual(ALL_COURSES.slice(0, PROMO_PATHWAYS.length).map((c) => c.pathway));
  });
});

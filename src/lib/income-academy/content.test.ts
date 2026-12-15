import { describe, expect, it } from "vitest";
import { ALL_COURSES, FILTERS, filterCourses, finalAssessment, getCourse, getLesson } from "@/data/income-academy";
import { FINDER_PROFILES } from "./finder";

// Promises are checked on the selling text; cautionary lessons may name what not to promise.
const PROMISES = [/guarantee/i, /get rich/i, /financial freedom/i, /passive income/i, /\$\d[\d,]* (a|per) (month|week)/i];
const PLACEHOLDERS = [/coming soon/i, /\bTODO\b/, /\bTBD\b/, /placeholder lesson/i];

describe("Income Academy content", () => {
  it("has the 18 pathways, numbered 1 to 18 with unique slugs", () => {
    expect(ALL_COURSES).toHaveLength(18);
    expect(ALL_COURSES.map((c) => c.number)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(new Set(ALL_COURSES.map((c) => c.slug)).size).toBe(18);
  });

  it("makes Digital Products the 12-lesson flagship", () => {
    const flagship = getCourse("digital-products");
    expect(flagship?.flagship).toBe(true);
    expect(flagship?.lessons).toHaveLength(12);
    expect(ALL_COURSES.filter((c) => c.flagship)).toHaveLength(1);
  });

  for (const c of ALL_COURSES) {
    describe(c.title, () => {
      it("has 8 to 12 complete lessons", () => {
        expect(c.lessons.length).toBeGreaterThanOrEqual(8);
        expect(c.lessons.length).toBeLessThanOrEqual(12);
        expect(new Set(c.lessons.map((l) => l.slug)).size).toBe(c.lessons.length);
        for (const l of c.lessons) {
          expect(l.objectives.length, l.slug).toBeGreaterThan(0);
          expect(l.sections.length, l.slug).toBeGreaterThanOrEqual(2);
          for (const s of l.sections) expect(s.body.length, `${l.slug}: ${s.heading}`).toBeGreaterThan(30);
          expect(l.sections.reduce((n, s) => n + s.body.length, 0), l.slug).toBeGreaterThan(250);
          expect(l.example.body.length).toBeGreaterThan(40);
          expect(l.pansyTip.length).toBeGreaterThan(10);
          expect(l.mistakes.length).toBeGreaterThan(0);
          expect(l.checks).toHaveLength(2);
          for (const k of l.checks) {
            expect(k.options.length).toBeGreaterThanOrEqual(3);
            expect(k.correct).toBeGreaterThanOrEqual(0);
            expect(k.correct).toBeLessThan(k.options.length);
          }
          expect(l.assignment.prompt.length).toBeGreaterThan(10);
        }
      });

      it("has a checklist, tools, project, next step and a practical tool", () => {
        expect(c.checklist.length).toBeGreaterThanOrEqual(5);
        expect(c.tools.length).toBeGreaterThanOrEqual(2);
        expect(c.project.deliverables.length).toBeGreaterThan(0);
        expect(c.nextStep.href.startsWith("/")).toBe(true);
        expect(c.tool.href.startsWith("/")).toBe(true);
        expect(c.startupCost.low).toBeLessThanOrEqual(c.startupCost.high);
        expect(c.startupCost.assumes.length).toBeGreaterThan(10);
        expect(finalAssessment(c)).toHaveLength(c.lessons.length);
        expect(FINDER_PROFILES[c.slug]).toBeDefined();
      });

      it("makes no income promises and has no placeholder text", () => {
        const selling = JSON.stringify([c.title, c.blurb, c.description, c.checklist, c.project, c.nextStep, c.tool]);
        for (const re of PROMISES) expect(selling, String(re)).not.toMatch(re);
        const all = JSON.stringify(c);
        for (const re of PLACEHOLDERS) expect(all, String(re)).not.toMatch(re);
      });
    });
  }

  it("finds lessons with prev and next", () => {
    const found = getLesson("digital-products", "finding-problems");
    expect(found?.index).toBe(2);
    expect(found?.prev?.slug).toBe("knowledge-and-skills");
    expect(found?.next?.slug).toBe("niche-and-customer");
    expect(getLesson("digital-products", "nope")).toBeUndefined();
    expect(getLesson("nope", "x")).toBeUndefined();
  });

  it("filters by tag and search", () => {
    expect(filterCourses(ALL_COURSES, "all", "")).toHaveLength(18);
    for (const f of FILTERS) expect(filterCourses(ALL_COURSES, f.id, "").length, f.label).toBeGreaterThan(0);
    expect(filterCourses(ALL_COURSES, "ecommerce", "").every((c) => c.tags.includes("ecommerce"))).toBe(true);
    expect(filterCourses(ALL_COURSES, "all", "canva").map((c) => c.slug)).toContain("canva-templates");
    expect(filterCourses(ALL_COURSES, "all", "zzzz")).toHaveLength(0);
  });
});

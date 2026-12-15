import { describe, expect, it } from "vitest";
import { findPathways, isFinderComplete, scorePathway } from "./finder";

describe("Side Hustle Finder", () => {
  it("matches a writer who wants clients and quick money to writing services", () => {
    const r = findPathways({ skills: ["writing"], interests: ["helping"], time: "5to10", budget: "0", tech: "mid", kind: "service", people: "clients", goal: "short" });
    expect(r[0].course.slug).toBe("freelance-writing");
    expect(r.length).toBeGreaterThanOrEqual(3);
    expect(r.length).toBeLessThanOrEqual(5);
    expect(r[0].reasons.length).toBeGreaterThan(0);
  });

  it("matches a solo designer who wants long-term products to digital products", () => {
    const r = findPathways({ skills: ["design"], interests: ["creating"], time: "5to10", budget: "100", tech: "mid", kind: "digital", people: "solo", goal: "long" });
    const slugs = r.map((m) => m.course.slug);
    expect(slugs.some((s) => ["printables", "canva-templates", "digital-products"].includes(s))).toBe(true);
    expect(slugs).not.toContain("local-services");
  });

  it("matches hands-on community people to local services", () => {
    const r = findPathways({ skills: ["handson"], interests: ["community"], time: "10to20", budget: "500", tech: "low", kind: "physical", people: "clients", goal: "short" });
    expect(r[0].course.slug).toBe("local-services");
  });

  it("warns when the budget is too small", () => {
    const m = scorePathway("local-services", { budget: "0" });
    expect(m?.watchOut).toMatch(/Startup costs/);
  });

  it("is deterministic and knows when answers are complete", () => {
    const a = { skills: ["teaching"], interests: [], time: "lt5", budget: "0", tech: "low", kind: "any", people: "either", goal: "long" };
    expect(findPathways(a)).toEqual(findPathways(a));
    expect(isFinderComplete(a)).toBe(true);
    expect(isFinderComplete({ skills: ["teaching"] })).toBe(false);
  });

  it("never claims earnings", () => {
    const r = findPathways({ skills: ["writing", "design", "tech"], interests: ["selling"], time: "gt20", budget: "more", tech: "high", kind: "any", people: "either", goal: "short" });
    for (const m of r) for (const reason of m.reasons) expect(reason).not.toMatch(/earn \$|guarantee|per month/i);
  });
});

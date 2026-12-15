import { describe, expect, it } from "vitest";
import { LAUNCH_CHECKS, newProblem, newProject, normalizeLab, reachedMilestones, scoreProblem, suggestIdeas } from "./model";
import { NICHES, PRODUCT_FORMATS } from "@/data/lab/niches";

const ev = (kind: "forum" | "social" | "review", n: number) => ({ id: `e${n}`, kind, where: "somewhere", note: "people said this" });

describe("scoreProblem", () => {
  it("says what's missing instead of inventing a score", () => {
    const p = newProblem("Meal planning takes too long", "busy parents");
    const s = scoreProblem(p);
    expect(s.status).toBe("insufficient");
    if (s.status === "insufficient") expect(s.missing).toHaveLength(4);
  });

  it("scores only from her own inputs, out of 100", () => {
    const p = { ...newProblem("x", "y"), evidence: [ev("forum", 1), ev("social", 2), ev("review", 3)], pain: 5, fit: 5, similarFound: 8, gapNoted: true };
    const s = scoreProblem(p);
    expect(s.status).toBe("scored");
    if (s.status === "scored") {
      expect(s.total).toBe(18 + 30 + 20 + 20);
      expect(s.parts.reduce((n, x) => n + x.max, 0)).toBe(100);
      for (const part of s.parts) expect(part.points).toBeLessThanOrEqual(part.max);
    }
  });

  it("never goes past 100 with lots of evidence", () => {
    const evidence = Array.from({ length: 20 }, (_, i) => ev(i % 2 ? "forum" : "review", i));
    const s = scoreProblem({ ...newProblem("x", "y"), evidence, pain: 5, fit: 5, similarFound: 5, gapNoted: true });
    if (s.status === "scored") expect(s.total).toBeLessThanOrEqual(100);
  });
});

describe("milestones", () => {
  it("move forward in order as the project grows", () => {
    const p = newProject("Test", null);
    expect([...reachedMilestones(p)]).toEqual(["seed"]);
    const prob = { ...newProblem("x", "y"), evidence: [ev("forum", 1), ev("social", 2), ev("review", 3)] };
    p.problems.push(prob);
    p.ideas.push({ id: "i1", problemId: prob.id, format: "planner", title: "A planner" });
    p.chosenIdeaId = "i1";
    p.builder = { ...p.builder, title: "T", buyer: "B", outline: "a\nb\nc" };
    expect(reachedMilestones(p).has("bloom")).toBe(true);
    expect(reachedMilestones(p).has("ready")).toBe(false);
    for (const c of LAUNCH_CHECKS) p.launch[c.id] = true;
    p.launched = true;
    expect(reachedMilestones(p).size).toBe(7);
  });
});

describe("suggestIdeas", () => {
  it("gives one starting point per format, with no numbers", () => {
    const ideas = suggestIdeas(newProblem("Bedtime routines are chaotic.", "parents of toddlers"));
    expect(ideas).toHaveLength(PRODUCT_FORMATS.length);
    for (const i of ideas) expect(i.title).not.toMatch(/\d/);
  });
});

describe("normalizeLab", () => {
  it("drops junk and keeps good data", () => {
    expect(normalizeLab(null).projects).toEqual([]);
    expect(normalizeLab({ projects: "nope" }).projects).toEqual([]);
    const p = newProject("Keep me", "teachers");
    const out = normalizeLab(JSON.parse(JSON.stringify({ projects: [p, 7, { id: 3 }] })));
    expect(out.projects).toHaveLength(1);
    expect(out.projects[0].name).toBe("Keep me");
  });
  it("rejects ratings outside 1 to 5", () => {
    const out = normalizeLab({ projects: [{ id: "a", problems: [{ id: "p", text: "t", pain: 9, fit: 0 }] }] });
    expect(out.projects[0].problems[0].pain).toBeNull();
    expect(out.projects[0].problems[0].fit).toBeNull();
  });
});

describe("niches", () => {
  it("have unique ids and carry no made-up figures", () => {
    expect(new Set(NICHES.map((n) => n.id)).size).toBe(NICHES.length);
    for (const n of NICHES) expect(JSON.stringify(n)).not.toMatch(/\d/);
  });
});

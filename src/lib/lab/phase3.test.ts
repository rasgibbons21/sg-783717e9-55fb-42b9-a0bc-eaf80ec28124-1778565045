import { describe, expect, it } from "vitest";
import { cleanIdeaRequest, ideaPrompt, parseIdeas } from "./aiIdeas";
import { listingDraft } from "./listing";
import { newProblem, newProject } from "./model";
import { mergeLab } from "./model";

describe("parseIdeas", () => {
  it("keeps good ideas and drops ones with figures or bad formats", () => {
    const text = `Here you go: ${JSON.stringify([
      { format: "planner", title: "Calm Bedtime Planner", why: "Gives parents a simple routine.", firstStep: "List the steps your own evening needs." },
      { format: "guide", title: "Guide", why: "Sells 500 copies a month", firstStep: "x" },
      { format: "spaceship", title: "Nope", why: "a", firstStep: "b" },
      { format: "checklist", title: "Bedtime Checklist", why: "", firstStep: "b" },
    ])}`;
    const ideas = parseIdeas(text);
    expect(ideas.map((i) => i.title)).toEqual(["Calm Bedtime Planner"]);
  });
  it("returns nothing for junk", () => {
    expect(parseIdeas("sorry")).toEqual([]);
    expect(parseIdeas("[not json]")).toEqual([]);
  });
});

describe("cleanIdeaRequest", () => {
  it("needs a problem and trims the rest", () => {
    expect(cleanIdeaRequest({ problem: "hi" })).toBeNull();
    const r = cleanIdeaRequest({ problem: "Meal planning is hard", notes: ["a", 5, "b"], who: "x".repeat(500) });
    expect(r?.notes).toEqual(["a", "b"]);
    expect(r?.who.length).toBe(120);
    if (!r) throw new Error("expected a request");
    expect(ideaPrompt(r)).toContain("Meal planning is hard");
  });
});

describe("listingDraft", () => {
  it("uses only her own words", () => {
    const p = newProject("Test", null);
    const pb = newProblem("Bedtime is chaotic", "parents");
    p.problems.push(pb);
    p.ideas.push({ id: "i", problemId: pb.id, format: "planner", title: "Bedtime planner" });
    p.chosenIdeaId = "i";
    p.builder = { ...p.builder, title: "Calm Nights Planner", promise: "Helps you settle the kids faster.", outline: "Routine chart\nWind-down ideas" };
    const d = listingDraft(p);
    expect(d).toContain("Calm Nights Planner");
    expect(d).toContain("• Routine chart");
    expect(d).toContain("Bedtime is chaotic?");
  });
});

describe("mergeLab", () => {
  it("keeps every project once, account copy first", () => {
    const a = newProject("A", null);
    const b = newProject("B", null);
    const aDevice = { ...a, name: "A old" };
    const merged = mergeLab({ projects: [a] }, { projects: [aDevice, b] });
    expect(merged.projects.map((p) => p.name)).toEqual(["A", "B"]);
  });
});

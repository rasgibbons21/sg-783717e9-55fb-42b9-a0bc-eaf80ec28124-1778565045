import { describe, expect, it } from "vitest";
import {
  EMPTY_JOURNEY,
  applyAnswers,
  badges,
  bloomFraction,
  completedStages,
  currentStage,
  nextStep,
  normalizeJourney,
  pansyMessage,
  recommendStart,
  setStageSkipped,
  toggleChallenge,
  toggleStep,
  weekKey,
  weeklyChallenge,
} from "./logic";
import { STAGES, TOTAL_STEPS, WEEKLY_CHALLENGES, type Answers } from "./stages";

const base: Answers = { struggle: "saving", savings: "little", debt: "manageable", income: "later", invested: "never", goal: "emergency" };
const doAll = (ids: string[]) => ids.reduce((s, id) => toggleStep(s, id), EMPTY_JOURNEY);
const stepsOf = (i: number) => STAGES[i].steps.map((s) => s.id);

describe("recommendStart", () => {
  it("starts people who run short each month with knowing their money", () => {
    expect(recommendStart({ ...base, struggle: "month" })).toBe("know");
    expect(recommendStart({ ...base, struggle: "start" })).toBe("know");
  });
  it("puts a cushion before debt when there are no savings", () => {
    expect(recommendStart({ ...base, debt: "stressful", savings: "none" })).toBe("safety");
    expect(recommendStart({ ...base, debt: "stressful", savings: "months" })).toBe("debt");
  });
  it("sends a steady base to growing wealth", () => {
    expect(recommendStart({ ...base, savings: "months", debt: "none", goal: "invest" })).toBe("grow");
  });
  it("suggests a safety net for thin savings", () => {
    expect(recommendStart(base)).toBe("safety");
  });
});

describe("journey progress", () => {
  it("counts stages and opens the flower step by step", () => {
    const s = doAll(stepsOf(0));
    expect(completedStages(s)).toBe(1);
    expect(bloomFraction(s)).toBeCloseTo(3 / TOTAL_STEPS);
    expect(currentStage(s)?.id).toBe("safety");
  });

  it("follows the suggested starting stage first", () => {
    const s = applyAnswers(EMPTY_JOURNEY, { ...base, debt: "stressful", savings: "months" });
    expect(currentStage(s)?.id).toBe("debt");
    expect(nextStep(s)?.step.id).toBe("debt-list");
  });

  it("skips the debt stage for debt-free members, and can bring it back", () => {
    const s = applyAnswers(EMPTY_JOURNEY, { ...base, debt: "none" });
    expect(s.skippedStages).toEqual(["debt"]);
    expect(completedStages(s)).toBe(1);
    expect(setStageSkipped(s, "debt", false).skippedStages).toEqual([]);
    expect(setStageSkipped(s, "know", true).skippedStages).toEqual(["debt"]);
  });

  it("unticks a step when tapped twice", () => {
    expect(toggleStep(toggleStep(EMPTY_JOURNEY, "know-income"), "know-income").doneSteps).toEqual([]);
    expect(toggleStep(EMPTY_JOURNEY, "made-up").doneSteps).toEqual([]);
  });

  it("finishes in full bloom", () => {
    const s = doAll(STAGES.flatMap((st) => st.steps.map((x) => x.id)));
    expect(currentStage(s)).toBeNull();
    expect(bloomFraction(s)).toBe(1);
    expect(badges(s).find((b) => b.key === "full-bloom")?.earned).toBe(true);
  });
});

describe("pansyMessage", () => {
  it("welcomes a new member", () => {
    expect(pansyMessage(EMPTY_JOURNEY, "Sarah")).toContain("Hi Sarah, I'm Pansy!");
  });
  it("tells a returning member where she stopped", () => {
    const s = doAll(["know-income", "know-bills"]);
    expect(pansyMessage(s, "Sarah")).toBe(
      "Welcome back, Sarah! You've completed 2 of 3 steps in this stage. Let's finish your budget today. You're doing beautifully!",
    );
  });
  it("celebrates the end", () => {
    const s = doAll(STAGES.flatMap((st) => st.steps.map((x) => x.id)));
    expect(pansyMessage(s, null)).toContain("full bloom");
  });
});

describe("weekly challenge", () => {
  it("uses ISO weeks", () => {
    expect(weekKey(new Date(2026, 11, 13))).toBe("2026-W50");
    expect(weekKey(new Date(2027, 0, 1))).toBe("2026-W53");
  });
  it("picks one of the challenges and can be marked done", () => {
    const c = weeklyChallenge(new Date(2026, 11, 13));
    expect(WEEKLY_CHALLENGES).toContain(c.text);
    const s = toggleChallenge(EMPTY_JOURNEY, c.key);
    expect(badges(s).find((b) => b.key === "challenge")?.earned).toBe(true);
  });
});

describe("normalizeJourney", () => {
  it("reads a saved row and drops anything unknown", () => {
    const s = normalizeJourney({
      answers: { ...base, struggle: "nonsense" },
      start_stage: "grow",
      done_steps: ["know-income", "bogus", 4, "know-income"],
      skipped_stages: ["debt", "know"],
      challenges_done: ["2026-W50", "x"],
    });
    expect(s.answers).toBeNull();
    expect(s.startStage).toBe("grow");
    expect(s.doneSteps).toEqual(["know-income"]);
    expect(s.skippedStages).toEqual(["debt"]);
    expect(s.challengesDone).toEqual(["2026-W50"]);
  });
  it("handles empty input", () => {
    expect(normalizeJourney(null)).toEqual(EMPTY_JOURNEY);
  });
});

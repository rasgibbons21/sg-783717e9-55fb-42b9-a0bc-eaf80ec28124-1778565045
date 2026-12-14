import { describe, expect, it } from "vitest";
import { getLesson } from "@/data/lessons-stocks";
import {
  EMPTY_JOURNEY,
  applicableSteps,
  applyAnswers,
  badges,
  bloomFraction,
  completeStep,
  completedStages,
  currentStage,
  firstSteps,
  matchingStages,
  nextStep,
  normalizeJourney,
  openStep,
  overallProgress,
  pansyMessage,
  recommendStart,
  setInvestPath,
  setStageSkipped,
  setStepSkipped,
  stageProgress,
  stageStatus,
  toggleChallenge,
  toggleStep,
  weekKey,
  weeklyChallenge,
} from "./logic";
import { ALL_STEPS, EMPTY_ANSWERS, STAGES, STEP_IDS, WEEKLY_CHALLENGES, getStage, type Answers } from "./stages";

const a = (over: Partial<Answers>): Answers => ({ ...EMPTY_ANSWERS, ...over });
const doAll = (ids: string[], from = EMPTY_JOURNEY) => ids.reduce((s, id) => toggleStep(s, id), from);
const finished = (path: "investing" | "trading") =>
  setInvestPath(applyAnswers(doAll(ALL_STEPS.map((x) => x.id)), a({ help: ["money"], currency: "USD" })), path);
const idsOf = (stageId: Parameters<typeof getStage>[0]) => getStage(stageId).steps.map((s) => s.id);

describe("stages", () => {
  it("has seven stages with the task counts from the plan", () => {
    expect(STAGES.map((s) => s.steps.length)).toEqual([8, 10, 8, 10, 9, 1, 10]);
    expect(getStage("invest").paths?.investing).toHaveLength(12);
    expect(getStage("invest").paths?.trading).toHaveLength(16);
  });
  it("keeps every step id from the first journey", () => {
    for (const id of ["know-income", "know-bills", "know-budget", "safety-goal", "safety-fund", "safety-challenge", "debt-list", "debt-plan", "debt-track", "grow-hustle", "grow-invest", "grow-networth"]) {
      expect(STEP_IDS).toContain(id);
    }
  });
  it("gives every task a real destination", () => {
    for (const step of ALL_STEPS) {
      expect(step.href.startsWith("/")).toBe(true);
      const lesson = step.href.match(/^\/lessons\/([^?#]+)/);
      if (lesson) expect(getLesson(lesson[1]), step.href).toBeDefined();
    }
  });
});

describe("recommendStart", () => {
  it("offers stages 1 and 2 for bills and budgeting", () => {
    expect(matchingStages(a({ help: ["bills"] })).slice(0, 2)).toEqual(["seed", "roots"]);
    expect(recommendStart(a({ situation: "paycheque" }))).toBe("seed");
    expect(recommendStart(a({ help: ["money"], experience: "budget" }))).toBe("roots");
  });
  it("matches each interest to its stage", () => {
    expect(recommendStart(a({ help: ["saving"] }))).toBe("safety");
    expect(recommendStart(a({ help: ["debt"] }))).toBe("debt");
    expect(recommendStart(a({ help: ["hustle"] }))).toBe("income");
    expect(recommendStart(a({ help: ["trade"] }))).toBe("invest");
    expect(recommendStart(a({ situation: "comfortable" }))).toBe("bloom");
  });
  it("starts at the beginning when nothing is chosen", () => {
    expect(recommendStart(EMPTY_ANSWERS)).toBe("seed");
  });
  it("lists every matching stage in journey order", () => {
    expect(matchingStages(a({ help: ["invest", "debt", "saving"] }))).toEqual(["safety", "debt", "invest"]);
  });
});

describe("progress", () => {
  it("completes assessment and currency tasks from the answers", () => {
    const s = applyAnswers(EMPTY_JOURNEY, a({ help: ["money"], currency: "JMD" }));
    expect(stageProgress(s, getStage("seed"))).toMatchObject({ done: 2, total: 8, pct: 25 });
  });
  it("counts the chosen learning path in stage 6", () => {
    const s = setInvestPath(EMPTY_JOURNEY, "trading");
    expect(applicableSteps(s, getStage("invest"))).toHaveLength(17);
    expect(stageProgress(s, getStage("invest")).done).toBe(1);
    expect(applicableSteps(EMPTY_JOURNEY, getStage("invest"))).toHaveLength(13);
  });
  it("drops skipped tasks from the count", () => {
    const s = setStepSkipped(EMPTY_JOURNEY, "roots-seven-day", true);
    expect(stageProgress(s, getStage("roots")).total).toBe(9);
  });
  it("leaves a skipped stage out of overall progress instead of counting it done", () => {
    const before = overallProgress(EMPTY_JOURNEY).total;
    const s = setStageSkipped(EMPTY_JOURNEY, "debt", true);
    expect(overallProgress(s).total).toBe(before - 10);
    expect(completedStages(s)).toBe(0);
    expect(stageStatus(s, getStage("debt"))).toBe("skipped");
    expect(badges(s).find((b) => b.key === "stage-debt")?.earned).toBe(true);
    expect(setStageSkipped(s, "seed", true).skippedStages).toEqual(["debt"]);
  });
  it("moves on to the next stage", () => {
    const s = doAll(idsOf("seed"), applyAnswers(EMPTY_JOURNEY, a({ currency: "USD" })));
    expect(completedStages(s)).toBe(1);
    expect(currentStage(s)?.id).toBe("roots");
    expect(stageStatus(s, getStage("seed"))).toBe("completed");
    expect(stageStatus(s, getStage("roots"))).toBe("recommended");
  });
  it("follows the suggested start, then wraps round to earlier stages", () => {
    let s = applyAnswers(EMPTY_JOURNEY, a({ help: ["bills"], situation: "debt" }));
    s = { ...s, startStage: "bloom" };
    s = doAll(idsOf("bloom"), s);
    expect(currentStage(s)?.id).toBe("seed");
  });
  it("finishes in full bloom", () => {
    const s = finished("investing");
    expect(currentStage(s)).toBeNull();
    expect(bloomFraction(s)).toBe(1);
    expect(badges(s).every((b) => b.key === "challenge" || b.earned)).toBe(true);
  });
  it("unticks on a second tap and ignores unknown or automatic tasks", () => {
    expect(toggleStep(toggleStep(EMPTY_JOURNEY, "know-income"), "know-income").doneSteps).toEqual([]);
    expect(toggleStep(EMPTY_JOURNEY, "made-up").doneSteps).toEqual([]);
    expect(toggleStep(EMPTY_JOURNEY, "seed-assessment").doneSteps).toEqual([]);
  });
  it("never records a completion twice", () => {
    const s = completeStep(completeStep(EMPTY_JOURNEY, "know-bills"), "know-bills");
    expect(s.doneSteps).toEqual(["know-bills"]);
  });
  it("keeps ticked tasks when the assessment is retaken", () => {
    const s = applyAnswers(doAll(["know-income", "debt-list"]), a({ help: ["invest"] }));
    expect(s.doneSteps).toEqual(["know-income", "debt-list"]);
    expect(s.startStage).toBe("invest");
  });
});

describe("Continue My Journey", () => {
  it("opens the next unfinished task of the current stage", () => {
    const s = applyAnswers(EMPTY_JOURNEY, a({ help: ["saving"] }));
    expect(nextStep(s)?.step.id).toBe("safety-learn");
  });
  it("returns to the last task she opened if it's unfinished", () => {
    const s = openStep(applyAnswers(EMPTY_JOURNEY, a({ help: ["saving"] })), "safety-fund");
    expect(nextStep(s)?.step.id).toBe("safety-fund");
    expect(nextStep(completeStep(s, "safety-fund"))?.step.id).toBe("safety-learn");
  });
  it("lists the first three tasks for the results screen", () => {
    expect(firstSteps(EMPTY_JOURNEY, getStage("roots")).map((x) => x.id)).toEqual(["roots-learn", "know-budget", "roots-method"]);
  });
});

describe("pansyMessage", () => {
  it("welcomes a new member", () => {
    expect(pansyMessage(EMPTY_JOURNEY, "Sarah")).toBe("Welcome, Sarah! Let's take your first small step together.");
  });
  it("tells a returning member how far she's come", () => {
    const s = doAll(["roots-learn", "know-budget", "roots-method", "roots-recurring"], { ...EMPTY_JOURNEY, startStage: "roots" });
    expect(pansyMessage(s, "Sarah")).toBe("Welcome back, Sarah! You've completed 4 of 10 steps in Grow Your Roots. Ready to continue?");
  });
  it("celebrates the end", () => {
    const s = finished("trading");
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
    expect(badges(toggleChallenge(EMPTY_JOURNEY, c.key)).find((b) => b.key === "challenge")?.earned).toBe(true);
  });
});

describe("normalizeJourney", () => {
  it("carries progress over from the first four-stage journey", () => {
    const s = normalizeJourney({
      answers: { struggle: "month", savings: "none", debt: "stressful", income: "later", invested: "little", goal: "debtfree" },
      start_stage: "grow",
      done_steps: ["know-income", "bogus", 4, "know-income", "grow-invest"],
      skipped_stages: ["debt", "know"],
      challenges_done: ["2026-W50", "x"],
    });
    expect(s.answers?.help).toEqual(["money", "debt"]);
    expect(s.answers?.goal).toBe("debtfree");
    expect(s.startStage).toBe("income");
    expect(s.doneSteps).toEqual(["know-income", "grow-invest"]);
    expect(s.skippedStages).toEqual(["debt"]);
    expect(s.challengesDone).toEqual(["2026-W50"]);
  });
  it("reads a new row and drops anything unknown", () => {
    const s = normalizeJourney({
      answers: { help: ["saving", "nope"], currency: "jmd", goal: "own", goalCustom: "  Buy a car  ", time: "99" },
      start_stage: "roots",
      skipped_steps: ["roots-daily", "nope"],
      invest_path: "trading",
      last_step: "roots-daily",
    });
    expect(s.answers).toMatchObject({ help: ["saving"], currency: null, goal: "own", goalCustom: "Buy a car", time: null });
    expect(s).toMatchObject({ startStage: "roots", skippedSteps: ["roots-daily"], investPath: "trading", lastStep: "roots-daily" });
  });
  it("handles empty input", () => {
    expect(normalizeJourney(null)).toEqual(EMPTY_JOURNEY);
  });
});

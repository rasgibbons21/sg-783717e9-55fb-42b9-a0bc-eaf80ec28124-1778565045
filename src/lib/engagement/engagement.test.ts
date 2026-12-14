import { describe, expect, it } from "vitest";
import { EMPTY_JOURNEY, type JourneyState } from "@/lib/journey/logic";
import { STAGES } from "@/lib/journey/stages";
import {
  EMPTY_FACTS,
  MAX_REWARDED_GOALS,
  POINTS,
  achievementList,
  flowers,
  levelFor,
  rewardHistory,
  rewards,
  totalPoints,
  type EngagementFacts,
} from "./engine";
import { isFinished, normalizeChallenges, startChallenge, tick, tickedThisPeriod, untick, weekStart, type FinChallenge } from "./challenges";
import { dailyAffirmation, dailyQuestion, dailyTip, QUIZ_BANK } from "./daily";
import { addDays, monthlyReport, weeklySummary } from "./reviews";

const facts = (over: Partial<EngagementFacts> = {}, journey: Partial<JourneyState> = {}): EngagementFacts => ({
  ...EMPTY_FACTS,
  journey: { ...EMPTY_JOURNEY, ...journey },
  ...over,
});

const started = (kind: FinChallenge["kind"], id = "c1", today = "2026-12-01", extra = {}) => {
  const c = startChallenge({ kind, ...extra }, today, id);
  if ("error" in c) throw new Error(c.error);
  return c;
};

const finishDaily = (c: FinChallenge, from: string) => {
  let out = c;
  for (let i = 0; i < c.length; i++) out = tick(out, addDays(from, i), 5);
  return out;
};

describe("Bloom Points", () => {
  it("starts at zero with nothing done", () => {
    expect(totalPoints(facts())).toBe(0);
    expect(rewards(facts())).toEqual([]);
  });

  it("gives onboarding points once", () => {
    const f = facts({}, { answers: { help: [], situation: null, experience: null, currency: "JMD", incomeFrequency: null, time: null, goal: null, goalCustom: null } });
    expect(totalPoints(f)).toBe(POINTS.onboarding);
  });

  it("never rewards the same task, lesson or check-in twice", () => {
    const f = facts(
      {
        lessonsDone: ["a", "a", "b"],
        quizzesDone: ["a", "a"],
        checkins: [
          { day: "2026-12-01", spent: 10 },
          { day: "2026-12-01", spent: 20 },
        ],
      },
      { doneSteps: ["know-income", "know-income"] },
    );
    const keys = rewards(f).map((r) => r.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(totalPoints(f)).toBe(POINTS.task + 2 * POINTS.lesson + POINTS.quiz + POINTS.dailyCheckin);
  });

  it("skips automatic steps and unknown step ids", () => {
    expect(totalPoints(facts({}, { doneSteps: ["seed-assessment", "seed-currency", "nope"] }))).toBe(0);
  });

  it("counts a budget once, from the journey step or a saved budget result", () => {
    const saved = { id: "s", calcId: "budget", at: "2026-12-03T10:00:00Z", currency: "USD", headline: "x", inputs: {} };
    const both = facts({ savedCalcs: [saved, { ...saved, id: "t" }] }, { doneSteps: ["know-budget"] });
    expect(rewards(both).filter((r) => r.kind === "budget")).toHaveLength(1);
  });

  it("caps goal points so adding goals can't farm them", () => {
    const goals = Array.from({ length: 15 }, (_, i) => ({ id: `g${i}`, name: `Goal ${i}`, target: 100, saved: 0, monthly: 10 }));
    expect(rewards(facts({ goals })).filter((r) => r.kind === "goal")).toHaveLength(MAX_REWARDED_GOALS);
  });

  it("does not depend on amounts saved, so a withdrawal never takes points away", () => {
    const goal = { id: "g", name: "Trip", target: 1000, saved: 900, monthly: 50 };
    expect(totalPoints(facts({ goals: [goal] }))).toBe(totalPoints(facts({ goals: [{ ...goal, saved: 0 }] })));
  });

  it("rewards a finished challenge once and an unfinished one not at all", () => {
    const c = started("save7");
    expect(totalPoints(facts({ challenges: [tick(c, "2026-12-01", 5)] }))).toBe(0);
    expect(totalPoints(facts({ challenges: [finishDaily(c, "2026-12-01")] }))).toBe(POINTS.challenge);
  });

  it("gives stage points when a stage's tasks are all done", () => {
    const seed = STAGES[0];
    const f = facts({}, { doneSteps: seed.steps.map((s) => s.id) });
    expect(rewards(f).some((r) => r.key === "stage:seed" && r.points === POINTS.stage)).toBe(true);
  });

  it("tells daily and weekly journey challenges apart", () => {
    const f = facts({}, { challengesDone: ["2026-12-01", "2026-W49", "junk"] });
    expect(totalPoints(f)).toBe(POINTS.dailyChallenge + POINTS.weeklyChallenge);
  });

  it("counts each review period once", () => {
    const r = { key: "2026-12", on: "2026-12-31" };
    const f = facts({ monthlyReviews: [r, r], weeklyReviews: [{ key: "2026-W50", on: "2026-12-13" }] });
    expect(totalPoints(f)).toBe(POINTS.monthlyReview + POINTS.weeklyReview);
  });

  it("lists dated history newest first, undated after", () => {
    const f = facts({ checkins: [{ day: "2026-12-01", spent: 0 }, { day: "2026-12-05", spent: 3 }], lessonsDone: ["a"] });
    expect(rewardHistory(f).map((r) => r.on)).toEqual(["2026-12-05", "2026-12-01", null]);
  });
});

describe("levels", () => {
  it("maps points to the seven named levels", () => {
    expect(levelFor(0)).toMatchObject({ level: 1, name: "Seed", toNext: 100, pct: 0 });
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100)).toMatchObject({ level: 2, name: "Sprout" });
    expect(levelFor(2500)).toMatchObject({ level: 7, name: "In Full Bloom", next: null, pct: 100 });
    expect(levelFor(10_000).level).toBe(7);
  });

  it("treats bad input as zero", () => {
    expect(levelFor(-5).level).toBe(1);
    expect(levelFor(Number.NaN).level).toBe(1);
  });

  it("shows progress inside a level", () => {
    expect(levelFor(175)).toMatchObject({ level: 2, toNext: 75, pct: 50 });
  });
});

describe("achievements", () => {
  const earned = (f: EngagementFacts) => achievementList(f).filter((b) => b.earned).map((b) => b.key);

  it("earns nothing at the start but shows progress", () => {
    const list = achievementList(facts());
    expect(list.filter((b) => b.earned)).toEqual([]);
    expect(list.find((b) => b.key === "consistent-learner")?.progress).toBe("0 of 5 lessons");
  });

  it("includes every badge the spec names", () => {
    const titles = achievementList(facts()).map((b) => b.title);
    for (const t of [
      "My First Step",
      "Budget Builder",
      "Savings Starter",
      "Consistent Learner",
      "Bill Organiser",
      "Debt Plan Champion",
      "Income Explorer",
      "Market Explorer",
      "Quiz Champion",
      "Financial Goal Setter",
      "Seven-Day Challenge",
      "Thirty-Day Challenge",
      "Market Skills Graduate",
      "In Full Bloom",
    ])
      expect(titles).toContain(t);
  });

  it("earns lesson, bill and goal badges at their thresholds", () => {
    const bills = [1, 2, 3].map((i) => ({ id: `b${i}`, name: `Bill ${i}`, amount: 10, dueDay: i }));
    const f = facts({ lessonsDone: ["1", "2", "3", "4", "5"], bills, goals: [{ id: "g", name: "Trip", target: 10, saved: 0, monthly: 1 }] });
    expect(earned(f)).toEqual(expect.arrayContaining(["consistent-learner", "bill-organiser", "goal-setter", "savings-starter"]));
  });

  it("earns the seven-day badge only for a finished daily challenge of 7+ days", () => {
    const weekend = finishDaily(started("nospend"), "2026-12-05");
    expect(earned(facts({ challenges: [weekend] }))).not.toContain("seven-day");
    const week = finishDaily(started("save7", "c2"), "2026-12-01");
    const f = facts({ challenges: [weekend, week] });
    expect(earned(f)).toContain("seven-day");
    expect(earned(f)).not.toContain("thirty-day");
    expect(achievementList(f).find((b) => b.key === "seven-day")?.on).toBe("2026-12-07");
  });

  it("counts a skipped debt stage as having no debt to plan", () => {
    expect(earned(facts({}, { skippedStages: ["debt"] }))).toContain("debt-plan");
  });
});

describe("garden flowers", () => {
  it("adds a flower for finished challenges, every 5 lessons and monthly reviews", () => {
    const f = facts({
      challenges: [finishDaily(started("save7"), "2026-12-01")],
      lessonsDone: Array.from({ length: 11 }, (_, i) => `l${i}`),
      monthlyReviews: [{ key: "2026-11", on: "2026-11-30" }],
    });
    const kinds = flowers(f).map((x) => x.kind);
    expect(kinds.filter((k) => k === "learning")).toHaveLength(2);
    expect(kinds).toContain("savings");
    expect(kinds).toContain("review");
  });

  it("never removes a flower when savings go down", () => {
    const goal = { id: "g", name: "Trip", target: 100, saved: 100, monthly: 10 };
    const c = finishDaily(started("save7"), "2026-12-01");
    expect(flowers(facts({ goals: [goal], challenges: [c] }))).toEqual(flowers(facts({ goals: [{ ...goal, saved: 0 }], challenges: [c] })));
  });
});

describe("challenges", () => {
  it("validates a custom challenge", () => {
    expect(startChallenge({ kind: "custom", title: " ", length: 5 }, "2026-12-01", "x")).toEqual({ error: "Give your challenge a name." });
    expect(startChallenge({ kind: "custom", title: "Tea", length: 1 }, "2026-12-01", "x")).toEqual({ error: "Choose between 2 and 366." });
    expect(startChallenge({ kind: "custom", title: "Tea", length: 2.5 }, "2026-12-01", "x")).toEqual({ error: "Choose between 2 and 366." });
    const ok = startChallenge({ kind: "custom", title: "Tea at home", length: 4, every: "week" }, "2026-12-01", "x");
    expect(ok).toMatchObject({ title: "Tea at home", length: 4, every: "week", ticks: [] });
  });

  it("allows one tick a day, or one a week for weekly challenges", () => {
    const c = tick(started("save7"), "2026-12-01", 5);
    expect(tick(c, "2026-12-01", 5)).toBe(c);
    const w = tick(started("emergency"), "2026-12-14", 100);
    expect(tickedThisPeriod(w, "2026-12-20")).toBe(true);
    expect(tick(w, "2026-12-20", 50)).toBe(w);
    expect(tick(w, "2026-12-21", 50).ticks).toHaveLength(2);
  });

  it("ignores bad amounts but keeps the tick", () => {
    const c = started("save7");
    expect(tick(c, "2026-12-01", -3).ticks[0].amount).toBeNull();
    expect(tick(c, "2026-12-01", Number.NaN).ticks[0].amount).toBeNull();
    expect(tick(c, "2026-12-01", 0).ticks[0].amount).toBeNull();
    expect(tick(c, "2026-12-01", 2.005).ticks[0].amount).toBe(2.01);
  });

  it("finishes on the last tick and accepts no more", () => {
    const done = finishDaily(started("nospend"), "2026-12-05");
    expect(isFinished(done)).toBe(true);
    expect(done.finished).toBe("2026-12-06");
    expect(tick(done, "2026-12-07", 1)).toBe(done);
  });

  it("can take back today's tick only", () => {
    const c = tick(tick(started("save7"), "2026-12-01", 1), "2026-12-02", 1);
    expect(untick(c, "2026-12-02").ticks.map((t) => t.day)).toEqual(["2026-12-01"]);
    expect(untick(c, "2026-12-09")).toBe(c);
  });

  it("finds the Monday of any day", () => {
    expect(weekStart("2026-12-14")).toBe("2026-12-14");
    expect(weekStart("2026-12-20")).toBe("2026-12-14");
    expect(weekStart("2027-01-01")).toBe("2026-12-28");
  });

  it("cleans malformed saved challenges", () => {
    const out = normalizeChallenges([
      null,
      { id: "x", kind: "nope" },
      { id: "y", kind: "save7", title: "", length: 99999, every: "month", started: "bad", ticks: [{ day: "2026-12-01", amount: -1 }, { day: "x" }] },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ title: "Seven-day savings", length: 7, every: "day", started: "2026-12-01", finished: null });
    expect(out[0].ticks).toEqual([{ day: "2026-12-01", amount: null }]);
    expect(normalizeChallenges("nope")).toEqual([]);
  });
});

describe("daily picks", () => {
  it("are the same all day and change the next day", () => {
    expect(dailyTip("2026-12-14")).toBe(dailyTip("2026-12-14"));
    expect(dailyTip("2026-12-14")).not.toBe(dailyTip("2026-12-15"));
    expect(dailyAffirmation("2026-12-14")).not.toBe(dailyAffirmation("2026-12-15"));
    expect(QUIZ_BANK).toContain(dailyQuestion("1999-01-01"));
  });

  it("has a valid answer for every quiz question", () => {
    for (const q of QUIZ_BANK) expect(q.options[q.answer]).toBeTruthy();
  });
});

describe("weekly review", () => {
  const today = new Date(2026, 11, 16); // Wed 16 Dec 2026

  it("handles an empty week", () => {
    const w = weeklySummary(facts(), today);
    expect(w).toMatchObject({ from: "2026-12-14", to: "2026-12-20", checkinDays: 0, spent: null, putAside: 0, reviewed: null });
  });

  it("totals this week's check-ins and challenge ticks only", () => {
    const c = tick(tick(started("save7", "c", "2026-12-10"), "2026-12-12", 50), "2026-12-15", 20);
    const w = weeklySummary(
      facts({
        checkins: [
          { day: "2026-12-13", spent: 999 },
          { day: "2026-12-14", spent: 0 },
          { day: "2026-12-15", spent: 12.5 },
          { day: "2026-12-16", spent: null },
        ],
        challenges: [c],
      }),
      today,
    );
    expect(w).toMatchObject({ checkinDays: 3, spent: 12.5, noSpendDays: 1, challengeTicks: 1, putAside: 20 });
  });
});

describe("monthly report", () => {
  const today = new Date(2026, 11, 20);

  it("never scores her, it uses supportive words", () => {
    const r = monthlyReport(facts(), today);
    expect(r.card.map((l) => l.growth)).toEqual(["starting", "starting", "starting", "starting", "starting"]);
    expect(r.netWorthChange).toBeNull();
    expect(r.suggestions.length).toBeGreaterThan(0);
    expect(r.suggestions.length).toBeLessThanOrEqual(4);
  });

  it("works out net worth change, including going down", () => {
    const netWorth = [
      { date: "2026-11-02", assets: 100, debts: 50, net: 50 },
      { date: "2026-12-10", assets: 100, debts: 80, net: 20 },
    ];
    expect(monthlyReport(facts({ netWorth }), today).netWorthChange).toBe(-30);
  });

  it("marks a line as blooming when she's been consistent", () => {
    const checkins = Array.from({ length: 10 }, (_, i) => ({ day: `2026-12-${String(i + 1).padStart(2, "0")}`, spent: 5 }));
    const r = monthlyReport(facts({ checkins }, { doneSteps: ["know-budget"] }), today);
    expect(r.card.find((l) => l.key === "budget")?.growth).toBe("blooming");
  });
});

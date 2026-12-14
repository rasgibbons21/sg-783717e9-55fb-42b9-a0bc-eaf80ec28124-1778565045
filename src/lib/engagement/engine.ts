import { AUTO_STEPS, stageProgress, type JourneyState } from "@/lib/journey/logic";
import { STAGES, findStep, type StageId } from "@/lib/journey/stages";
import type { Bill, Goal, NetWorthSnapshot } from "@/lib/moneyTools";
import type { SavedResult } from "@/lib/calculators/saved";
import { CHALLENGE_TEMPLATES, isFinished, type FinChallenge } from "./challenges";

/**
 * Bloom Points, levels, badges and garden flowers are all worked out here from what she has saved.
 * Nothing is stored as a running total, so the same action can never be rewarded twice, and the
 * garden, gallery, dashboard and journey always agree. Points never depend on how much money she
 * has, deposits or trades, and nothing is taken away for a missed day or a withdrawal.
 */

export interface DailyCheckin {
  /** yyyy-mm-dd */
  day: string;
  /** What she spent that day, or null for "I'd rather not say". 0 is a no-spend day. */
  spent: number | null;
}

export interface Review {
  /** "2026-W50" for a weekly review, "2026-12" for a monthly one. */
  key: string;
  /** yyyy-mm-dd it was completed. */
  on: string;
  note?: string;
}

export interface EngagementFacts {
  journey: JourneyState;
  lessonsDone: string[];
  quizzesDone: string[];
  goals: Goal[];
  bills: Bill[];
  savedCalcs: SavedResult[];
  netWorth: NetWorthSnapshot[];
  checkins: DailyCheckin[];
  challenges: FinChallenge[];
  weeklyReviews: Review[];
  monthlyReviews: Review[];
}

export const EMPTY_FACTS: Omit<EngagementFacts, "journey"> = {
  lessonsDone: [],
  quizzesDone: [],
  goals: [],
  bills: [],
  savedCalcs: [],
  netWorth: [],
  checkins: [],
  challenges: [],
  weeklyReviews: [],
  monthlyReviews: [],
};

export const POINTS = {
  onboarding: 25,
  task: 10,
  lesson: 10,
  quiz: 15,
  budget: 30,
  goal: 20,
  challenge: 50,
  stage: 100,
  monthlyReview: 30,
  weeklyReview: 10,
  dailyCheckin: 5,
  dailyChallenge: 5,
  weeklyChallenge: 15,
} as const;

/** Goals beyond this many earn no more points, so adding and deleting goals isn't a way to farm them. */
export const MAX_REWARDED_GOALS = 10;

export type RewardKind = keyof typeof POINTS;

export interface Reward {
  /** Unique per action, which is what stops a reward being given twice. */
  key: string;
  kind: RewardKind;
  label: string;
  points: number;
  /** yyyy-mm-dd when the app knows it, otherwise null. */
  on: string | null;
}

const list = <T>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const WEEK = /^\d{4}-W\d{2}$/;

export function stageDone(journey: JourneyState, id: StageId): boolean {
  const stage = STAGES.find((s) => s.id === id);
  return stage ? stageProgress(journey, stage).complete : false;
}

function stepDone(journey: JourneyState, ...ids: string[]): boolean {
  return ids.some((id) => journey.doneSteps.includes(id));
}

export function hasBudget(f: EngagementFacts): boolean {
  return stepDone(f.journey, "know-budget") || list(f.savedCalcs).some((s) => s.calcId === "budget");
}

export function rewards(f: EngagementFacts): Reward[] {
  const out: Reward[] = [];
  const add = (key: string, kind: RewardKind, label: string, on: string | null = null) => out.push({ key, kind, label, points: POINTS[kind], on });
  const j = f.journey;

  if (j.answers) add("onboarding", "onboarding", "Finished your money check-in");

  for (const id of new Set(j.doneSteps)) {
    if (AUTO_STEPS.includes(id)) continue;
    const found = findStep(id);
    if (found) add(`task:${id}`, "task", `Journey task: ${found.step.label}`);
  }

  for (const stage of STAGES) {
    if (stageProgress(j, stage).complete) add(`stage:${stage.id}`, "stage", `Finished ${stage.title}`);
  }

  for (const id of new Set(list(f.lessonsDone))) add(`lesson:${id}`, "lesson", "Finished a lesson");
  for (const id of new Set(list(f.quizzesDone))) add(`quiz:${id}`, "quiz", "Passed a lesson quiz");

  if (hasBudget(f)) {
    const saved = list(f.savedCalcs).find((s) => s.calcId === "budget");
    add("budget", "budget", "Made a budget", saved ? saved.at.slice(0, 10) : null);
  }

  for (const g of list(f.goals).slice(0, MAX_REWARDED_GOALS)) add(`goal:${g.id}`, "goal", `Set a goal: ${g.name}`);

  for (const c of list(f.challenges)) {
    if (isFinished(c)) add(`challenge:${c.id}`, "challenge", `Finished ${c.title}`, c.finished ?? null);
  }

  for (const key of new Set(j.challengesDone)) {
    if (DAY.test(key)) add(`daily:${key}`, "dailyChallenge", "Today's challenge", key);
    else if (WEEK.test(key)) add(`weekly:${key}`, "weeklyChallenge", "Weekly challenge", null);
  }

  const seenDays = new Set<string>();
  for (const c of list(f.checkins)) {
    if (!DAY.test(c.day) || seenDays.has(c.day)) continue;
    seenDays.add(c.day);
    add(`checkin:${c.day}`, "dailyCheckin", "Daily spending check-in", c.day);
  }

  const reviewed = (reviews: Review[], kind: RewardKind, label: string, prefix: string) => {
    const seen = new Set<string>();
    for (const r of list(reviews)) {
      if (seen.has(r.key)) continue;
      seen.add(r.key);
      add(`${prefix}:${r.key}`, kind, label, DAY.test(r.on) ? r.on : null);
    }
  };
  reviewed(f.weeklyReviews, "weeklyReview", "Weekly review", "week");
  reviewed(f.monthlyReviews, "monthlyReview", "Monthly review", "month");

  return out;
}

export function totalPoints(f: EngagementFacts): number {
  return rewards(f).reduce((sum, r) => sum + r.points, 0);
}

/** Newest first; rewards with no known date come after the dated ones. */
export function rewardHistory(f: EngagementFacts): Reward[] {
  return rewards(f)
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      if (a.r.on && b.r.on) return a.r.on === b.r.on ? b.i - a.i : a.r.on < b.r.on ? 1 : -1;
      if (a.r.on) return -1;
      if (b.r.on) return 1;
      return b.i - a.i;
    })
    .map((x) => x.r);
}

// ---- Levels ----

export const LEVELS = [
  { level: 1, name: "Seed", from: 0 },
  { level: 2, name: "Sprout", from: 100 },
  { level: 3, name: "Growing", from: 250 },
  { level: 4, name: "Budding", from: 500 },
  { level: 5, name: "Blossoming", from: 900 },
  { level: 6, name: "Flourishing", from: 1500 },
  { level: 7, name: "In Full Bloom", from: 2500 },
] as const;

export function levelFor(points: number): { level: number; name: string; next: { name: string; from: number } | null; toNext: number; pct: number } {
  const p = Math.max(0, Number.isFinite(points) ? Math.floor(points) : 0);
  let i = 0;
  while (i + 1 < LEVELS.length && p >= LEVELS[i + 1].from) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1] ?? null;
  if (!next) return { level: cur.level, name: cur.name, next: null, toNext: 0, pct: 100 };
  return {
    level: cur.level,
    name: cur.name,
    next: { name: next.name, from: next.from },
    toNext: next.from - p,
    pct: Math.floor(((p - cur.from) / (next.from - cur.from)) * 100),
  };
}

// ---- Achievements ----

export type BadgeIcon = "seed" | "wallet" | "jar" | "book" | "calendar" | "card" | "briefcase" | "chart" | "star" | "target" | "flower" | "trophy";

export interface Badge {
  key: string;
  title: string;
  description: string;
  icon: BadgeIcon;
  earned: boolean;
  /** yyyy-mm-dd when the app knows it. */
  on: string | null;
  /** How far along she is, e.g. "3 of 5 lessons", while not yet earned. */
  progress?: string;
}

const finishedOfLength = (f: EngagementFacts, min: number) =>
  list(f.challenges)
    .filter((c) => isFinished(c) && c.every === "day" && c.length >= min)
    .sort((a, b) => String(a.finished).localeCompare(String(b.finished)))[0] ?? null;

const count = (n: number, of: number, what: string) => `${Math.min(n, of)} of ${of} ${what}`;

export function achievementList(f: EngagementFacts): Badge[] {
  const j = f.journey;
  const lessons = new Set(list(f.lessonsDone)).size;
  const quizzes = new Set(list(f.quizzesDone)).size;
  const goals = list(f.goals).length;
  const bills = list(f.bills).length;
  const savingChallenge = list(f.challenges).some((c) => CHALLENGE_TEMPLATES[c.kind]?.saves && c.ticks.length > 0);
  const firstMonthly = [...list(f.monthlyReviews)].sort((a, b) => a.on.localeCompare(b.on))[0] ?? null;
  const weekly = new Set(list(f.weeklyReviews).map((r) => r.key)).size;
  const seven = finishedOfLength(f, 7);
  const thirty = finishedOfLength(f, 30);
  const investSteps = j.doneSteps.filter((id) => !AUTO_STEPS.includes(id) && findStep(id)?.stage.id === "invest").length;
  const allStages = STAGES.every((s) => {
    const p = stageProgress(j, s);
    return p.complete || p.skipped;
  });

  const b = (key: string, title: string, description: string, icon: BadgeIcon, earned: boolean, on: string | null = null, progress?: string): Badge => ({
    key,
    title,
    description,
    icon,
    earned,
    on: earned ? on : null,
    progress: earned ? undefined : progress,
  });

  return [
    b("first-step", "My First Step", "Finished your money check-in or first task", "seed", j.answers !== null || j.doneSteps.length > 0),
    b("budget-builder", "Budget Builder", "Made your first budget", "wallet", hasBudget(f)),
    b("savings-starter", "Savings Starter", "Set a savings goal or started a savings challenge", "jar", goals > 0 || savingChallenge),
    b("consistent-learner", "Consistent Learner", "Finished 5 lessons", "book", lessons >= 5, null, count(lessons, 5, "lessons")),
    b("bill-organiser", "Bill Organiser", "Listed 3 or more bills", "calendar", bills >= 3, null, count(bills, 3, "bills")),
    b(
      "debt-plan",
      "Debt Plan Champion",
      "Made a debt repayment plan, or have no debt",
      "card",
      stepDone(j, "debt-plan") || stageProgress(j, STAGES.find((s) => s.id === "debt")!).complete || j.skippedStages.includes("debt"),
    ),
    b("income-explorer", "Income Explorer", "Picked an income idea to explore", "briefcase", stepDone(j, "income-pick", "income-plan") || stageDone(j, "income")),
    b("market-explorer", "Market Explorer", "Finished your first investing or trading lesson", "chart", investSteps > 0),
    b("quiz-champion", "Quiz Champion", "Passed 5 lesson quizzes", "star", quizzes >= 5, null, count(quizzes, 5, "quizzes")),
    b("goal-setter", "Financial Goal Setter", "Set your first money goal", "target", goals > 0 || stepDone(j, "seed-goal")),
    b("seven-day", "Seven-Day Challenge", "Finished a challenge of 7 days or more", "trophy", !!seven, seven?.finished ?? null),
    b("thirty-day", "Thirty-Day Challenge", "Finished a challenge of 30 days or more", "trophy", !!thirty, thirty?.finished ?? null),
    b("steady-reviewer", "Steady Reviewer", "Did 4 weekly reviews", "calendar", weekly >= 4, null, count(weekly, 4, "reviews")),
    b("monthly-reviewer", "Month in Review", "Finished your first monthly review", "calendar", !!firstMonthly, firstMonthly?.on ?? null),
    b("market-graduate", "Market Skills Graduate", "Finished the investing or trading path", "chart", stageDone(j, "invest")),
    b("full-bloom", "In Full Bloom", "Finished every stage of your journey", "flower", allStages),
  ];
}

// ---- Garden ----

export type FlowerKind = "savings" | "learning" | "budget" | "debt" | "literacy" | "review";

export interface Flower {
  key: string;
  kind: FlowerKind;
  label: string;
}

export const FLOWER_LABEL: Record<FlowerKind, string> = {
  savings: "Savings challenge",
  learning: "Lessons",
  budget: "Budgeting",
  debt: "Debt plan",
  literacy: "Money knowledge",
  review: "Monthly review",
};

/** Extra flowers beside her main plant. They only ever get added: nothing removes one. */
export function flowers(f: EngagementFacts): Flower[] {
  const out: Flower[] = [];
  for (const c of list(f.challenges)) {
    if (isFinished(c)) out.push({ key: `challenge:${c.id}`, kind: "savings", label: c.title });
  }
  const lessons = new Set(list(f.lessonsDone)).size;
  for (let i = 1; i <= Math.floor(lessons / 5); i++) out.push({ key: `lessons:${i}`, kind: "learning", label: `${i * 5} lessons` });
  if (hasBudget(f)) out.push({ key: "budget", kind: "budget", label: "First budget" });
  if (list(f.bills).length >= 3) out.push({ key: "bills", kind: "budget", label: "Bills organised" });
  const badges = achievementList(f);
  if (badges.find((x) => x.key === "debt-plan")?.earned) out.push({ key: "debt", kind: "debt", label: "Debt plan" });
  if (badges.find((x) => x.key === "quiz-champion")?.earned) out.push({ key: "quizzes", kind: "literacy", label: "Quiz Champion" });
  for (const r of new Set(list(f.monthlyReviews).map((x) => x.key))) out.push({ key: `review:${r}`, kind: "review", label: `${r} review` });
  return out;
}

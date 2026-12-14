import { weekKey } from "@/lib/journey/logic";
import { billSummary, goalStatus, isoDay } from "@/lib/moneyTools";
import { achievementList, hasBudget, type EngagementFacts, type Review } from "./engine";
import { isFinished, setAside, weekStart } from "./challenges";

const round2 = (n: number) => Math.round(n * 100) / 100;
const list = <T>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + n));
  return date.toISOString().slice(0, 10);
}

// ---- Weekly ----

export interface WeeklySummary {
  key: string;
  /** Monday and Sunday of the week, yyyy-mm-dd. */
  from: string;
  to: string;
  checkinDays: number;
  /** Total of the days she recorded an amount; null when she recorded none. */
  spent: number | null;
  noSpendDays: number;
  challengeTicks: number;
  /** What she put aside through challenges this week. */
  putAside: number;
  billsDueSoon: { name: string; amount: number; dueDay: number }[];
  goals: { name: string; percent: number; onTrack: boolean | null }[];
  weeklyChallengeDone: boolean;
  reviewed: Review | null;
}

export function weeklySummary(f: EngagementFacts, today: Date): WeeklySummary {
  const day = isoDay(today);
  const from = weekStart(day);
  const to = addDays(from, 6);
  const key = weekKey(today);
  const inWeek = (d: string) => d >= from && d <= to;

  const checkins = list(f.checkins).filter((c) => inWeek(c.day));
  const amounts = checkins.filter((c) => c.spent !== null).map((c) => c.spent as number);
  const ticks = list(f.challenges).flatMap((c) => c.ticks).filter((t) => inWeek(t.day));

  return {
    key,
    from,
    to,
    checkinDays: new Set(checkins.map((c) => c.day)).size,
    spent: amounts.length ? round2(amounts.reduce((a, b) => a + b, 0)) : null,
    noSpendDays: checkins.filter((c) => c.spent === 0).length,
    challengeTicks: ticks.length,
    putAside: round2(ticks.reduce((s, t) => s + (t.amount ?? 0), 0)),
    billsDueSoon: billSummary(list(f.bills), today).dueSoon.map((b) => ({ name: b.name, amount: b.amount, dueDay: b.dueDay })),
    goals: list(f.goals).map((g) => {
      const s = goalStatus(g, today);
      return { name: g.name, percent: s.percent, onTrack: s.onTrack };
    }),
    weeklyChallengeDone: f.journey.challengesDone.includes(key),
    reviewed: list(f.weeklyReviews).find((r) => r.key === key) ?? null,
  };
}

// ---- Monthly ----

export type Growth = "starting" | "growing" | "blooming";

export const GROWTH_LABEL: Record<Growth, string> = {
  starting: "Getting started",
  growing: "Growing",
  blooming: "Blooming",
};

export interface ReportLine {
  key: "budget" | "savings" | "organisation" | "learning" | "goals";
  title: string;
  growth: Growth;
  detail: string;
}

export interface MonthlyReport {
  key: string;
  label: string;
  card: ReportLine[];
  netWorthChange: number | null;
  challengesFinished: number;
  putAside: number;
  checkinDays: number;
  goalsOnTrack: number;
  goalsTotal: number;
  billsEachMonth: number;
  badgesEarned: string[];
  suggestions: { text: string; href: string }[];
  reviewed: Review | null;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function monthKeyOf(today: Date): string {
  return isoDay(today).slice(0, 7);
}

export function monthlyReport(f: EngagementFacts, today: Date): MonthlyReport {
  const key = monthKeyOf(today);
  const inMonth = (d: string | null | undefined) => typeof d === "string" && d.startsWith(key);
  const label = today.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const checkinDays = new Set(list(f.checkins).filter((c) => inMonth(c.day)).map((c) => c.day)).size;
  const ticks = list(f.challenges).flatMap((c) => c.ticks).filter((t) => inMonth(t.day));
  const putAside = round2(ticks.reduce((s, t) => s + (t.amount ?? 0), 0));
  const finishedThisMonth = list(f.challenges).filter((c) => isFinished(c) && inMonth(c.finished));
  const goals = list(f.goals);
  const statuses = goals.map((g) => goalStatus(g, today));
  const goalsOnTrack = statuses.filter((s) => s.done || s.onTrack === true || (s.onTrack === null && s.months !== null)).length;
  const bills = list(f.bills);
  const billsEachMonth = billSummary(bills, today).total;

  const snaps = [...list(f.netWorth)].sort((a, b) => a.date.localeCompare(b.date));
  const thisMonth = snaps.filter((s) => inMonth(s.date));
  const before = snaps.filter((s) => s.date < `${key}-01`);
  const latest = thisMonth[thisMonth.length - 1];
  const base = before[before.length - 1] ?? (thisMonth.length > 1 ? thisMonth[0] : undefined);
  const netWorthChange = latest && base && base !== latest ? round2(latest.net - base.net) : null;

  const lessons = new Set(list(f.lessonsDone)).size;
  const tasks = f.journey.doneSteps.length;
  const budget = hasBudget(f);
  const badges = achievementList(f);
  const badgesEarned = badges.filter((b) => b.earned && inMonth(b.on)).map((b) => b.title);

  const grow = (start: boolean, bloom: boolean): Growth => (bloom ? "blooming" : start ? "growing" : "starting");

  const card: ReportLine[] = [
    {
      key: "budget",
      title: "Budget awareness",
      growth: grow(budget || checkinDays > 0, budget && checkinDays >= 10),
      detail: budget
        ? `You have a budget and checked in on your spending ${plural(checkinDays, "day")} this month.`
        : checkinDays > 0
          ? `You checked in on your spending ${plural(checkinDays, "day")} this month.`
          : "Making a budget or checking in on your spending will grow this one.",
    },
    {
      key: "savings",
      title: "Savings consistency",
      growth: grow(ticks.length > 0 || goals.length > 0, ticks.length >= 8 || finishedThisMonth.length > 0),
      detail:
        ticks.length > 0
          ? `You ticked off a savings or spending challenge ${plural(ticks.length, "time")} this month.`
          : goals.length > 0
            ? "You have a savings goal. A challenge can help you add to it regularly."
            : "A small savings challenge is a gentle way to start.",
    },
    {
      key: "organisation",
      title: "Financial organisation",
      growth: grow(bills.length > 0 || snaps.length > 0, bills.length >= 3 && thisMonth.length > 0),
      detail:
        bills.length > 0
          ? `${plural(bills.length, "bill")} listed${thisMonth.length ? ", and you saved your net worth this month" : ""}.`
          : "Listing your bills keeps due dates from sneaking up on you.",
    },
    {
      key: "learning",
      title: "Learning progress",
      growth: grow(lessons > 0 || tasks > 0, lessons >= 5 || tasks >= 10),
      detail:
        lessons > 0 || tasks > 0
          ? `${plural(lessons, "lesson")} and ${plural(tasks, "journey task")} finished so far.`
          : "One five-minute lesson is a great place to start.",
    },
    {
      key: "goals",
      title: "Goal progress",
      growth: grow(goals.length > 0, goals.length > 0 && goalsOnTrack === goals.length),
      detail: goals.length
        ? `${goalsOnTrack} of ${plural(goals.length, "goal")} on track or done.`
        : "Naming one thing you're saving for gives your money a job.",
    },
  ];

  const suggestions: { text: string; href: string }[] = [];
  if (!budget) suggestions.push({ text: "Make a simple budget for next month", href: "/tools/calculators/budget" });
  if (bills.length < 3) suggestions.push({ text: "List your regular bills and their due dates", href: "/tools/bills" });
  if (goals.length === 0) suggestions.push({ text: "Set one savings goal", href: "/tools/goals" });
  else if (goalsOnTrack < goals.length) suggestions.push({ text: "Look again at a goal that's behind and adjust it", href: "/tools/goals" });
  if (list(f.challenges).every((c) => isFinished(c))) suggestions.push({ text: "Start a small savings challenge", href: "/challenges" });
  if (thisMonth.length === 0) suggestions.push({ text: "Save your net worth to see how it changes", href: "/tools/net-worth" });
  if (lessons < 5) suggestions.push({ text: "Finish one five-minute lesson a week", href: "/lessons" });

  return {
    key,
    label,
    card,
    netWorthChange,
    challengesFinished: finishedThisMonth.length,
    putAside,
    checkinDays,
    goalsOnTrack,
    goalsTotal: goals.length,
    billsEachMonth,
    badgesEarned,
    suggestions: suggestions.slice(0, 4),
    reviewed: list(f.monthlyReviews).find((r) => r.key === key) ?? null,
  };
}

/** Totals for one challenge, for the challenge card. */
export function challengeTotals(c: Parameters<typeof setAside>[0]) {
  return { done: c.ticks.length, left: Math.max(0, c.length - c.ticks.length), putAside: setAside(c) };
}

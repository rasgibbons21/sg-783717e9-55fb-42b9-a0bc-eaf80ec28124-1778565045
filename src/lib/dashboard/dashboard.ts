import type { Bill as DeviceBill } from "@/lib/moneyTools";
import { billSummary, dueDateThisMonth } from "@/lib/moneyTools";
import { CATEGORY_LABEL, NOTHING_TODAY, type Category, type Entry } from "@/lib/budget/types";
import type { Answers, HelpTopic } from "@/lib/journey/stages";

/**
 * Pure helpers for the signed-in dashboard. Everything here works from what she has entered herself.
 * Nothing invents a figure: a card with no data of hers is shown as an empty state.
 */

// ---- Daily challenge ----

export const DAILY_CHALLENGES = [
  "Write down everything you spend today.",
  "Have a no-spend day, or as close as feels right.",
  "Move any small amount into savings.",
  "Check the due date of your next bill.",
  "Look at one subscription and decide if it still earns its place.",
  "Make coffee or lunch at home today.",
  "Read one short money lesson.",
  "Name one thing you're saving for and write it down.",
  "Check your bank balance without judging it.",
  "Unsubscribe from one shopping email list.",
  "Put one thing you don't need up for sale or give it away.",
  "Find one bill you could ask to lower.",
  "Tell someone you trust about one money goal.",
  "Spend five minutes learning one new money word in the glossary.",
];

/** The local calendar day, as "2026-12-14". */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function dailyChallenge(date: Date): { key: string; text: string } {
  const key = dayKey(date);
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - start.getTime()) / 86_400_000);
  return { key, text: DAILY_CHALLENGES[(date.getFullYear() * 367 + dayOfYear) % DAILY_CHALLENGES.length] };
}

// ---- My Bloom Garden ----

export const GARDEN_STAGES = [
  "Seed planted",
  "Germinating seed",
  "Young sprout",
  "First leaves",
  "Growing plant",
  "Flower bud",
  "Opening flower",
  "Fully blooming flower",
] as const;

/** Her garden level from 1 to 8, from her saved journey progress. It never goes backwards for a missed day. */
export function gardenLevel(fraction: number): { level: number; name: string; toNext: number } {
  const f = Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0));
  const steps = GARDEN_STAGES.length - 1;
  const exact = f * steps;
  const index = Math.min(steps, Math.floor(exact + 1e-9));
  const toNext = index === steps ? 100 : Math.round((exact - index) * 100);
  return { level: index + 1, name: GARDEN_STAGES[index], toNext };
}

// ---- Today's recommended task ----

export interface TaskInput {
  today: Date;
  answers: Answers | null;
  hasBudgetPlan: boolean;
  loggedSpendingToday: boolean;
  deviceBills: DeviceBill[];
  next: { id: string; label: string; minutes: number; href: string } | null;
}

export interface TodayTask {
  title: string;
  why: string;
  href: string;
  action: string;
  minutes: number;
}

/** "Light bill" stays as is; "Rent" becomes "Rent bill". */
export const billLabel = (name: string) => (/\bbill$/i.test(name.trim()) ? name.trim() : `${name.trim()} bill`);

const wants = (answers: Answers | null, ...topics: HelpTopic[]) =>
  !!answers && answers.help.some((t) => topics.includes(t) || t === "everything");

/** One achievable action, picked from her goals and what she has saved so far. */
export function todaysTask(input: TaskInput): TodayTask {
  const { today, answers, hasBudgetPlan, deviceBills, next } = input;

  if (!answers) {
    return {
      title: "Finish your money check-in",
      why: "Seven quick questions so Pansy can suggest where to start.",
      href: "/journey/start",
      action: "Start",
      minutes: 2,
    };
  }

  const bills = billSummary(deviceBills, today);
  if (bills.overdue.length > 0) {
    const bill = bills.overdue[0];
    return {
      title: `Check on your ${billLabel(bill.name)}`,
      why: "It's past its due day and not marked paid yet.",
      href: "/tools/bills",
      action: "Open bills",
      minutes: 2,
    };
  }
  if (bills.next) {
    const due = dueDateThisMonth(bills.next, today);
    const days = Math.round((due.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 86_400_000);
    if (days <= 3) {
      const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
      return {
        title: `Get ready for your ${billLabel(bills.next.name)}`,
        why: `It's due ${when}.`,
        href: "/tools/bills",
        action: "Open bills",
        minutes: 2,
      };
    }
  }

  if (!hasBudgetPlan && wants(answers, "money", "bills", "saving", "debt")) {
    return {
      title: "Set up your budget planner",
      why: "It shows what's safe to spend until payday.",
      href: "/budget/setup",
      action: "Set it up",
      minutes: 5,
    };
  }
  if (hasBudgetPlan && !input.loggedSpendingToday) {
    return {
      title: "Record today's spending",
      why: "A few seconds a day keeps your budget honest.",
      href: "/budget",
      action: "Record it",
      minutes: 1,
    };
  }
  if (deviceBills.length === 0 && wants(answers, "bills", "money")) {
    return {
      title: "Add your next bill",
      why: "So you see what's due before it's due.",
      href: "/tools/bills",
      action: "Add a bill",
      minutes: 2,
    };
  }
  if (next && next.minutes <= 10) {
    return { title: next.label, why: "It's the next step on your journey.", href: next.href, action: "Do it now", minutes: next.minutes };
  }
  if (wants(answers, "invest", "trade")) {
    return {
      title: "Complete a three-minute lesson",
      why: "Small lessons add up to real confidence.",
      href: "/lessons",
      action: "Open a lesson",
      minutes: 3,
    };
  }
  return {
    title: "Review your savings goal",
    why: "A quick look keeps your goal in sight.",
    href: "/tools/goals",
    action: "Review it",
    minutes: 3,
  };
}

// ---- Recommended lessons ----

export interface LessonPick {
  title: string;
  subtitle: string;
  href: string;
  minutes: number;
}

export interface LessonSource {
  /** The Academy's beginner path, in order. */
  beginner: { slug: string; title: string; subtitle: string; minutes: number }[];
  /** The side hustle tutorials. */
  hustles: { slug: string; title: string; blurb: string; minutes: number }[];
}

/** Up to three lessons for her: unfinished beginner lessons, and side hustle tutorials when she wants more income. */
export function recommendedLessons(answers: Answers | null, completed: string[], source: LessonSource): LessonPick[] {
  const done = new Set(completed);
  const lessons = source.beginner
    .filter((l) => !done.has(l.slug))
    .map((l) => ({ title: l.title, subtitle: l.subtitle, href: `/lessons/${l.slug}`, minutes: l.minutes }));
  const hustles = source.hustles.map((h) => ({ title: h.title, subtitle: h.blurb, href: `/work-from-home/${h.slug}`, minutes: h.minutes }));
  const incomeFirst = wants(answers, "income", "hustle") && !wants(answers, "invest", "trade");
  const picks = incomeFirst
    ? [...hustles.slice(0, 2), ...lessons.slice(0, 1)]
    : wants(answers, "income", "hustle")
      ? [...lessons.slice(0, 2), ...hustles.slice(0, 1)]
      : lessons.slice(0, 3);
  return (picks.length > 0 ? picks : hustles.slice(0, 3)).slice(0, 3);
}

// ---- Financial overview ----

export interface DeviceRow {
  amount?: string;
  balance?: string;
}

export interface OverviewInput {
  budget: {
    monthlyIncomeCents: number;
    monthSpendingCents: number;
    availableCents: number;
    savingsCents: number;
  } | null;
  debts: DeviceRow[];
  bills: DeviceBill[];
  assets: DeviceRow[];
  owed: DeviceRow[];
  today: Date;
}

export type OverviewKey = "income" | "spending" | "available" | "savings" | "debt" | "bills" | "networth";

export interface OverviewCard {
  key: OverviewKey;
  label: string;
  /** In whole currency units. Null when she hasn't added anything for this card. */
  value: number | null;
  note?: string;
  href: string;
  empty: string;
  emptyAction: string;
}

const toNumber = (v: string | undefined) => {
  const n = parseFloat((v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const sum = (rows: DeviceRow[], field: keyof DeviceRow) => rows.reduce((s, r) => s + toNumber(r[field]), 0);
const hasAny = (rows: DeviceRow[], field: keyof DeviceRow) => rows.some((r) => toNumber(r[field]) !== 0);

export function overviewCards(input: OverviewInput): OverviewCard[] {
  const b = input.budget;
  const billInfo = billSummary(input.bills, input.today);
  const netWorthKnown = hasAny(input.assets, "amount") || hasAny(input.owed, "amount");
  return [
    {
      key: "income",
      label: "Monthly income",
      value: b ? b.monthlyIncomeCents / 100 : null,
      href: "/budget",
      empty: "Add your pay to see this.",
      emptyAction: "Set up budget",
    },
    {
      key: "spending",
      label: "Spent this month",
      value: b ? b.monthSpendingCents / 100 : null,
      href: "/budget",
      empty: "Record spending in your budget.",
      emptyAction: "Open budget",
    },
    {
      key: "available",
      label: "Left to spend until payday",
      value: b ? b.availableCents / 100 : null,
      href: "/budget",
      empty: "Your budget works this out.",
      emptyAction: "Set up budget",
    },
    {
      key: "savings",
      label: "Savings",
      value: b ? b.savingsCents / 100 : null,
      href: "/budget#challenges",
      empty: "Track what you put aside.",
      emptyAction: "Start saving",
    },
    {
      key: "debt",
      label: "Debt left to pay",
      value: hasAny(input.debts, "balance") ? sum(input.debts, "balance") : null,
      href: "/tools/debt-payoff",
      empty: "List your debts to plan them off.",
      emptyAction: "Add debts",
    },
    {
      key: "bills",
      label: "Bills left this month",
      value: input.bills.length > 0 ? billInfo.leftToPay : null,
      note: billInfo.next ? `Next: ${billInfo.next.name} on the ${ordinal(billInfo.next.dueDay)}` : undefined,
      href: "/tools/bills",
      empty: "Add bills to see what's due.",
      emptyAction: "Add bills",
    },
    {
      key: "networth",
      label: "Net worth",
      value: netWorthKnown ? sum(input.assets, "amount") - sum(input.owed, "amount") : null,
      href: "/tools/net-worth",
      empty: "Add what you own and owe.",
      emptyAction: "Work it out",
    },
  ];
}

export interface CategorySpend {
  key: string;
  label: string;
  amountCents: number;
}

/** Her spending added up by category, biggest first. Anything past `limit` is grouped as "Everything else". */
export function spendingByCategory(expenses: Pick<Entry, "category" | "amountCents">[], limit = 4): CategorySpend[] {
  const totals = new Map<string, number>();
  for (const e of expenses) {
    if (e.category === NOTHING_TODAY || e.amountCents <= 0) continue;
    totals.set(e.category, (totals.get(e.category) ?? 0) + e.amountCents);
  }
  const all = [...totals]
    .map(([key, amountCents]) => ({ key, label: CATEGORY_LABEL[key as Category] ?? key, amountCents }))
    .sort((a, b) => b.amountCents - a.amountCents);
  if (all.length <= limit + 1) return all;
  const rest = all.slice(limit).reduce((s, c) => s + c.amountCents, 0);
  return [...all.slice(0, limit), { key: "rest", label: "Everything else", amountCents: rest }];
}

export function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th");
  return `${n}${s}`;
}

/** Whole currency units in her currency, falling back to a plain number if the code is unknown. */
export function formatAmount(value: number, currency: string, locale?: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: Math.abs(value) >= 1000 ? 0 : 2 }).format(
      value,
    );
  } catch {
    return value.toLocaleString(locale, { maximumFractionDigits: 2 });
  }
}

// ---- The bell ----

export interface InboxItem {
  id: string;
  title: string;
  body: string;
  href: string;
}

/** In-app reminders only, built from her own data. Nothing is sent to her phone or email. */
export function inboxItems(input: {
  today: Date;
  hasAnswers: boolean;
  bills: DeviceBill[];
  next: { label: string; href: string } | null;
  challengeDone: boolean;
}): InboxItem[] {
  const items: InboxItem[] = [];
  const bills = billSummary(input.bills, input.today);
  for (const bill of bills.overdue.slice(0, 2)) {
    items.push({
      id: `overdue-${bill.id}`,
      title: `${bill.name} is past its due day`,
      body: "Mark it paid in your bill tracker once it's done.",
      href: "/tools/bills",
    });
  }
  if (bills.next) {
    items.push({
      id: `next-${bills.next.id}`,
      title: `${bills.next.name} is due on the ${ordinal(bills.next.dueDay)}`,
      body: "Your next unpaid bill this month.",
      href: "/tools/bills",
    });
  }
  if (!input.hasAnswers) {
    items.push({
      id: "checkin",
      title: "Your money check-in is waiting",
      body: "Seven quick questions to find your starting stage.",
      href: "/journey/start",
    });
  } else if (input.next) {
    items.push({ id: "journey", title: "Your next journey step", body: input.next.label, href: input.next.href });
  }
  if (!input.challengeDone) {
    items.push({
      id: "challenge",
      title: "Today's challenge is ready",
      body: "One small action for today.",
      href: "/home#daily-challenge",
    });
  }
  return items;
}

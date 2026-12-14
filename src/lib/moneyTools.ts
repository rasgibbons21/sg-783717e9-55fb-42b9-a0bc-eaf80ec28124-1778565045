/** Plain-maths money planners behind the Home blocks. Amounts are in dollars; nothing here is advice. */

const round2 = (n: number) => Math.round(n * 100) / 100;
const MAX_MONTHS = 600;

export interface Debt {
  name: string;
  balance: number;
  /** Yearly interest rate, in percent. */
  apr: number;
  minPayment: number;
}

export type PayoffMethod = "avalanche" | "snowball";

export interface PayoffResult {
  ok: true;
  months: number;
  totalInterest: number;
  totalPaid: number;
  /** Names in the order they are paid off, with the month each one clears. */
  order: { name: string; month: number }[];
}

export type PayoffOutcome = PayoffResult | { ok: false; error: string };

/**
 * Pays every minimum each month, then puts the extra (plus freed-up minimums) on one target debt:
 * highest rate first (avalanche) or smallest balance first (snowball).
 */
export function planDebtPayoff(debts: Debt[], extra: number, method: PayoffMethod): PayoffOutcome {
  const live = debts.filter((d) => d.balance > 0).map((d) => ({ ...d, balance: round2(d.balance) }));
  if (live.length === 0) return { ok: false, error: "Add at least one debt with a balance." };
  if (live.some((d) => !(d.apr >= 0) || !(d.minPayment > 0)))
    return { ok: false, error: "Each debt needs a rate of 0 or more and a minimum payment above 0." };
  if (!(extra >= 0)) return { ok: false, error: "Extra payment can't be negative." };

  const budget = live.reduce((s, d) => s + d.minPayment, 0) + extra;
  let totalInterest = 0;
  let totalPaid = 0;
  const order: { name: string; month: number }[] = [];

  for (let month = 1; month <= MAX_MONTHS; month++) {
    for (const d of live) {
      if (d.balance <= 0) continue;
      const interest = round2((d.balance * d.apr) / 100 / 12);
      d.balance = round2(d.balance + interest);
      totalInterest += interest;
    }
    let pool = budget;
    for (const d of live) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.minPayment, d.balance, pool);
      d.balance = round2(d.balance - pay);
      pool -= pay;
      totalPaid += pay;
    }
    const open = live.filter((d) => d.balance > 0);
    open.sort((a, b) => (method === "avalanche" ? b.apr - a.apr || a.balance - b.balance : a.balance - b.balance || b.apr - a.apr));
    for (const d of open) {
      if (pool <= 0) break;
      const pay = Math.min(pool, d.balance);
      d.balance = round2(d.balance - pay);
      pool -= pay;
      totalPaid += pay;
    }
    for (const d of live) {
      if (d.balance <= 0 && !order.some((o) => o.name === d.name)) order.push({ name: d.name, month });
    }
    if (live.every((d) => d.balance <= 0)) {
      return { ok: true, months: month, totalInterest: round2(totalInterest), totalPaid: round2(totalPaid), order };
    }
  }
  return { ok: false, error: "At these payments the debt isn't paid off within 50 years. Try a bigger payment." };
}

/** Months to reach a goal with a fixed monthly deposit and an optional yearly growth rate. */
export function monthsToGoal(goal: number, saved: number, monthly: number, yearlyRatePercent = 0): number | null {
  if (!(goal > 0) || saved < 0 || monthly < 0) return null;
  if (saved >= goal) return 0;
  const r = yearlyRatePercent / 100 / 12;
  let balance = saved;
  for (let m = 1; m <= MAX_MONTHS; m++) {
    balance = balance * (1 + r) + monthly;
    if (balance >= goal - 0.005) return m;
  }
  return null;
}

/** The monthly deposit that reaches a goal in a set number of months. */
export function monthlyForGoal(goal: number, saved: number, months: number, yearlyRatePercent = 0): number | null {
  if (!(goal > 0) || saved < 0 || !(months >= 1)) return null;
  const r = yearlyRatePercent / 100 / 12;
  const grown = saved * Math.pow(1 + r, months);
  const gap = goal - grown;
  if (gap <= 0) return 0;
  const factor = r === 0 ? months : (Math.pow(1 + r, months) - 1) / r;
  return Math.ceil((gap / factor) * 100) / 100;
}

export interface EmergencyPlan {
  target: number;
  gap: number;
  percent: number;
  months: number | null;
}

export function planEmergencyFund(essentials: number, monthsCover: number, saved: number, monthly: number): EmergencyPlan | null {
  if (!(essentials > 0) || !(monthsCover > 0) || saved < 0 || monthly < 0) return null;
  const target = round2(essentials * monthsCover);
  const gap = round2(Math.max(0, target - saved));
  const percent = Math.min(100, Math.round((saved / target) * 100));
  const months = gap === 0 ? 0 : monthly > 0 ? Math.ceil(gap / monthly) : null;
  return { target, gap, percent, months };
}

export interface Line {
  id: string;
  name: string;
  amount: number;
}

export function netWorth(assets: Line[], debts: Line[]) {
  const sum = (xs: Line[]) => round2(xs.reduce((s, x) => s + (Number.isFinite(x.amount) && x.amount > 0 ? x.amount : 0), 0));
  const a = sum(assets);
  const d = sum(debts);
  return { assets: a, debts: d, net: round2(a - d) };
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  /** Day of the month it's due, 1 to 31. */
  dueDay: number;
  /** The month ("2026-12") it was last marked paid. */
  paidMonth?: string;
  /** Monthly unless set. Bills saved before this field existed are monthly. */
  frequency?: "monthly" | "yearly";
  /** For a yearly bill, the month it's due, 1 to 12. */
  dueMonth?: number;
  category?: BillCategory;
}

export const BILL_CATEGORIES = [
  "Housing",
  "Utilities",
  "Phone and internet",
  "Transport",
  "Insurance",
  "Debt",
  "Subscriptions",
  "Childcare and school",
  "Other",
] as const;
export type BillCategory = (typeof BILL_CATEGORIES)[number];

export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const isYearly = (b: Bill) => b.frequency === "yearly" && typeof b.dueMonth === "number" && b.dueMonth >= 1 && b.dueMonth <= 12;

/** Is this bill due in the month of the given day? Monthly bills always are; yearly ones only in their month. */
export function dueThisMonth(bill: Bill, today: Date): boolean {
  return !isYearly(bill) || bill.dueMonth === today.getMonth() + 1;
}

/** What a bill costs per month on average: a yearly bill spread over 12 months. */
export function monthlyShare(bill: Bill): number {
  return isYearly(bill) ? round2(bill.amount / 12) : bill.amount;
}

/** The bill's due date this month, moved to the month's last day when the month is short. */
export function dueDateThisMonth(bill: Bill, today: Date): Date {
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return new Date(today.getFullYear(), today.getMonth(), Math.min(bill.dueDay, last));
}

/** When a bill is next due: this month's date until it's ticked off (even if late), then the next month it falls in. */
export function nextDueDate(bill: Bill, today: Date): Date {
  for (let i = 0; i <= 12; i++) {
    const probe = new Date(today.getFullYear(), today.getMonth() + i, 1);
    if (!dueThisMonth(bill, probe)) continue;
    if (i === 0 && bill.paidMonth === monthKey(today)) continue;
    return dueDateThisMonth(bill, probe);
  }
  return dueDateThisMonth(bill, today);
}

export function billSummary(bills: Bill[], today: Date) {
  const month = monthKey(today);
  const thisMonth = bills.filter((b) => dueThisMonth(b, today));
  const unpaid = thisMonth.filter((b) => b.paidMonth !== month);
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const overdue = unpaid.filter((b) => dueDateThisMonth(b, today) < dayStart);
  const upcoming = unpaid.filter((b) => dueDateThisMonth(b, today) >= dayStart).sort((a, b) => a.dueDay - b.dueDay);
  const in7 = new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate() + 7);
  return {
    /** Monthly bills plus a twelfth of each yearly bill. */
    total: round2(bills.reduce((s, b) => s + monthlyShare(b), 0)),
    leftToPay: round2(unpaid.reduce((s, b) => s + b.amount, 0)),
    /** A twelfth of the yearly bills, to put aside each month. */
    setAside: round2(bills.filter(isYearly).reduce((s, b) => s + b.amount / 12, 0)),
    overdue,
    next: upcoming[0] ?? null,
    /** Unpaid bills due in the next 7 days, today included. */
    dueSoon: upcoming.filter((b) => dueDateThisMonth(b, today) < in7),
  };
}

/** "in 1 year 3 months", from a month count. */
export function describeMonths(months: number): string {
  if (months <= 0) return "now";
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [y ? `${y} year${y === 1 ? "" : "s"}` : "", m ? `${m} month${m === 1 ? "" : "s"}` : ""].filter(Boolean);
  return parts.join(" ");
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  /** What she plans to add each month. */
  monthly: number;
  /** Optional target date, yyyy-mm-dd. */
  by?: string;
}

export interface GoalStatus {
  percent: number;
  left: number;
  done: boolean;
  /** Months to finish at the monthly amount, or null if it never finishes. */
  months: number | null;
  /** Monthly amount needed to finish by the target date, when one is set and still ahead. */
  neededForDate: number | null;
  onTrack: boolean | null;
}

/** Whole months from today until a yyyy-mm-dd date, at least 1 when the date is later this month. */
export function monthsUntil(iso: string, today: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(target.getTime())) return null;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (target <= start) return 0;
  const months =
    (target.getFullYear() - start.getFullYear()) * 12 +
    (target.getMonth() - start.getMonth()) -
    (target.getDate() < start.getDate() ? 1 : 0);
  return Math.max(1, months);
}

export function goalStatus(goal: Goal, today: Date): GoalStatus {
  const target = Math.max(0, goal.target);
  const saved = Math.max(0, goal.saved);
  const left = round2(Math.max(0, target - saved));
  const done = target > 0 && left === 0;
  const percent = target > 0 ? Math.min(100, Math.floor((saved / target) * 100)) : 0;
  const months = done ? 0 : goal.monthly > 0 ? Math.ceil(round2(left / goal.monthly)) : null;
  let neededForDate: number | null = null;
  let onTrack: boolean | null = null;
  if (goal.by && !done) {
    const until = monthsUntil(goal.by, today);
    if (until !== null && until > 0) {
      neededForDate = Math.ceil((left / until) * 100) / 100;
      onTrack = goal.monthly >= neededForDate;
    } else if (until === 0) {
      onTrack = false;
    }
  }
  return { percent, left, done, months, neededForDate, onTrack };
}

/** Adds money to a goal (or takes it out with a negative amount), never below zero. */
export function addToGoal(goals: Goal[], id: string, amount: number): Goal[] {
  return goals.map((g) => (g.id === id ? { ...g, saved: round2(Math.max(0, g.saved + amount)) } : g));
}

export interface NetWorthSnapshot {
  /** yyyy-mm-dd */
  date: string;
  assets: number;
  debts: number;
  net: number;
}

/** Saves today's totals, replacing any snapshot from the same day, oldest first, keeping the last 60. */
export function addSnapshot(list: NetWorthSnapshot[], snap: NetWorthSnapshot): NetWorthSnapshot[] {
  return [...list.filter((s) => s.date !== snap.date), snap].sort((a, b) => a.date.localeCompare(b.date)).slice(-60);
}

export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

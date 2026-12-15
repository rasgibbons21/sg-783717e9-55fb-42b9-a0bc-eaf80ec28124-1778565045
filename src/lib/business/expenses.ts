export type EntryType = "expense" | "income";

export interface BusinessEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: EntryType;
  category: string;
  description: string;
  amount: number; // always positive
}

export const EXPENSE_CATEGORIES = ["Software and subscriptions", "Supplies and materials", "Equipment", "Marketing and ads", "Fees and commissions", "Education", "Shipping", "Other"];
export const INCOME_CATEGORIES = ["Product sales", "Service fees", "Affiliate commissions", "Other income"];

export interface Totals {
  income: number;
  expenses: number;
  net: number;
  byCategory: { category: string; type: EntryType; total: number }[];
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Totals for the entries whose date starts with the period ("2026", "2026-12" or "" for all). */
export function totalsFor(entries: BusinessEntry[], period: string): Totals {
  const inPeriod = entries.filter((e) => e.date.startsWith(period));
  const map = new Map<string, { category: string; type: EntryType; total: number }>();
  let income = 0;
  let expenses = 0;
  for (const e of inPeriod) {
    if (!(e.amount > 0)) continue;
    if (e.type === "income") income += e.amount;
    else expenses += e.amount;
    const k = `${e.type}|${e.category}`;
    const cur = map.get(k) ?? { category: e.category, type: e.type, total: 0 };
    cur.total += e.amount;
    map.set(k, cur);
  }
  return {
    income: round(income),
    expenses: round(expenses),
    net: round(income - expenses),
    byCategory: [...map.values()].map((c) => ({ ...c, total: round(c.total) })).sort((a, b) => b.total - a.total),
  };
}

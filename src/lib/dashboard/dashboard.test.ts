import { describe, expect, it } from "vitest";
import { EMPTY_ANSWERS, type Answers } from "@/lib/journey/stages";
import {
  dailyChallenge,
  dayKey,
  DAILY_CHALLENGES,
  formatAmount,
  gardenLevel,
  inboxItems,
  ordinal,
  overviewCards,
  recommendedLessons,
  spendingByCategory,
  todaysTask,
} from "./dashboard";

const answers = (help: Answers["help"]): Answers => ({ ...EMPTY_ANSWERS, help });
const today = new Date(2026, 11, 14, 9, 0);
const base = { today, answers: answers(["money"]), hasBudgetPlan: false, loggedSpendingToday: false, deviceBills: [], next: null };

describe("daily challenge", () => {
  it("is the same all day and changes the next day", () => {
    expect(dailyChallenge(new Date(2026, 11, 14, 1)).text).toBe(dailyChallenge(new Date(2026, 11, 14, 23)).text);
    expect(dailyChallenge(new Date(2026, 11, 14)).text).not.toBe(dailyChallenge(new Date(2026, 11, 15)).text);
    expect(DAILY_CHALLENGES).toContain(dailyChallenge(today).text);
    expect(dayKey(today)).toBe("2026-12-14");
  });
});

describe("garden", () => {
  it("has eight levels and never errors on odd input", () => {
    expect(gardenLevel(0)).toMatchObject({ level: 1, name: "Seed planted", toNext: 0 });
    expect(gardenLevel(1)).toMatchObject({ level: 8, name: "Fully blooming flower", toNext: 100 });
    expect(gardenLevel(0.5).level).toBe(4);
    expect(gardenLevel(Number.NaN).level).toBe(1);
  });
});

describe("today's task", () => {
  it("asks for the check-in first", () => {
    expect(todaysTask({ ...base, answers: null }).href).toBe("/journey/start");
  });
  it("puts an overdue bill first", () => {
    const t = todaysTask({ ...base, deviceBills: [{ id: "1", name: "Light", amount: 50, dueDay: 3 }] });
    expect(t.title).toBe("Check on your Light bill");
    expect(todaysTask({ ...base, deviceBills: [{ id: "1", name: "Light bill", amount: 50, dueDay: 3 }] }).title).toBe(
      "Check on your Light bill",
    );
    expect(t.href).toBe("/tools/bills");
  });
  it("suggests the budget planner when she wants help with money and has none", () => {
    expect(todaysTask(base).href).toBe("/budget/setup");
  });
  it("asks her to record spending once she has a budget", () => {
    expect(todaysTask({ ...base, hasBudgetPlan: true }).title).toBe("Record today's spending");
  });
  it("falls back to her next short journey step", () => {
    const t = todaysTask({
      ...base,
      answers: answers(["retirement"]),
      next: { id: "x", label: "Do a thing", minutes: 3, href: "/journey?task=x" },
    });
    expect(t.href).toBe("/journey?task=x");
  });
});

describe("overview", () => {
  it("shows empty states, never invented numbers, for a new member", () => {
    const cards = overviewCards({ budget: null, debts: [], bills: [], assets: [{ amount: "" }], owed: [], today });
    expect(cards).toHaveLength(7);
    expect(cards.every((c) => c.value === null)).toBe(true);
  });
  it("adds up what she entered", () => {
    const cards = overviewCards({
      budget: { monthlyIncomeCents: 300000, monthSpendingCents: 12345, availableCents: 5000, savingsCents: 20000 },
      debts: [{ balance: "1,200" }, { balance: "300" }],
      bills: [{ id: "b", name: "Rent", amount: 900, dueDay: 28 }],
      assets: [{ amount: "5000" }],
      owed: [{ amount: "1500" }],
      today,
    });
    const v = Object.fromEntries(cards.map((c) => [c.key, c.value]));
    expect(v).toEqual({ income: 3000, spending: 123.45, available: 50, savings: 200, debt: 1500, bills: 900, networth: 3500 });
    expect(cards.find((c) => c.key === "bills")!.note).toBe("Next: Rent on the 28th");
  });
  it("formats in her currency", () => {
    expect(formatAmount(1500, "JMD", "en-US")).toContain("1,500");
    expect(formatAmount(10, "XXX-bad", "en-US")).toBe("10");
    expect(ordinal(1)).toBe("1st");
    expect(ordinal(12)).toBe("12th");
    expect(ordinal(23)).toBe("23rd");
  });
});

describe("lessons", () => {
  const source = {
    beginner: [
      { slug: "a", title: "A", subtitle: "", minutes: 3 },
      { slug: "b", title: "B", subtitle: "", minutes: 3 },
      { slug: "c", title: "C", subtitle: "", minutes: 3 },
      { slug: "d", title: "D", subtitle: "", minutes: 3 },
    ],
    hustles: [{ slug: "w", title: "W", blurb: "", minutes: 10 }],
  };
  it("skips finished lessons", () => {
    expect(recommendedLessons(answers(["invest"]), ["a"], source).map((l) => l.title)).toEqual(["B", "C", "D"]);
  });
  it("leads with side hustles when she wants more income", () => {
    expect(recommendedLessons(answers(["hustle"]), [], source)[0].href).toBe("/work-from-home/w");
  });
});

describe("bell", () => {
  it("lists only in-app reminders from her own data", () => {
    const items = inboxItems({
      today,
      hasAnswers: false,
      bills: [{ id: "b", name: "Rent", amount: 900, dueDay: 28 }],
      next: null,
      challengeDone: true,
    });
    expect(items.map((i) => i.id)).toEqual(["next-b", "checkin"]);
    expect(inboxItems({ today, hasAnswers: true, bills: [], next: null, challengeDone: true })).toEqual([]);
  });
});

describe("spendingByCategory", () => {
  it("adds up each category, biggest first, and skips nothing-today markers", () => {
    const out = spendingByCategory([
      { category: "transport", amountCents: 500 },
      { category: "groceries", amountCents: 2000 },
      { category: "transport", amountCents: 700 },
      { category: "none", amountCents: 0 },
      { category: "Pets", amountCents: 300 },
    ]);
    expect(out).toEqual([
      { key: "groceries", label: "Groceries", amountCents: 2000 },
      { key: "transport", label: "Transport", amountCents: 1200 },
      { key: "Pets", label: "Pets", amountCents: 300 },
    ]);
  });

  it("groups the long tail so the total still matches", () => {
    const rows = [6, 5, 4, 3, 2, 1].map((n) => ({ category: `c${n}`, amountCents: n * 100 }));
    const out = spendingByCategory(rows);
    expect(out).toHaveLength(5);
    expect(out[4]).toEqual({ key: "rest", label: "Everything else", amountCents: 300 });
    expect(out.reduce((s, c) => s + c.amountCents, 0)).toBe(2100);
  });
});

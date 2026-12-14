import { describe, expect, it } from "vitest";
import {
  addSnapshot,
  addToGoal,
  billSummary,
  dueThisMonth,
  goalStatus,
  monthlyShare,
  monthsUntil,
  nextDueDate,
  type Bill,
  type Goal,
} from "./moneyTools";

const dec14 = new Date(2026, 11, 14);
const monthly: Bill = { id: "r", name: "Rent", amount: 1000, dueDay: 1 };
const insurance: Bill = { id: "i", name: "Insurance", amount: 600, dueDay: 20, frequency: "yearly", dueMonth: 3 };

describe("yearly bills", () => {
  it("only counts a yearly bill in its own month", () => {
    expect(dueThisMonth(insurance, dec14)).toBe(false);
    expect(dueThisMonth(insurance, new Date(2027, 2, 5))).toBe(true);
    expect(dueThisMonth(monthly, dec14)).toBe(true);
  });

  it("spreads yearly bills over 12 months in the monthly total", () => {
    const s = billSummary([monthly, insurance], dec14);
    expect(s.total).toBe(1050);
    expect(s.setAside).toBe(50);
    expect(s.leftToPay).toBe(1000);
    expect(monthlyShare(insurance)).toBe(50);
  });

  it("finds the next due date for yearly and paid bills", () => {
    expect(nextDueDate(insurance, dec14)).toEqual(new Date(2027, 2, 20));
    expect(nextDueDate({ ...monthly, paidMonth: "2026-12" }, dec14)).toEqual(new Date(2027, 0, 1));
    expect(nextDueDate(monthly, dec14)).toEqual(new Date(2026, 11, 1));
  });

  it("lists unpaid bills due in the next 7 days", () => {
    const s = billSummary(
      [
        { ...monthly, dueDay: 16 },
        { ...monthly, id: "x", dueDay: 25 },
      ],
      dec14,
    );
    expect(s.dueSoon.map((b) => b.dueDay)).toEqual([16]);
  });

  it("treats a yearly bill with no month as monthly, so old data still works", () => {
    expect(dueThisMonth({ ...insurance, dueMonth: undefined }, dec14)).toBe(true);
  });
});

describe("goals", () => {
  const goal: Goal = { id: "g", name: "Trip", target: 1200, saved: 200, monthly: 100 };

  it("works out progress and months left", () => {
    const s = goalStatus(goal, dec14);
    expect(s).toMatchObject({ percent: 16, left: 1000, done: false, months: 10, onTrack: null });
  });

  it("checks a target date", () => {
    const ahead = goalStatus({ ...goal, by: "2027-06-14" }, dec14);
    expect(ahead.neededForDate).toBe(166.67);
    expect(ahead.onTrack).toBe(false);
    expect(goalStatus({ ...goal, by: "2027-12-14" }, dec14).onTrack).toBe(true);
    expect(goalStatus({ ...goal, by: "2026-01-01" }, dec14).onTrack).toBe(false);
  });

  it("handles zero saved, zero monthly and a finished goal", () => {
    expect(goalStatus({ ...goal, saved: 0, monthly: 0 }, dec14)).toMatchObject({ percent: 0, months: null });
    expect(goalStatus({ ...goal, saved: 1500 }, dec14)).toMatchObject({ percent: 100, left: 0, done: true, months: 0 });
    expect(goalStatus({ ...goal, target: 0 }, dec14).done).toBe(false);
  });

  it("adds and removes money without going below zero", () => {
    expect(addToGoal([goal], "g", 50.555)[0].saved).toBe(250.56);
    expect(addToGoal([goal], "g", -500)[0].saved).toBe(0);
  });

  it("reads months until a date", () => {
    expect(monthsUntil("2027-01-14", dec14)).toBe(1);
    expect(monthsUntil("2026-12-20", dec14)).toBe(1);
    expect(monthsUntil("2026-12-01", dec14)).toBe(0);
    expect(monthsUntil("nope", dec14)).toBeNull();
  });
});

describe("net worth history", () => {
  it("keeps one snapshot a day, oldest first", () => {
    let list = addSnapshot([], { date: "2026-12-14", assets: 10, debts: 5, net: 5 });
    list = addSnapshot(list, { date: "2026-11-14", assets: 8, debts: 5, net: 3 });
    list = addSnapshot(list, { date: "2026-12-14", assets: 12, debts: 5, net: 7 });
    expect(list.map((s) => [s.date, s.net])).toEqual([
      ["2026-11-14", 3],
      ["2026-12-14", 7],
    ]);
  });
});

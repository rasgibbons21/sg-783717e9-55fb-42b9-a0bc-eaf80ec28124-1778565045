import { describe, expect, it } from "vitest";
import { totalsFor, type BusinessEntry } from "./expenses";

const e = (date: string, type: "income" | "expense", category: string, amount: number): BusinessEntry => ({ id: date + amount, date, type, category, description: "", amount });

describe("totalsFor", () => {
  const entries = [e("2026-12-01", "income", "Product sales", 30), e("2026-12-02", "expense", "Software and subscriptions", 12.5), e("2026-11-20", "expense", "Equipment", 100), e("2026-12-03", "income", "Product sales", 15.25)];
  it("totals one month", () => {
    const t = totalsFor(entries, "2026-12");
    expect(t.income).toBe(45.25);
    expect(t.expenses).toBe(12.5);
    expect(t.net).toBe(32.75);
    expect(t.byCategory[0]).toEqual({ category: "Product sales", type: "income", total: 45.25 });
  });
  it("totals everything with an empty period", () => {
    expect(totalsFor(entries, "").expenses).toBe(112.5);
  });
  it("ignores zero or bad amounts", () => {
    expect(totalsFor([e("2026-12-01", "income", "x", 0), e("2026-12-01", "income", "x", Number.NaN)], "").income).toBe(0);
  });
});

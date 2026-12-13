import { describe, expect, it } from "vitest";
import { billSummary, describeMonths, dueDateThisMonth, monthlyForGoal, monthsToGoal, netWorth, planDebtPayoff, planEmergencyFund } from "./moneyTools";

describe("planDebtPayoff", () => {
  it("pays a zero-rate debt in balance / payment months", () => {
    const r = planDebtPayoff([{ name: "Card", balance: 1000, apr: 0, minPayment: 100 }], 0, "avalanche");
    expect(r.ok && r.months).toBe(10);
    expect(r.ok && r.totalInterest).toBe(0);
  });

  it("clears the high-rate debt first with avalanche and the small one first with snowball", () => {
    const debts = [
      { name: "Small", balance: 300, apr: 5, minPayment: 25 },
      { name: "Costly", balance: 2000, apr: 25, minPayment: 50 },
    ];
    const ava = planDebtPayoff(debts, 200, "avalanche");
    const snow = planDebtPayoff(debts, 200, "snowball");
    if (!ava.ok || !snow.ok) throw new Error("expected plans");
    expect(ava.order[0].name).toBe("Costly");
    expect(snow.order[0].name).toBe("Small");
    expect(ava.totalInterest).toBeLessThanOrEqual(snow.totalInterest);
  });

  it("refuses payments that never clear the debt", () => {
    const r = planDebtPayoff([{ name: "Loan", balance: 10000, apr: 30, minPayment: 100 }], 0, "avalanche");
    expect(r.ok).toBe(false);
  });

  it("asks for a debt", () => {
    expect(planDebtPayoff([], 50, "snowball").ok).toBe(false);
  });
});

describe("goals", () => {
  it("counts months with no growth", () => {
    expect(monthsToGoal(1200, 0, 100)).toBe(12);
    expect(monthsToGoal(1000, 1000, 0)).toBe(0);
    expect(monthsToGoal(1000, 0, 0)).toBeNull();
  });

  it("works out the monthly amount", () => {
    expect(monthlyForGoal(1200, 0, 12)).toBe(100);
    expect(monthlyForGoal(1200, 1500, 12)).toBe(0);
    expect(monthlyForGoal(1200, 0, 12, 5)!).toBeLessThan(100);
  });
});

describe("planEmergencyFund", () => {
  it("sets a target from essentials and months", () => {
    expect(planEmergencyFund(1000, 3, 600, 200)).toEqual({ target: 3000, gap: 2400, percent: 20, months: 12 });
    expect(planEmergencyFund(1000, 3, 600, 0)?.months).toBeNull();
    expect(planEmergencyFund(0, 3, 0, 0)).toBeNull();
  });
});

describe("netWorth", () => {
  it("subtracts debts from assets and skips bad amounts", () => {
    expect(netWorth([{ id: "a", name: "Cash", amount: 500 }, { id: "b", name: "x", amount: NaN }], [{ id: "c", name: "Card", amount: 200 }])).toEqual({ assets: 500, debts: 200, net: 300 });
  });
});

describe("bills", () => {
  const today = new Date(2026, 1, 15); // 15 Feb 2026
  it("moves a 31st due date to the end of a short month", () => {
    expect(dueDateThisMonth({ id: "1", name: "Rent", amount: 1, dueDay: 31 }, today).getDate()).toBe(28);
  });

  it("splits overdue, next and paid bills", () => {
    const s = billSummary(
      [
        { id: "1", name: "Phone", amount: 40, dueDay: 3 },
        { id: "2", name: "Rent", amount: 900, dueDay: 28 },
        { id: "3", name: "Water", amount: 30, dueDay: 20 },
        { id: "4", name: "Power", amount: 80, dueDay: 1, paidMonth: "2026-02" },
      ],
      today,
    );
    expect(s.overdue.map((b) => b.name)).toEqual(["Phone"]);
    expect(s.next?.name).toBe("Water");
    expect(s.total).toBe(1050);
    expect(s.leftToPay).toBe(970);
  });
});

describe("describeMonths", () => {
  it("reads naturally", () => {
    expect(describeMonths(15)).toBe("1 year 3 months");
    expect(describeMonths(1)).toBe("1 month");
    expect(describeMonths(24)).toBe("2 years");
  });
});

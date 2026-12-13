import { describe, expect, it } from "vitest";
import { normalizeSymbol, planTrade } from "./tradePlanner";

describe("planTrade", () => {
  it("sizes a long trade from 1% risk", () => {
    const r = planTrade({ account: 500, riskPercent: 1, entry: 50, stop: 49, target: 53 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.plan).toMatchObject({ direction: "long", shares: 5, maxRisk: 5, actualRisk: 5, positionValue: 250, positionPercent: 50, reward: 15, rewardRatio: 3 });
  });

  it("works out a short trade", () => {
    const r = planTrade({ account: 10000, riskPercent: 2, entry: 100, stop: 104, target: 92 });
    expect(r.ok && r.plan).toMatchObject({ direction: "short", shares: 50, actualRisk: 200, reward: 400, rewardRatio: 2 });
  });

  it("rounds shares down so risk never goes over the limit", () => {
    const r = planTrade({ account: 1000, riskPercent: 1, entry: 20, stop: 17 });
    expect(r.ok && r.plan.shares).toBe(3);
    expect(r.ok && r.plan.actualRisk).toBeLessThanOrEqual(10);
  });

  it("refuses bad inputs with a plain reason", () => {
    expect(planTrade({ account: 0, riskPercent: 1, entry: 10, stop: 9 }).ok).toBe(false);
    expect(planTrade({ account: 500, riskPercent: 1, entry: 10, stop: 10 }).ok).toBe(false);
    expect(planTrade({ account: 500, riskPercent: 1, entry: 10, stop: 9, target: 8 }).ok).toBe(false);
    expect(planTrade({ account: 500, riskPercent: 1, entry: 100, stop: 50 }).ok).toBe(false);
  });
});

describe("normalizeSymbol", () => {
  it("accepts plain and exchange tickers", () => {
    expect(normalizeSymbol("aapl")).toBe("AAPL");
    expect(normalizeSymbol("NASDAQ:NVDA")).toBe("NASDAQ:NVDA");
    expect(normalizeSymbol(["oanda:xauusd"])).toBe("OANDA:XAUUSD");
  });

  it("rejects anything else", () => {
    expect(normalizeSymbol("<script>")).toBeNull();
    expect(normalizeSymbol("")).toBeNull();
    expect(normalizeSymbol(undefined)).toBeNull();
    expect(normalizeSymbol("A B")).toBeNull();
  });
});

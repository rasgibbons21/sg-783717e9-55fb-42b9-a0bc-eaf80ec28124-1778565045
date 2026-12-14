import { describe, expect, it } from "vitest";
import { compoundGrowth, diversifyHit, feeDrag, riskPerTrade, savingVsInvesting } from "./explore";

describe("lesson explore maths", () => {
  it("compound growth at 0% is just what she put in", () => {
    const g = compoundGrowth(100, 10, 0);
    expect(g.contributed).toBe(12000);
    expect(g.value).toBeCloseTo(12000);
    expect(g.growth).toBeCloseTo(0);
    expect(g.byYear).toHaveLength(10);
  });
  it("compound growth adds growth on top of contributions", () => {
    const g = compoundGrowth(100, 10, 6);
    expect(g.value).toBeGreaterThan(16000);
    expect(g.value).toBeLessThan(17000);
  });
  it("spreading across ten holdings shrinks one fall to a tenth", () => {
    expect(diversifyHit(1, 50).portfolioDrop).toBe(50);
    expect(diversifyHit(10, 50).portfolioDrop).toBe(5);
  });
  it("a higher fee leaves less behind", () => {
    const low = feeDrag(10000, 30, 6, 0.1);
    const high = feeDrag(10000, 30, 6, 1);
    expect(high.withFee).toBeLessThan(low.withFee);
    expect(high.lostToFees).toBeGreaterThan(low.lostToFees);
    expect(feeDrag(10000, 30, 6, 0).lostToFees).toBeCloseTo(0);
  });
  it("position size comes from risk and stop distance", () => {
    const r = riskPerTrade(1000, 1, 20, 19.5);
    expect(r.atRisk).toBe(10);
    expect(r.shares).toBe(20);
    expect(riskPerTrade(1000, 1, 20, 20).shares).toBe(0);
  });
  it("investing at a higher assumed rate ends higher than saving", () => {
    const r = savingVsInvesting(100, 20, 2, 6);
    expect(r.invested.value).toBeGreaterThan(r.saved.value);
  });
});

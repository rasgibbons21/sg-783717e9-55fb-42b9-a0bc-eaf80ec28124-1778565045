import { describe, expect, it } from "vitest";
import { buildLegs, strikeProblem, summarize } from "./optionsPayoff";

const base = { spot: 100, strikeA: 100, premiumA: 5, strikeB: 110, premiumB: 2, qty: 1 };

describe("options payoff", () => {
  it("long call: loss capped at premium, unlimited upside, breakeven strike plus premium", () => {
    const s = summarize(buildLegs("long-call", base), 100)!;
    expect(s.maxLoss).toBe(-500);
    expect(s.maxProfit).toBeNull();
    expect(s.breakevens).toEqual([105]);
    expect(s.netPremium).toBe(500);
  });

  it("long put: max profit when the stock goes to zero", () => {
    const s = summarize(buildLegs("long-put", base), 100)!;
    expect(s.maxProfit).toBe(9500);
    expect(s.maxLoss).toBe(-500);
    expect(s.breakevens).toEqual([95]);
  });

  it("bull call spread: capped both ways", () => {
    const s = summarize(buildLegs("bull-call-spread", base), 100)!;
    expect(s.maxLoss).toBe(-300);
    expect(s.maxProfit).toBe(700);
    expect(s.breakevens).toEqual([103]);
  });

  it("bull put spread: credit received, loss is width less credit", () => {
    const s = summarize(buildLegs("bull-put-spread", { ...base, strikeA: 100, premiumA: 4, strikeB: 95, premiumB: 1.5 }), 100)!;
    expect(s.netPremium).toBe(-250);
    expect(s.maxProfit).toBe(250);
    expect(s.maxLoss).toBe(-250);
    expect(s.breakevens).toEqual([97.5]);
  });

  it("covered call: upside capped, downside to zero", () => {
    const s = summarize(buildLegs("covered-call", { ...base, strikeA: 110, premiumA: 3 }), 100)!;
    expect(s.maxProfit).toBe(1300);
    expect(s.maxLoss).toBe(-9700);
    expect(s.breakevens).toEqual([97]);
  });

  it("protective put: loss limited to drop plus premium", () => {
    const s = summarize(buildLegs("protective-put", { ...base, strikeA: 95, premiumA: 2 }), 100)!;
    expect(s.maxLoss).toBe(-700);
    expect(s.maxProfit).toBeNull();
    expect(s.breakevens).toEqual([102]);
  });

  it("bear call spread: short upside capped", () => {
    const s = summarize(buildLegs("bear-call-spread", { ...base, strikeA: 105, premiumA: 3, strikeB: 110, premiumB: 1 }), 100)!;
    expect(s.maxProfit).toBe(200);
    expect(s.maxLoss).toBe(-300);
  });

  it("returns null without usable input and flags reversed strikes", () => {
    expect(summarize(buildLegs("long-call", { ...base, strikeA: 0 }), 100)).toBeNull();
    expect(strikeProblem("bull-call-spread", { ...base, strikeA: 110, strikeB: 100 })).toMatch(/lower/);
    expect(strikeProblem("bear-put-spread", { ...base, strikeA: 100, strikeB: 110 })).toMatch(/higher/);
    expect(strikeProblem("bull-call-spread", base)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { CALCS, CALC_BY_ID, growthPath, loanPayment, payoffOne } from "./calcs";
import { CALC_INFO, CALC_INFO_BY_ID } from "./catalog";
import { addMonthsIso, initialInputs, readInputs, readNumber, runCalc, type CalcOutput, type RawInputs } from "./engine";
import { addSaved, MAX_SAVED, readSaved, removeSaved, type SavedResult } from "./saved";
import { cleanCurrency, currencySymbol, formatAmount } from "./currency";

const F = { money: (n: number) => `$${n.toFixed(2)}`, today: new Date(2026, 11, 14) };
const run = (id: string, raw: Partial<RawInputs>) => runCalc(CALC_BY_ID[id], { ...initialInputs(CALC_BY_ID[id]), ...raw } as RawInputs, F);
const errs = (out: { ok: boolean }) => ("errors" in out ? (out.errors as Record<string, string>) : {});
const ok = (out: CalcOutput) => {
  if ("errors" in out) throw new Error(`Expected a result, got errors: ${JSON.stringify(out.errors)}`);
  return out;
};
const stat = (out: CalcOutput, label: string) => ok(out).stats.find((s) => s.label === label)?.value;

describe("calculator library", () => {
  it("has the 15 money calculators plus 6 business calculators, each with its catalog entry", () => {
    expect(CALCS).toHaveLength(21);
    expect(CALC_INFO.map((c) => c.id).sort()).toEqual(CALCS.map((c) => c.id).sort());
    for (const info of CALC_INFO) {
      expect(info.assumptions.length).toBeGreaterThan(0);
      expect(info.askPansy).toMatch(/\?$/);
    }
  });

  it("marks every growth projection as hypothetical", () => {
    expect(["compound-growth", "investment-growth", "retirement"].every((id) => CALC_INFO_BY_ID[id].projection)).toBe(true);
  });

  it("gives the same answer every time", () => {
    const a = run("retirement", { age: "30", saved: "1000", monthly: "100" });
    const b = run("retirement", { age: "30", saved: "1000", monthly: "100" });
    expect(a).toEqual(b);
  });

  it("starts every calculator from inputs it can read or asks for what's missing", () => {
    for (const def of CALCS) {
      const out = runCalc(def, initialInputs(def), F);
      expect(Object.values(errs(out)).every((e) => e.length > 0)).toBe(true);
    }
  });
});

describe("reading inputs", () => {
  it("reads amounts the way people type them", () => {
    expect(readNumber("1,250.50")).toBe(1250.5);
    expect(readNumber("$30")).toBe(30);
    expect(readNumber(" 45 ")).toBe(45);
    expect(readNumber("5%")).toBe(5);
    expect(readNumber("abc")).toBeNull();
    expect(readNumber("1.2.3")).toBeNull();
    expect(readNumber("")).toBeNull();
  });

  it("rejects invalid inputs with a message on the right field", () => {
    const def = CALC_BY_ID["loan-repayment"];
    const bad = readInputs(def, { principal: "-5", apr: "abc", years: "2.5" });
    expect(bad.ok).toBe(false);
    expect(Object.keys(errs(bad)).sort()).toEqual(["apr", "principal", "years"]);
    const huge = readInputs(def, { principal: "2000000000", apr: "5", years: "3" });
    expect(huge.ok).toBe(false);
    const rate = readInputs(def, { principal: "100", apr: "75", years: "3" });
    expect(rate.ok).toBe(false);
  });

  it("asks for required fields and lets optional ones stay blank", () => {
    const out = run("budget", { income: "", essentials: "100", flexible: "0" });
    expect(out.ok).toBe(false);
    expect(errs(out).income).toBe("Fill this in.");
    expect(run("budget", { income: "1000", essentials: "100", flexible: "0", lowIncome: "" }).ok).toBe(true);
  });

  it("rejects a choice that isn't offered", () => {
    expect(run("compound-growth", { compounding: "daily" }).ok).toBe(false);
  });

  it("checks each debt row", () => {
    const out = run("debt-snowball", { debts: [{ name: "Card", balance: "500", apr: "20", minPayment: "0" }] });
    expect(out.ok).toBe(false);
    expect(errs(out).debts).toMatch(/Card: enter a minimum payment/);
    const empty = run("debt-snowball", { debts: [{ name: "", balance: "", apr: "", minPayment: "" }] });
    expect(empty.ok).toBe(false);
  });

  it("ignores fields hidden by a choice", () => {
    const def = {
      id: "t",
      fields: [
        {
          key: "m",
          label: "m",
          kind: "choice" as const,
          options: [
            { value: "a", label: "a" },
            { value: "b", label: "b" },
          ],
        },
        { key: "x", label: "x", kind: "money" as const, showWhen: { key: "m", values: ["b"] } },
      ],
      compute: () => ({ ok: true as const, headline: "", stats: [] }),
    };
    expect(readInputs(def, { m: "a", x: "" }).ok).toBe(true);
    expect(readInputs(def, { m: "b", x: "" }).ok).toBe(false);
  });
});

describe("budget", () => {
  it("plans on the lowest month when income is irregular", () => {
    const out = ok(
      run("budget", { income: "3000", lowIncome: "2000", essentials: "1500", flexible: "300", debtPay: "100", saving: "100" }),
    );
    expect(stat(out, "Planning on")).toBe(2000);
    expect(stat(out, "Left over")).toBe(0);
    expect(out.notes?.[0]).toMatch(/lowest month/);
  });

  it("shows negative cash flow plainly", () => {
    const out = ok(run("budget", { income: "1000", essentials: "900", flexible: "300" }));
    expect(out.tone).toBe("bad");
    expect(out.headline).toBe("You're spending $200.00 more than comes in.");
    expect(stat(out, "Short by")).toBe(200);
  });

  it("copes with no income at all", () => {
    const out = ok(run("budget", { income: "0", essentials: "100", flexible: "0" }));
    expect(out.tone).toBe("bad");
    expect(out.notes?.some((x) => x.includes("no income"))).toBe(true);
  });
});

describe("savings and emergency fund", () => {
  it("handles zero interest and a zero starting balance", () => {
    const out = ok(run("savings-goal", { goal: "1200", saved: "0", monthly: "100", rate: "0" }));
    expect(out.headline).toMatch(/1 year/);
    expect(stat(out, "Reached by")).toBe(addMonthsIso(F.today, 12));
  });

  it("works out the monthly amount for a chosen date", () => {
    const out = ok(run("savings-goal", { goal: "1000", saved: "0", monthly: "50", months: "3" }));
    expect(stat(out, "Monthly for your date")).toBe(333.34);
  });

  it("says when a goal can't be reached with nothing going in", () => {
    const out = ok(run("savings-goal", { goal: "1000", saved: "0", monthly: "0" }));
    expect(out.tone).toBe("bad");
  });

  it("knows when a goal is already met", () => {
    expect(ok(run("savings-goal", { goal: "100", saved: "150", monthly: "0" })).headline).toMatch(/already/);
    expect(ok(run("goal-timeline", { goal: "100", saved: "150", monthly: "0" })).headline).toMatch(/already/);
  });

  it("fills the emergency fund from a zero balance", () => {
    const out = ok(run("emergency-fund", { essentials: "1000", cover: "3", saved: "0", monthly: "500" }));
    expect(stat(out, "Your target")).toBe(3000);
    expect(stat(out, "Done")).toBe(0);
    expect(out.headline).toBe("0% there. Full in 6 months.");
  });

  it("refuses an emergency fund with no costs", () => {
    expect(run("emergency-fund", { essentials: "0" }).ok).toBe(false);
  });
});

describe("debt", () => {
  it("clears a zero-interest debt in balance divided by payment months", () => {
    const out = ok(run("debt-repayment", { balance: "1000", apr: "0", payment: "100" }));
    expect(out.headline).toBe("Paid off in 10 months.");
    expect(stat(out, "Total interest")).toBe(0);
  });

  it("treats a zero balance as debt-free", () => {
    expect(ok(run("debt-repayment", { balance: "0", apr: "20", payment: "0" })).headline).toMatch(/debt-free/);
  });

  it("warns when a payment doesn't cover the interest", () => {
    const out = run("debt-repayment", { balance: "10000", apr: "24", payment: "200" });
    expect(out.ok).toBe(false);
    expect(errs(out).payment).toMatch(/\$200\.00 of interest/);
  });

  it("orders snowball by balance and avalanche by rate, and compares the interest", () => {
    const debts = [
      { name: "Store card", balance: "1500", apr: "10", minPayment: "25" },
      { name: "Credit card", balance: "2000", apr: "25", minPayment: "60" },
    ];
    const snow = ok(run("debt-snowball", { debts, extra: "300" }));
    const aval = ok(run("debt-avalanche", { debts, extra: "300" }));
    expect(snow.chart?.labels[0]).toBe("Store card");
    expect(aval.chart?.labels[0]).toBe("Credit card");
    expect(Number(stat(aval, "Total interest"))).toBeLessThanOrEqual(Number(stat(snow, "Total interest")));
    expect(aval.notes?.some((x) => x.includes("saves"))).toBe(true);
  });

  it("skips debts with a zero balance in the plans", () => {
    const out = ok(
      run("debt-avalanche", {
        debts: [
          { name: "Paid", balance: "0", apr: "10", minPayment: "10" },
          { name: "Open", balance: "100", apr: "0", minPayment: "50" },
        ],
        extra: "0",
      }),
    );
    expect(out.chart?.labels).toEqual(["Open"]);
    expect(stat(out, "Total interest")).toBe(0);
  });

  it("splits a zero-interest loan evenly", () => {
    expect(loanPayment(1200, 0, 12)).toBe(100);
    const out = ok(run("loan-repayment", { principal: "1200", apr: "0", years: "1" }));
    expect(stat(out, "Total interest")).toBe(0);
    expect(stat(out, "Total repaid")).toBe(1200);
  });

  it("matches the standard loan payment formula to the cent", () => {
    expect(loanPayment(10000, 6, 36)).toBe(304.22);
  });

  it("returns no payoff when the payment can't beat the interest", () => {
    expect(payoffOne(1000, 120, 5)).toBeNull();
  });
});

describe("growth and projections", () => {
  it("adds nothing at zero growth", () => {
    const g = growthPath(1000, 100, 0, 5);
    expect(g.final).toBe(7000);
    expect(g.growth).toBe(0);
  });

  it("compounds monthly and yearly as expected", () => {
    expect(growthPath(1000, 0, 12, 1, "yearly").final).toBe(1120);
    expect(growthPath(1000, 0, 12, 1, "monthly").final).toBe(1126.83);
  });

  it("shows retirement in today's money", () => {
    const out = ok(run("retirement", { age: "40", retireAge: "41", saved: "1000", monthly: "0", rate: "0", inflation: "10" }));
    expect(stat(out, "In today's money")).toBe(909.09);
  });

  it("needs a retirement age above today's age", () => {
    expect(run("retirement", { age: "65", retireAge: "60" }).ok).toBe(false);
  });

  it("keeps the simulator's paths in order", () => {
    expect(run("investment-growth", { low: "8", mid: "5", high: "2" }).ok).toBe(false);
    const out = ok(run("investment-growth", { start: "1000" }));
    expect(out.chart?.series).toHaveLength(3);
  });

  it("works out inflation both ways", () => {
    const out = ok(run("inflation", { amount: "100", rate: "10", years: "2" }));
    expect(stat(out, "Future cost")).toBe(121);
    expect(stat(out, "Today's money buys then")).toBe(82.64);
  });
});

describe("side hustle, net worth and percentages", () => {
  it("shows a loss when costs beat sales, with no tax on a loss", () => {
    const out = ok(run("side-hustle", { revenue: "100", fees: "10", costs: "200", tax: "25" }));
    expect(stat(out, "Profit")).toBe(-110);
    expect(stat(out, "Tax set aside")).toBe(0);
    expect(out.tone).toBe("bad");
  });

  it("works out profit per hour", () => {
    const out = ok(run("side-hustle", { revenue: "1000", fees: "0", costs: "200", tax: "20", hours: "40" }));
    expect(stat(out, "Profit")).toBe(640);
    expect(stat(out, "Per hour")).toBe(16);
  });

  it("allows a negative net worth", () => {
    const out = ok(run("net-worth", { cash: "500", cards: "2000" }));
    expect(stat(out, "Net worth")).toBe(-1500);
    expect(out.tone).toBe("bad");
  });

  it("does the three percentage sums and refuses dividing by zero", () => {
    expect(ok(run("percentage", { mode: "of", x: "15", y: "80" })).headline).toBe("15% of 80 is 12.");
    expect(ok(run("percentage", { mode: "is", x: "1", y: "3" })).headline).toBe("1 is 33.33% of 3.");
    expect(ok(run("percentage", { mode: "change", x: "80", y: "60" })).headline).toBe("From 80 to 60 is a fall of 25%.");
    expect(run("percentage", { mode: "is", x: "5", y: "0" }).ok).toBe(false);
    expect(run("percentage", { mode: "change", x: "0", y: "5" }).ok).toBe(false);
  });

  it("rounds to the cent", () => {
    expect(ok(run("percentage", { mode: "of", x: "33.333", y: "10" })).stats[0].value).toBe(3.33);
    expect(stat(ok(run("side-hustle", { revenue: "10.01", fees: "3", costs: "0", tax: "0" })), "Fees")).toBe(0.3);
  });

  it("dates each goal milestone", () => {
    const out = ok(run("goal-timeline", { goal: "400", saved: "0", monthly: "100" }));
    expect(out.stats.map((s) => s.value)).toEqual([1, 2, 3, 4].map((m) => addMonthsIso(F.today, m)));
  });
});

describe("saved results and currency", () => {
  const item = (id: string): SavedResult => ({
    id,
    calcId: "budget",
    at: "2026-12-14T00:00:00Z",
    currency: "JMD",
    headline: "h",
    inputs: {},
  });

  it("keeps the newest first, without duplicates, and caps the list", () => {
    let list: SavedResult[] = [];
    for (let i = 0; i < MAX_SAVED + 5; i++) list = addSaved(list, item(`r${i}`));
    expect(list).toHaveLength(MAX_SAVED);
    expect(list[0].id).toBe(`r${MAX_SAVED + 4}`);
    expect(addSaved(list, item("r40")).filter((s) => s.id === "r40")).toHaveLength(1);
    expect(removeSaved([item("a"), item("b")], "a").map((s) => s.id)).toEqual(["b"]);
  });

  it("drops stored entries that don't look right", () => {
    expect(readSaved("nope")).toEqual([]);
    expect(readSaved([item("a"), { id: 1 }, null])).toHaveLength(1);
  });

  it("formats amounts in the chosen currency", () => {
    expect(cleanCurrency("gbp")).toBe("GBP");
    expect(cleanCurrency("x1")).toBe("USD");
    expect(formatAmount(-20, "GBP")).toBe("-£20");
    expect(formatAmount(1234.5, "USD")).toBe("$1,234.50");
    expect(currencySymbol("NGN")).toBe("₦");
  });
});

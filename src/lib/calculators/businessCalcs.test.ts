import { describe, expect, it } from "vitest";
import { CALC_BY_ID } from "./calcs";
import { initialInputs, runCalc, type CalcOutput, type RawInputs } from "./engine";

const F = { money: (n: number) => `$${n.toFixed(2)}`, today: new Date(2026, 11, 15) };
const run = (id: string, raw: Partial<RawInputs>) => runCalc(CALC_BY_ID[id], { ...initialInputs(CALC_BY_ID[id]), ...raw } as RawInputs, F);
const ok = (out: CalcOutput) => {
  if ("errors" in out) throw new Error(JSON.stringify(out.errors));
  return out;
};
const stat = (out: CalcOutput, label: string) => ok(out).stats.find((s) => s.label === label)?.value;

describe("business calculators", () => {
  it("adds up startup costs with a cushion", () => {
    const out = run("startup-cost", { equipment: "200", setup: "50", supplies: "50", monthly: "20", months: "3", buffer: "10" });
    expect(stat(out, "Total to plan for")).toBe(396);
  });

  it("works out product revenue and break-even", () => {
    const out = run("product-revenue", { price: "10", sales: "20", fees: "10", perSale: "0.5", monthly: "30" });
    expect(stat(out, "Sales total")).toBe(200);
    expect(stat(out, "Fees")).toBe(30);
    expect(stat(out, "Profit")).toBe(140);
    expect(stat(out, "Sales to cover monthly costs")).toBe(4);
    expect("errors" in run("product-revenue", { price: "10", sales: "2.5" })).toBe(true);
  });

  it("suggests a price that covers costs, time, margin and fees", () => {
    const out = run("pricing", { cost: "0", hours: "10", rate: "20", sales: "50", fees: "10", margin: "25" });
    expect(stat(out, "Suggested price")).toBe(5.56);
    expect("errors" in run("pricing", { hours: "10", rate: "20", sales: "0" })).toBe(true);
  });

  it("finds print on demand profit per item", () => {
    const out = run("pod-profit", { price: "25", base: "12", shipping: "0", fees: "10", perSale: "0.2" });
    expect(stat(out, "Profit per item")).toBe(10.3);
    expect(ok(run("pod-profit", { price: "10", base: "12" })).tone).toBe("bad");
  });

  it("works out a freelance hourly rate", () => {
    const out = run("freelance-rate", { income: "1000", costs: "0", tax: "20", hours: "15", billable: "60" });
    expect(stat(out, "Billable hours a month")).toBe(39);
    expect(stat(out, "Hourly rate")).toBe(32.05);
  });

  it("labels the affiliate example as hypothetical", () => {
    const out = ok(run("affiliate-sim", { visitors: "10000", ctr: "2", conversion: "3", price: "50", commission: "5" }));
    expect(out.stats.find((s) => s.label === "Commission")?.value).toBe(15);
    expect(out.headline).toMatch(/example/);
    expect(out.notes?.[0]).toMatch(/hypothetical/);
  });
});

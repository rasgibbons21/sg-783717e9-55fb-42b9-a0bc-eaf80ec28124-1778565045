import { describe, expect, it } from "vitest";
import { brokers } from "@/config/brokers";
import { categoriesOf, factsOf, inCategory, officialUrl } from "./directory";

const byId = (id: string) => brokers.find((b) => b.id === id)!;

describe("broker directory", () => {
  it("files brokers only by their recorded facts", () => {
    expect(categoriesOf(byId("webull"))).toEqual(["beginner", "active", "options"]);
    expect(categoriesOf(byId("tradingview"))).toEqual([]);
    expect(inCategory(brokers, "futures").map((b) => b.id)).toEqual(["icmarkets"]);
  });

  it("says a fact isn't checked rather than guessing", () => {
    const fees = factsOf(byId("webull")).find((f) => f.label === "Fees")!;
    expect(fees.value).toMatch(/Not checked yet/);
    const ic = factsOf(byId("icmarkets")).find((f) => f.label === "Minimum deposit")!;
    expect(ic.value).toBe("$200");
  });

  it("links to each broker's own domain", () => {
    expect(officialUrl(byId("xm"))).toBe("https://www.xm.com");
  });
});

import { describe, expect, it } from "vitest";
import { HEADER_ITEMS, MOBILE_TAB_ITEMS, TAB_ITEMS, isActiveTab } from "./navigation";
import { RETIRED_ROUTES } from "./retiredRoutes.mjs";

const retiredRoots = RETIRED_ROUTES.map((r) => r.source.replace("/:path*", ""));

describe("navigation", () => {
  it("has the sections from the spec plus Pansy", () => {
    expect(TAB_ITEMS.map((t) => t.label)).toEqual(["Home", "Markets", "Scanner", "Tools", "Pansy", "Academy", "Journal", "Profile"]);
  });

  it("keeps five tabs on the phone, Pansy in the middle and Scanner under Markets", () => {
    expect(MOBILE_TAB_ITEMS.map((t) => t.href)).toEqual(["/home", "/markets", "/ask-pansy", "/journal", "/profile"]);
    const markets = TAB_ITEMS.find((t) => t.href === "/markets")!;
    expect(isActiveTab("/scanner", markets, true)).toBe(true);
    expect(isActiveTab("/scanner", markets)).toBe(false);
  });

  it("keeps Brokers in the header", () => {
    expect(HEADER_ITEMS.map((t) => t.href)).toEqual(["/brokers"]);
  });

  it("never links to a retired route", () => {
    for (const item of [...TAB_ITEMS, ...HEADER_ITEMS]) {
      expect(retiredRoots).not.toContain(item.href);
    }
  });
});

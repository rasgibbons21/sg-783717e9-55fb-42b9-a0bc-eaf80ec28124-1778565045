import { describe, expect, it } from "vitest";
import { BLOOM_ICONS } from "./icons";
import { HEADER_ITEMS, MOBILE_TAB_ITEMS, TAB_ITEMS, isActiveTab } from "./navigation";
import { RETIRED_ROUTES } from "./retiredRoutes.mjs";

const retiredRoots = RETIRED_ROUTES.map((r) => r.source.replace("/:path*", ""));

describe("navigation", () => {
  it("shows every section on wide screens", () => {
    expect(TAB_ITEMS.map((t) => t.label)).toEqual(["Home", "My Journey", "Markets", "Tools", "Pansy", "Learn", "Journal", "Profile"]);
  });

  it("has the spec's five phone tabs with Pansy in the middle", () => {
    expect(MOBILE_TAB_ITEMS.map((t) => t.label)).toEqual(["Home", "My Journey", "Pansy", "Learn", "Profile"]);
    expect(MOBILE_TAB_ITEMS.map((t) => t.href)).toEqual(["/home", "/journey", "/ask-pansy", "/lessons", "/profile"]);
    expect(MOBILE_TAB_ITEMS[2].label).toBe("Pansy");
  });

  it("gives every phone tab one of Ras's icons", () => {
    for (const item of MOBILE_TAB_ITEMS) expect(BLOOM_ICONS).toContain(item.bloomIcon);
  });

  it("lights up Home on the phone for pages that open from the Home blocks", () => {
    const home = TAB_ITEMS[0];
    expect(isActiveTab("/markets", home, true)).toBe(true);
    expect(isActiveTab("/tools/bills", home, true)).toBe(true);
    expect(isActiveTab("/markets", home)).toBe(false);
    const learn = TAB_ITEMS.find((t) => t.label === "Learn")!;
    expect(isActiveTab("/work-from-home/freelance-writing", learn, true)).toBe(true);
    const journey = TAB_ITEMS.find((t) => t.label === "My Journey")!;
    expect(isActiveTab("/journey/start", journey, true)).toBe(true);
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

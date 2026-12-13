import { describe, expect, it } from "vitest";
import { HEADER_ITEMS, TAB_ITEMS } from "./navigation";
import { RETIRED_ROUTES } from "./retiredRoutes.mjs";

const retiredRoots = RETIRED_ROUTES.map((r) => r.source.replace("/:path*", ""));

describe("navigation", () => {
  it("has Home, Academy, Tools, Journal and Profile tabs", () => {
    expect(TAB_ITEMS.map((t) => t.label)).toEqual(["Home", "Academy", "Tools", "Journal", "Profile"]);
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

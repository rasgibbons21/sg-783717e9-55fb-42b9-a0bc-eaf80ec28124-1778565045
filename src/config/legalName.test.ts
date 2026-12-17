import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

// The legal and policy pages must name the app by its full name, not the old "Bloom".
const LEGAL_PAGES = ["terms", "privacy", "disclaimer", "refund-policy", "delete-account"];

describe("legal pages name", () => {
  for (const page of LEGAL_PAGES) {
    it(`${page} says She Blooms Wealth, not Bloom`, () => {
      const source = fs.readFileSync(path.join("src/pages", `${page}.tsx`), "utf8").replace(/^import .*$/gm, "");
      expect(source).toContain("She Blooms Wealth");
      expect(source.match(/\bBloom\b/g) ?? []).toEqual([]);
    });
  }

  it("legal pages keep the company name", () => {
    for (const page of ["terms", "privacy", "disclaimer"]) {
      const source = fs.readFileSync(path.join("src/pages", `${page}.tsx`), "utf8");
      expect(source).toContain("Cinder Vault Enterprise LLC");
    }
  });
});

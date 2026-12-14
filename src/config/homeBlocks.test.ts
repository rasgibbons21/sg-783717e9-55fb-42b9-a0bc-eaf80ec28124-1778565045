import fs from "fs";
import { describe, expect, it } from "vitest";
import { BLOOM_ICONS } from "./icons";
import { HOME_SECTIONS } from "./homeBlocks";

const pageExists = (href: string) => {
  const path = href.split(/[#?]/)[0].replace(/\/$/, "") || "/index";
  return [`src/pages${path}.tsx`, `src/pages${path}/index.tsx`].some((f) => fs.existsSync(f));
};

describe("home blocks", () => {
  it("has the two sections from the design, six blocks each, plus Trading", () => {
    expect(HOME_SECTIONS.map((s) => s.title)).toEqual(["My money", "More tools", "Trading"]);
    for (const s of HOME_SECTIONS) expect(s.blocks).toHaveLength(6);
  });

  it("opens a real page from every block", () => {
    for (const block of HOME_SECTIONS.flatMap((s) => s.blocks)) {
      expect(pageExists(block.href), block.href).toBe(true);
    }
  });

  it("uses Ras's icons on the twelve money blocks", () => {
    for (const block of HOME_SECTIONS.slice(0, 2).flatMap((s) => s.blocks)) expect(BLOOM_ICONS).toContain(block.bloomIcon);
  });
});

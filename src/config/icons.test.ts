import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { BLOOM_ICONS } from "@/config/icons";

describe("icon set", () => {
  it("has an SVG and a PNG for every icon, matching the manifest", () => {
    const manifest = JSON.parse(fs.readFileSync("public/icons/icons.json", "utf8")) as Record<string, { svg: string; png: string }>;
    expect(Object.keys(manifest).sort()).toEqual([...BLOOM_ICONS].sort());
    for (const name of BLOOM_ICONS) {
      expect(fs.existsSync(`public/icons/${manifest[name].svg}`), name).toBe(true);
      expect(fs.existsSync(`public/icons/${manifest[name].png}`), name).toBe(true);
    }
  });
});

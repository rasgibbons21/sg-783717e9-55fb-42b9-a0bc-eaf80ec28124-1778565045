import { existsSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { PANSY_POSES } from "./pansyPoses";

describe("Pansy poses", () => {
  it("has the twelve poses from the pose sheets", () => {
    expect(Object.keys(PANSY_POSES).sort()).toEqual([
      "calculator",
      "celebrating",
      "certificate",
      "chart",
      "encouraging",
      "explaining",
      "garden",
      "laptop",
      "presenting",
      "savings",
      "thinking",
      "welcome",
    ]);
  });
  it("points every pose at a file that exists", () => {
    for (const p of Object.values(PANSY_POSES)) expect(existsSync(join(process.cwd(), "public", p.src))).toBe(true);
  });
});

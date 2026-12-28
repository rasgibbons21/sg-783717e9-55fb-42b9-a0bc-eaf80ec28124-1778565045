import { existsSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { PANSY_POSES, PANSY_WAVE_INTRO } from "./pansyPoses";
import { blinkRhythm } from "@/lib/pansyRhythm";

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
  it("points every pose, and both of its blink frames, at files that exist", () => {
    for (const p of Object.values(PANSY_POSES))
      for (const src of [p.src, p.blinkHalf, p.blink]) expect(existsSync(join(process.cwd(), "public", src))).toBe(true);
    expect(existsSync(join(process.cwd(), "public", PANSY_WAVE_INTRO))).toBe(true);
  });
  it("gives each Pansy her own steady blink rhythm", () => {
    const a = blinkRhythm(":r1:");
    expect(blinkRhythm(":r1:")).toEqual(a);
    expect(a.period).toBeGreaterThanOrEqual(3.8);
    expect(a.period).toBeLessThanOrEqual(7.2);
    expect(a.delay).toBeLessThanOrEqual(0);
    expect(blinkRhythm(":r2:").period).not.toBe(a.period);
  });
});

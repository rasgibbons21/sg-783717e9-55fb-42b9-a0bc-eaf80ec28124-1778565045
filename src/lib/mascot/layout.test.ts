import { describe, expect, it } from "vitest";
import { PANSY_FIGURES, PANSY_PAD, type PansyFigureName } from "@/config/pansyPoses";
import { BOX_RATIO, placeFace, placeFigure } from "@/lib/mascot/layout";

describe("placing Pansy", () => {
  for (const name of Object.keys(PANSY_FIGURES) as PansyFigureName[]) {
    const f = PANSY_FIGURES[name];
    it(`keeps the ${name} figure inside its box, feet on the bottom edge`, () => {
      const p = placeFigure(name, 100);
      expect(p.x + PANSY_PAD.side * p.scale).toBeGreaterThanOrEqual(-0.01);
      expect(p.x + (f.width - PANSY_PAD.side) * p.scale).toBeLessThanOrEqual(100.01);
      expect(p.y + PANSY_PAD.side * p.scale).toBeGreaterThanOrEqual(-0.01);
      expect(p.y + (f.height - PANSY_PAD.bottom) * p.scale).toBeCloseTo(100 * BOX_RATIO);
    });
    it(`centres her face in a round portrait (${name})`, () => {
      const p = placeFace(name, 60);
      expect(p.x + f.face[0] * p.scale).toBeCloseTo(30);
      expect(p.y + f.face[1] * p.scale).toBeCloseTo(30);
    });
  }
});

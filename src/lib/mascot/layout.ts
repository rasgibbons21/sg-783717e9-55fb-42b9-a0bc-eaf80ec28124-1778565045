import { PANSY_FIGURES, PANSY_PAD, type PansyFigureName } from "@/config/pansyPoses";

/** Height of Pansy's box for a given width, so every pose takes the same room on a page. */
export const BOX_RATIO = 1.25;

export interface Placement {
  /** Screen pixels per picture pixel. */
  scale: number;
  /** Where the picture's top left corner sits inside the box. */
  x: number;
  y: number;
}

/** Whole figure, standing on the bottom edge of a box. */
export function placeFigure(figure: PansyFigureName, boxW: number, boxH = boxW * BOX_RATIO): Placement {
  const f = PANSY_FIGURES[figure];
  const w = f.width - 2 * PANSY_PAD.side;
  const h = f.height - PANSY_PAD.side - PANSY_PAD.bottom;
  const scale = Math.min(boxW / w, boxH / h);
  return { scale, x: (boxW - f.width * scale) / 2, y: boxH - (f.height - PANSY_PAD.bottom) * scale };
}

/** Her face, filling a round portrait. */
export function placeFace(figure: PansyFigureName, size: number): Placement {
  const [cx, cy, r] = PANSY_FIGURES[figure].face;
  const scale = size / (2 * r);
  return { scale, x: size / 2 - cx * scale, y: size / 2 - cy * scale };
}

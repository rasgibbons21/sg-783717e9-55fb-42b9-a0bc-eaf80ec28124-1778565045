/**
 * Pansy, the flower-girl mascot. Four pictures (Ras's own art, cut out to transparent WebP) cover every moment in the
 * apps. The numbers are in picture pixels: `pad` is the empty border kept for movement, `eyes` are
 * [opening x, y, rx, ry, iris x, y, rx, ry], and `face` is the circle used for her round portrait.
 */
const HEADER = "/pansy/pansy-";
export const PANSY_FIGURES = {
  wave: {
    src: `${HEADER}wave.webp`, width: 640, height: 867, tilt: 0.2, arms: true,
    eyes: [[270.2, 260, 26.7, 29.2, 275.2, 262.5, 21, 24.8], [376.9, 288, 29.9, 28.6, 375, 288, 22.9, 26.1]],
    head: [331.2, 217.4, 209.8, 190.7], neck: [315.3, 379.5], face: [326, 246, 190],
  },
  front: {
    src: `${HEADER}front.webp`, width: 503, height: 868, tilt: 0, arms: false,
    eyes: [[187.9, 278.1, 27.7, 27.7, 193.1, 279.3, 21.9, 25.1], [302.5, 282.6, 30.3, 27, 300.6, 282.6, 23.2, 26.4]],
    head: [247.2, 210.5, 212.4, 183.4], neck: [243.9, 385.5], face: [246, 240, 190],
  },
  pot: {
    src: `${HEADER}pot.webp`, width: 481, height: 868, tilt: 0.12, arms: false,
    eyes: [[128.6, 259.2, 20.6, 26.4, 131.8, 260.5, 16.1, 23.8], [221.2, 280.4, 28.3, 27.7, 220, 281.7, 21.2, 25.1]],
    head: [198.7, 209.7, 176.9, 183.3], neck: [169.8, 365.3], face: [196, 232, 180],
  },
  hug: {
    src: `${HEADER}hug.webp`, width: 785, height: 873, tilt: 0.24, arms: false,
    eyes: [[466.7, 264.4, 26.7, 29.6, 471, 267.3, 20.2, 25.3], [568.6, 305.6, 29.6, 27.5, 566.4, 304.9, 22.4, 26]],
    head: [539.7, 224, 195.1, 191.5], neck: [499.9, 377.1], face: [530, 246, 195],
  },
} as const;

export type PansyFigureName = keyof typeof PANSY_FIGURES;
/** Empty border around the figure in every picture: sides and top, then bottom. */
export const PANSY_PAD = { side: 38, bottom: 9 };

const pose = <F extends PansyFigureName>(figure: F, alt: string) => ({ figure, alt, src: PANSY_FIGURES[figure].src, width: PANSY_FIGURES[figure].width, height: PANSY_FIGURES[figure].height });

export const PANSY_POSES = {
  welcome: pose("wave", "Pansy, a cheerful pansy-flower girl, waving hello"),
  presenting: pose("wave", "Pansy with both arms out, showing you around"),
  thinking: pose("front", "Pansy listening"),
  explaining: pose("front", "Pansy smiling as she explains"),
  encouraging: pose("hug", "Pansy hugging a big pansy flower"),
  celebrating: pose("wave", "Pansy celebrating with both arms up"),
  savings: pose("pot", "Pansy holding a flower she is growing in a pot"),
  calculator: pose("front", "Pansy ready to help with the numbers"),
  laptop: pose("pot", "Pansy holding a potted pansy"),
  chart: pose("pot", "Pansy holding a flower that is growing"),
  garden: pose("hug", "Pansy in the garden, hugging a big pansy flower"),
  certificate: pose("wave", "Pansy cheering for you"),
} as const;

export type PansyPoseName = keyof typeof PANSY_POSES;

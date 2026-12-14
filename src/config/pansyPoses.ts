/** Ras's illustrated Pansy poses, cut from his pose sheets into transparent images under public/pansy. */
export const PANSY_POSES = {
  welcome: { src: "/pansy/pansy-welcome.png", width: 385, height: 465, alt: "Pansy waving hello" },
  presenting: { src: "/pansy/pansy-presenting.png", width: 453, height: 464, alt: "Pansy holding a book and presenting" },
  thinking: { src: "/pansy/pansy-thinking.png", width: 343, height: 456, alt: "Pansy thinking, chin on hand" },
  explaining: { src: "/pansy/pansy-explaining.png", width: 386, height: 474, alt: "Pansy pointing as she explains" },
  encouraging: { src: "/pansy/pansy-encouraging.png", width: 364, height: 477, alt: "Pansy with a hand on her heart, encouraging you" },
  celebrating: { src: "/pansy/pansy-celebrating.png", width: 389, height: 463, alt: "Pansy celebrating" },
  savings: { src: "/pansy/pansy-savings.png", width: 351, height: 520, alt: "Pansy holding a savings jar" },
  calculator: { src: "/pansy/pansy-calculator.png", width: 348, height: 520, alt: "Pansy working out a budget on a calculator" },
  laptop: { src: "/pansy/pansy-laptop.png", width: 455, height: 520, alt: "Pansy learning on her laptop" },
  chart: { src: "/pansy/pansy-chart.png", width: 435, height: 520, alt: "Pansy pointing to a growth chart" },
  garden: { src: "/pansy/pansy-garden.png", width: 409, height: 520, alt: "Pansy watering her pansy flower" },
  certificate: { src: "/pansy/pansy-certificate.png", width: 400, height: 520, alt: "Pansy holding her certificate" },
} as const;

export type PansyPoseName = keyof typeof PANSY_POSES;

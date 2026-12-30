import type { BloomAppId } from "@/lib/apps";

const MARKS = {
  main: { src: "/brand/she-blooms-wealth-mark.svg", name: "She Blooms Wealth" },
  money: { src: "/brand/bloom-money-mark.svg", name: "Bloom Money" },
  income: { src: "/brand/bloom-income-mark.svg", name: "Bloom Income" },
  invest: { src: "/brand/bloom-invest-mark.svg", name: "Bloom Invest" },
};

/** A Bloom logo mark: the pansy for She Blooms Wealth, with a coin for Bloom Money, on rising stems for Bloom Income, with a rising line for Bloom Invest. */
export function BloomMark({ size = 32, app = "main", decorative = false }: { size?: number; app?: "main" | BloomAppId; decorative?: boolean }) {
  const mark = MARKS[app];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={mark.src} alt={decorative ? "" : mark.name} width={size} height={size} className="shrink-0" style={{ width: size, height: size }} />;
}

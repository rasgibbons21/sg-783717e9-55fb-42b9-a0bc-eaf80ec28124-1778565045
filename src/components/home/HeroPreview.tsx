import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Eye, MessageCircleHeart, RotateCcw } from "lucide-react";
import { ChartStage } from "@/components/charts/ChartStage";
import { bullishFVG } from "@/lib/charts/patterns";
import { gradeFind } from "@/lib/lessons/grading";
import { T } from "@/i18n";

const ASK = `/ask-pansy?q=${encodeURIComponent("What is a fair value gap, in simple words?")}`;

/** A taste of the first trading lesson: find the three candles of a fair value gap. Example chart, not live prices. */
export function HeroPreview() {
  const [seed, setSeed] = useState(7);
  const built = useMemo(() => bullishFVG(seed), [seed]);
  const [selected, setSelected] = useState<number[]>([]);
  const [teach, setTeach] = useState(false);
  const [shown, setShown] = useState(false);
  const found = shown || gradeFind(selected, built.answer.fvg.indexes);

  const tryAgain = () => {
    setSeed((s) => s + 1);
    setSelected([]);
    setShown(false);
  };

  const btn =
    "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-card px-3 text-sm font-semibold text-foreground shadow-[var(--bloom-shadow)] disabled:opacity-50";

  return (
    <div className="mx-auto max-w-xl text-left">
      <p className="text-center font-serif text-2xl text-foreground"><T>Tap the three candles that form the gap.</T></p>
      <p className="mt-1 text-center text-xs text-muted-foreground"><T>Example chart for learning, not live prices.</T></p>
      <div className="mt-4">
        <ChartStage
          timeframes={[{ label: "5m", candles: built.candles }]}
          mode={found ? "view" : "tapCandles"}
          selected={shown ? built.answer.fvg.indexes : selected}
          onSelect={setSelected}
          overlays={found ? { zones: [{ ...built.answer.fvg.zone, label: "Fair value gap" }] } : undefined}
          height={240}
        />
      </div>
      <p className="mt-3 min-h-[3rem] text-center text-base text-muted-foreground" aria-live="polite">
        <T>{found
          ? shown
            ? "Here it is. The first and third wicks don't touch, and the shaded space between them is the gap."
            : "That's a fair value gap. Well spotted!"
          : selected.length >= 3
            ? "Not quite. Look for three candles where the first and third wicks don't overlap."
            : "Look for a fast move that leaves a space between two wicks."}</T>
      </p>
      {teach && (
        <div className="mt-2 rounded-2xl bg-[var(--tile-lavender)] p-4 text-sm leading-relaxed text-foreground">
          <strong><T>What it is:</T></strong> <T>when price moves fast, it can skip over a range of prices. Look at three candles side by side. If the first candle&apos;s wick and the third candle&apos;s wick don&apos;t overlap, the space between them is a fair value gap. Traders watch whether price comes back to fill it.</T>
        </div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" className={btn} onClick={() => setTeach((t) => !t)} aria-expanded={teach}>
          <BookOpen className="h-4 w-4" /> <T>Teach Me First</T>
        </button>
        <button type="button" className={btn} onClick={() => setShown(true)} disabled={found}>
          <Eye className="h-4 w-4" /> <T>Show Me an Example</T>
        </button>
        <Link href={ASK} className={btn}>
          <MessageCircleHeart className="h-4 w-4" /> <T>Ask Pansy</T>
        </Link>
        <button type="button" className={btn} onClick={tryAgain}>
          <RotateCcw className="h-4 w-4" /> <T>Try Again</T>
        </button>
      </div>
    </div>
  );
}

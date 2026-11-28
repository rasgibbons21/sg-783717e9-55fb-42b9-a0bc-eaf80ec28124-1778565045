import { BloomMark } from "@/components/brand/BloomMark";
import { summaryLine } from "@/lib/lessons/screens";

/** The end of each lesson's drill: a kind score, never a fail. */
export function TestSummary({ score, total }: { score: number; total: number }) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center text-center" role="status">
      <BloomMark size={44} />
      <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Drill complete</p>
      <h2 className="mt-1 text-4xl text-foreground">
        {score}<span className="mx-2 text-2xl text-muted-foreground">/</span>{total}
      </h2>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">first-try answers</p>
      <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">{summaryLine(score, total)}</p>
    </div>
  );
}

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Leaf, Sprout, Flower2 } from "lucide-react";
import { Celebration, EngagementPage, SectionTitle, card, shortDate } from "@/components/engagement/EngagementBits";
import { CurrencyPicker } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { POINTS } from "@/lib/engagement/engine";
import { GROWTH_LABEL, monthlyReport, type Growth } from "@/lib/engagement/reviews";
import { useEngagement } from "@/lib/engagement/useEngagement";
import { isoDay } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

const GROWTH_STYLE: Record<Growth, { icon: typeof Leaf; tile: string }> = {
  starting: { icon: Sprout, tile: "bg-[var(--tile-butter)]" },
  growing: { icon: Leaf, tile: "bg-[var(--tile-mint)]" },
  blooming: { icon: Flower2, tile: "bg-[var(--tile-pink)]" },
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}

export default function MonthlyReportPage() {
  const { facts, ready, setMonthlyReviews } = useEngagement();
  const { money } = useCurrency();
  const [now] = useState(() => new Date());
  const [cheer, setCheer] = useState(false);
  const r = monthlyReport(facts, now);

  const finish = () => {
    setMonthlyReviews((prev) => [...prev.filter((x) => x.key !== r.key), { key: r.key, on: isoDay(now) }].slice(-60));
    setCheer(true);
  };

  const change = r.netWorthChange;

  return (
    <EngagementPage
      title="Monthly report"
      intro={`${r.label}. A kind look at how your money habits are growing. This is not a score and nothing here is shared.`}
      seo="A supportive monthly report on your budget, savings, organisation, learning and goals."
      tint="pink"
      pose="certificate"
    >
      <div className="flex justify-end">
        <CurrencyPicker />
      </div>
      {cheer && r.reviewed && <Celebration>Monthly review done. A new flower is in your garden and you earned {POINTS.monthlyReview} Bloom Points.</Celebration>}

      <section aria-labelledby="card" className="space-y-2">
        <SectionTitle>
          <span id="card">Your report card</span>
        </SectionTitle>
        <ul className="space-y-2">
          {r.card.map((line) => {
            const s = GROWTH_STYLE[line.growth];
            const Icon = s.icon;
            return (
              <li key={line.key} className={cn(card, "flex items-start gap-3 p-4")}>
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", s.tile)}>
                  <Icon className="h-5 w-5 text-[var(--bloom-sage)]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="font-semibold text-foreground">{line.title}</span>
                    <span className="text-xs font-semibold text-muted-foreground">{GROWTH_LABEL[line.growth]}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{line.detail}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="month" className={card}>
        <SectionTitle>
          <span id="month">This month in numbers</span>
        </SectionTitle>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="Days you checked in" value={String(r.checkinDays)} />
          <Stat label="Challenges finished" value={String(r.challengesFinished)} />
          <Stat label="Put aside in challenges" value={r.putAside > 0 ? money(r.putAside) : "None noted"} />
          <Stat label="Goals on track" value={r.goalsTotal ? `${r.goalsOnTrack} of ${r.goalsTotal}` : "No goals yet"} />
          <Stat label="Listed bills each month" value={r.billsEachMonth > 0 ? money(r.billsEachMonth) : "None listed"} />
          <Stat label="Net worth change" value={change === null ? "Save it twice to see" : `${change >= 0 ? "+" : "-"}${money(Math.abs(change))}`} />
        </div>
        {r.badgesEarned.length > 0 && <p className="mt-3 text-sm text-foreground">Badges this month: {r.badgesEarned.join(", ")}.</p>}
      </section>

      {r.suggestions.length > 0 && (
        <section aria-labelledby="next" className="space-y-2">
          <SectionTitle>
            <span id="next">Ideas for next month</span>
          </SectionTitle>
          <ul className="space-y-2">
            {r.suggestions.map((s) => (
              <li key={s.href + s.text}>
                <Link href={s.href} className={cn(card, "flex items-center gap-3 p-4")}>
                  <span className="min-w-0 flex-1 text-sm font-semibold text-foreground">{s.text}</span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="finish" className={cn(card, "bg-[var(--tile-mint)]")}>
        <SectionTitle>
          <span id="finish">Wrap up your month</span>
        </SectionTitle>
        {r.reviewed ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--bloom-sage)]">
            <Check className="h-4 w-4" aria-hidden="true" /> Reviewed on {shortDate(r.reviewed.on)}. A new flower is in your garden.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            <button type="button" disabled={!ready} onClick={finish} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              <Check className="h-4 w-4" aria-hidden="true" /> Finish my monthly review
            </button>
            <p className="text-xs text-muted-foreground">Finishing adds a flower to your garden and {POINTS.monthlyReview} Bloom Points, once a month.</p>
          </div>
        )}
      </section>

      <p className="text-xs text-muted-foreground">This report is only for you. It is not a credit score and says nothing about creditworthiness.</p>
    </EngagementPage>
  );
}

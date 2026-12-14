import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { Celebration, EngagementPage, Meter, SectionTitle, card, shortDate } from "@/components/engagement/EngagementBits";
import { CurrencyPicker } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { POINTS } from "@/lib/engagement/engine";
import { weeklySummary } from "@/lib/engagement/reviews";
import { useEngagement } from "@/lib/engagement/useEngagement";
import { toggleChallenge, weeklyChallenge } from "@/lib/journey/logic";
import { isoDay } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}

export default function WeeklyReviewPage() {
  const { facts, ready, updateJourney, setWeeklyReviews } = useEngagement();
  const { money } = useCurrency();
  const [now] = useState(() => new Date());
  const [note, setNote] = useState("");
  const [cheer, setCheer] = useState(false);
  const w = weeklySummary(facts, now);
  const challenge = weeklyChallenge(now);

  const finish = () => {
    const clean = note.trim().slice(0, 500);
    setWeeklyReviews((prev) => [...prev.filter((r) => r.key !== w.key), { key: w.key, on: isoDay(now), ...(clean ? { note: clean } : {}) }].slice(-120));
    setCheer(true);
    setNote("");
  };

  return (
    <EngagementPage
      title="Weekly review"
      intro={`Your week from ${shortDate(w.from)} to ${shortDate(w.to)}. A short look back helps next week go a little easier.`}
      seo="A gentle weekly look at your spending check-ins, challenges, bills and goals."
      tint="lavender"
      pose="thinking"
    >
      <div className="flex justify-end">
        <CurrencyPicker />
      </div>
      {cheer && w.reviewed && <Celebration>Weekly review done. That&apos;s {POINTS.weeklyReview} Bloom Points. See you next week.</Celebration>}

      <section aria-labelledby="week" className={card}>
        <SectionTitle>
          <span id="week">This week so far</span>
        </SectionTitle>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="Days you checked in" value={`${w.checkinDays} of 7`} />
          <Stat label="No-spend days" value={String(w.noSpendDays)} />
          <Stat label="Spending you noted" value={w.spent === null ? "Not noted" : money(w.spent)} />
          <Stat label="Put aside in challenges" value={w.putAside > 0 ? money(w.putAside) : w.challengeTicks > 0 ? `${w.challengeTicks} ticks` : "None yet"} />
        </div>
        {w.checkinDays === 0 && (
          <Link href="/today" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
            Check in for today <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </section>

      <section aria-labelledby="bills" className={card}>
        <SectionTitle href="/tools/bills" link="Bills">
          <span id="bills">Bills coming up</span>
        </SectionTitle>
        {w.billsDueSoon.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No listed bills are due in the next week.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {w.billsDueSoon.map((b) => (
              <li key={`${b.name}-${b.dueDay}`} className="flex items-center justify-between py-2 text-sm">
                <span className="text-foreground">{b.name}</span>
                <span className="text-muted-foreground">
                  {money(b.amount)}, due on the {b.dueDay}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="goals" className={card}>
        <SectionTitle href="/tools/goals" link="Goals">
          <span id="goals">Your goals</span>
        </SectionTitle>
        {w.goals.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No goals yet. Naming one thing you&apos;re saving for gives your money a job.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {w.goals.map((g) => (
              <li key={g.name}>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-foreground">{g.name}</span>
                  <span className="text-muted-foreground">{g.percent}%{g.onTrack === false ? ", a little behind" : g.onTrack ? ", on track" : ""}</span>
                </div>
                <div className="mt-1">
                  <Meter value={g.percent} label={`${g.name} progress`} tone="amber" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="wk-challenge" className={cn(card, "bg-[var(--tile-peach)]")}>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">This week&apos;s challenge</p>
        <h2 id="wk-challenge" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
          {challenge.text}
        </h2>
        <button
          type="button"
          disabled={!ready}
          aria-pressed={w.weeklyChallengeDone}
          onClick={() => updateJourney((s) => toggleChallenge(s, challenge.key))}
          className={cn("mt-3 inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold", w.weeklyChallengeDone ? "bg-[var(--bloom-sage)] text-white" : "bg-card text-foreground")}
        >
          <Check className="h-4 w-4" aria-hidden="true" /> {w.weeklyChallengeDone ? "Done this week" : "Mark as done"}
        </button>
      </section>

      <section aria-labelledby="finish" className={cn(card, "bg-[var(--tile-mint)]")}>
        <SectionTitle>
          <span id="finish">Wrap up your week</span>
        </SectionTitle>
        {w.reviewed ? (
          <div className="mt-2 space-y-2">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--bloom-sage)]">
              <Check className="h-4 w-4" aria-hidden="true" /> Reviewed on {shortDate(w.reviewed.on)}
            </p>
            {w.reviewed.note && <p className="rounded-2xl bg-card p-3 text-sm text-foreground">{w.reviewed.note}</p>}
            <button
              type="button"
              onClick={() => {
                setNote(w.reviewed?.note ?? "");
                setCheer(false);
                setWeeklyReviews((prev) => prev.filter((r) => r.key !== w.key));
              }}
              className="inline-flex items-center gap-1 text-sm text-muted-foreground underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Edit my note
            </button>
          </div>
        ) : (
          <div className="mt-2 space-y-3">
            <label className="block text-sm text-foreground">
              One thing that went well, or one thing to try next week <span className="text-muted-foreground">(optional)</span>
              <textarea value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-border bg-background p-3" />
            </label>
            <button type="button" disabled={!ready} onClick={finish} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              <Check className="h-4 w-4" aria-hidden="true" /> Finish my weekly review
            </button>
            <p className="text-xs text-muted-foreground">Your note stays on this device. Finishing earns {POINTS.weeklyReview} Bloom Points once a week.</p>
          </div>
        )}
      </section>
    </EngagementPage>
  );
}

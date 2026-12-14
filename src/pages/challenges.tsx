import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Celebration, EngagementPage, Meter, SectionTitle, card, shortDate } from "@/components/engagement/EngagementBits";
import { CurrencyPicker } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import {
  CHALLENGE_ORDER,
  CHALLENGE_TEMPLATES,
  MAX_ACTIVE,
  isFinished,
  setAside,
  startChallenge,
  tick,
  tickedThisPeriod,
  untick,
  type ChallengeKind,
  type Every,
  type FinChallenge,
} from "@/lib/engagement/challenges";
import { POINTS } from "@/lib/engagement/engine";
import { useEngagement } from "@/lib/engagement/useEngagement";
import { isoDay } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

const newId = () => Math.random().toString(36).slice(2, 10);

function ChallengeCard({
  c,
  today,
  money,
  symbol,
  onChange,
  onDelete,
}: {
  c: FinChallenge;
  today: string;
  money: (n: number) => string;
  symbol: string;
  onChange: (next: FinChallenge) => void;
  onDelete: () => void;
}) {
  const t = CHALLENGE_TEMPLATES[c.kind];
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const done = isFinished(c);
  const ticked = tickedThisPeriod(c, today);
  const total = setAside(c);
  const unit = c.every === "week" ? "week" : "day";

  const doTick = () => {
    const raw = amount.trim();
    const v = raw === "" ? null : Number(raw.replace(/,/g, ""));
    if (v !== null && (!Number.isFinite(v) || v < 0 || v > 1e9)) {
      setError("Enter an amount of 0 or more, or leave it empty.");
      return;
    }
    setError("");
    onChange(tick(c, today, v));
    setAmount("");
  };

  return (
    <li className={cn(card, done && "bg-[var(--tile-mint)]")}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-snug text-foreground">{c.title}</h3>
          <p className="text-sm text-muted-foreground">
            {c.ticks.length} of {c.length} {unit}s{total > 0 ? ` · ${money(total)} put aside` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary"
          aria-label={`Remove ${c.title}`}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3">
        <Meter value={(c.ticks.length / c.length) * 100} label={`${c.title} progress`} />
      </div>
      <ol className="mt-3 flex flex-wrap gap-1.5" aria-label={`${c.title}, one dot per ${unit}`}>
        {Array.from({ length: Math.min(c.length, 60) }, (_, i) => (
          <li
            key={i}
            className={cn("h-3.5 w-3.5 rounded-full", i < c.ticks.length ? "bg-[var(--bloom-sage)]" : "bg-secondary")}
            title={c.ticks[i] ? shortDate(c.ticks[i].day) : undefined}
          />
        ))}
        {c.length > 60 && <li className="text-xs text-muted-foreground">+{c.length - 60} more</li>}
      </ol>

      {done ? (
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--bloom-sage)]">
          <Check className="h-4 w-4" aria-hidden="true" /> Finished {c.finished ? shortDate(c.finished) : ""}. A new flower is in your garden.
        </p>
      ) : ticked ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--bloom-sage)]">
            <Check className="h-4 w-4" aria-hidden="true" /> Done for this {unit}
          </p>
          <button type="button" onClick={() => onChange(untick(c, today))} className="inline-flex items-center gap-1 text-sm text-muted-foreground underline">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Undo
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {t.saves && (
            <label className="block text-sm text-foreground">
              Amount put aside <span className="text-muted-foreground">(optional)</span>
              <span className="mt-1 flex h-11 items-center rounded-xl border border-border bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
                <span className="mr-1 text-muted-foreground" aria-hidden="true">
                  {symbol}
                </span>
                <input
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-full w-full bg-transparent outline-none"
                  aria-invalid={!!error}
                />
              </span>
            </label>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button type="button" onClick={doTick} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
            <Check className="h-4 w-4" aria-hidden="true" /> {t.tick}
          </button>
        </div>
      )}
    </li>
  );
}

export default function ChallengesPage() {
  const { facts, setChallenges, ready } = useEngagement();
  const { money, symbol } = useCurrency();
  const [today] = useState(() => isoDay(new Date()));
  const [custom, setCustom] = useState({ title: "", length: "10", every: "day" as Every });
  const [error, setError] = useState("");
  const [cheer, setCheer] = useState<string | null>(null);

  const all = facts.challenges;
  const active = all.filter((c) => !isFinished(c));
  const finished = all.filter(isFinished);

  const start = (kind: ChallengeKind) => {
    if (active.length >= MAX_ACTIVE) {
      setError(`You have ${MAX_ACTIVE} challenges going. Finish or remove one to start another.`);
      return;
    }
    const made = startChallenge(kind === "custom" ? { kind, title: custom.title, length: Number(custom.length), every: custom.every } : { kind }, today, newId());
    if ("error" in made) {
      setError(made.error);
      return;
    }
    setError("");
    setCheer(null);
    setChallenges((prev) => [made, ...prev]);
    if (kind === "custom") setCustom({ title: "", length: "10", every: "day" });
  };

  const change = (next: FinChallenge) => {
    setChallenges((prev) => prev.map((c) => (c.id === next.id ? next : c)));
    const before = all.find((c) => c.id === next.id);
    if (before && !isFinished(before) && isFinished(next)) setCheer(`You finished ${next.title}! That's ${POINTS.challenge} Bloom Points and a new flower in your garden.`);
  };

  const remove = (id: string) => setChallenges((prev) => prev.filter((c) => c.id !== id));

  return (
    <EngagementPage
      title="Money challenges"
      intro="Small, friendly challenges. Miss a day? Just tick it off when you're ready. Nothing is lost."
      seo="Seven-day and thirty-day savings challenges, a no-spend weekend, small change, emergency fund and your own challenge."
      tint="pink"
      pose="savings"
    >
      <CurrencyPicker />
      {cheer && <Celebration>{cheer}</Celebration>}

      <section aria-labelledby="going" className="space-y-3">
        <SectionTitle>
          <span id="going">Your challenges</span>
        </SectionTitle>
        {!ready ? null : active.length === 0 ? (
          <p className={cn(card, "text-sm text-muted-foreground")}>Pick a challenge below to get started. Any amount counts, and you can leave amounts out.</p>
        ) : (
          <ul className="space-y-3">
            {active.map((c) => (
              <ChallengeCard key={c.id} c={c} today={today} money={money} symbol={symbol} onChange={change} onDelete={() => remove(c.id)} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="pick" className="space-y-3">
        <SectionTitle>
          <span id="pick">Start a challenge</span>
        </SectionTitle>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <ul className="grid gap-3 sm:grid-cols-2">
          {CHALLENGE_ORDER.filter((k) => k !== "custom").map((k) => {
            const t = CHALLENGE_TEMPLATES[k];
            return (
              <li key={k} className="flex flex-col rounded-3xl bg-[var(--tile-butter)] p-4">
                <p className="font-semibold text-foreground">{t.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.blurb}</p>
                <button
                  type="button"
                  onClick={() => start(k)}
                  className="mt-3 inline-flex h-10 w-fit items-center gap-1.5 rounded-full bg-card px-4 text-sm font-semibold text-foreground"
                  aria-label={`Start ${t.title}`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> Start
                </button>
              </li>
            );
          })}
        </ul>

        <div className={card}>
          <p className="font-semibold text-foreground">Make your own</p>
          <p className="mt-1 text-sm text-muted-foreground">{CHALLENGE_TEMPLATES.custom.blurb}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="text-sm text-foreground sm:col-span-3">
              Name
              <input
                value={custom.title}
                maxLength={60}
                onChange={(e) => setCustom({ ...custom, title: e.target.value })}
                placeholder="Coffee at home"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3"
              />
            </label>
            <label className="text-sm text-foreground">
              How many
              <input
                inputMode="numeric"
                value={custom.length}
                onChange={(e) => setCustom({ ...custom, length: e.target.value })}
                className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3"
              />
            </label>
            <fieldset className="text-sm text-foreground sm:col-span-2">
              <legend>Tick off once a</legend>
              <div className="mt-1 flex gap-2">
                {(["day", "week"] as Every[]).map((e) => (
                  <button
                    key={e}
                    type="button"
                    aria-pressed={custom.every === e}
                    onClick={() => setCustom({ ...custom, every: e })}
                    className={cn("h-11 flex-1 rounded-full border text-sm font-semibold", custom.every === e ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <button type="button" onClick={() => start("custom")} className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
            <Plus className="h-4 w-4" aria-hidden="true" /> Start my challenge
          </button>
        </div>

        <Link href="/budget#challenges" className={cn(card, "flex items-center gap-3 bg-[var(--tile-sky)]")}>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">52-week savings plan</p>
            <p className="text-sm text-muted-foreground">Plan amounts week by week in your budget, including the 52-week challenge.</p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        </Link>
      </section>

      {finished.length > 0 && (
        <section aria-labelledby="done" className="space-y-3">
          <SectionTitle>
            <span id="done">Finished</span>
          </SectionTitle>
          <ul className="space-y-3">
            {finished.map((c) => (
              <ChallengeCard key={c.id} c={c} today={today} money={money} symbol={symbol} onChange={change} onDelete={() => remove(c.id)} />
            ))}
          </ul>
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        Your challenges stay on this device. Amounts are only a note for you; nothing is moved or paid. Finishing a challenge earns {POINTS.challenge} Bloom Points, which have no cash value.
      </p>
    </EngagementPage>
  );
}

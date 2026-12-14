import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Lightbulb, RotateCcw, Sparkle } from "lucide-react";
import { EngagementPage, SectionTitle, card } from "@/components/engagement/EngagementBits";
import { CurrencyPicker } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { WORK_FROM_HOME } from "@/data/work-from-home";
import { LEARNING_PATHS, pathLessons } from "@/data/lessons-stocks";
import { dailyChallenge, recommendedLessons } from "@/lib/dashboard/dashboard";
import { dailyAffirmation, dailyQuestion, dailyTip } from "@/lib/engagement/daily";
import { POINTS } from "@/lib/engagement/engine";
import { useDeviceState } from "@/lib/engagement/useDeviceState";
import { useEngagement } from "@/lib/engagement/useEngagement";
import { nextStep, toggleChallenge } from "@/lib/journey/logic";
import { isoDay } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

const BEGINNER = pathLessons(LEARNING_PATHS.find((p) => p.id === "beginner") ?? LEARNING_PATHS[0]).map((l) => ({
  slug: l.slug,
  title: l.title,
  subtitle: l.subtitle,
  minutes: l.minutes,
}));
const HUSTLES = WORK_FROM_HOME.map((h) => ({ slug: h.slug, title: h.title, blurb: h.blurb, minutes: h.minutes }));

interface QuizPick {
  day: string;
  choice: number;
}
const cleanQuiz = (raw: unknown): QuizPick | null =>
  raw && typeof raw === "object" && typeof (raw as QuizPick).day === "string" && Number.isInteger((raw as QuizPick).choice) ? (raw as QuizPick) : null;

type Engagement = ReturnType<typeof useEngagement>;

function Checkin({ today, checkins, setCheckins }: { today: string; checkins: Engagement["facts"]["checkins"]; setCheckins: Engagement["setCheckins"] }) {
  const { money, symbol } = useCurrency();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const saved = checkins.find((c) => c.day === today);

  const save = (spent: number | null) => {
    setCheckins((prev) => [...prev.filter((c) => c.day !== today), { day: today, spent }].slice(-400));
    setAmount("");
    setError("");
  };
  const saveAmount = () => {
    const v = Number(amount.replace(/,/g, "").trim());
    if (amount.trim() === "" || !Number.isFinite(v) || v < 0 || v > 1e9) {
      setError("Enter what you spent today, or pick one of the other answers.");
      return;
    }
    save(Math.round(v * 100) / 100);
  };

  return (
    <section aria-labelledby="checkin" className={cn(card, "bg-[var(--tile-sky)]")}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Spending check-in</p>
      <h2 id="checkin" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
        How did spending go today?
      </h2>
      {saved ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--bloom-sage)]">
            <Check className="h-4 w-4" aria-hidden="true" />
            {saved.spent === null ? "Checked in. Thanks for showing up." : saved.spent === 0 ? "A no-spend day. Lovely." : `You noted ${money(saved.spent)} today.`}
          </p>
          <button type="button" onClick={() => setCheckins((prev) => prev.filter((c) => c.day !== today))} className="inline-flex items-center gap-1 text-sm text-muted-foreground underline">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Change
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <label className="block text-sm text-foreground">
            What I spent today
            <span className="mt-1 flex h-11 items-center rounded-xl border border-border bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
              <span className="mr-1 text-muted-foreground" aria-hidden="true">
                {symbol}
              </span>
              <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-full w-full bg-transparent outline-none" aria-invalid={!!error} />
            </span>
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={saveAmount} className="h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              Save
            </button>
            <button type="button" onClick={() => save(0)} className="h-11 rounded-full bg-card px-4 text-sm font-semibold text-foreground">
              No spending today
            </button>
            <button type="button" onClick={() => save(null)} className="h-11 rounded-full bg-card px-4 text-sm font-semibold text-foreground">
              I&apos;d rather not say
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Stays on this device. Checking in earns {POINTS.dailyCheckin} Bloom Points, whatever the amount.</p>
        </div>
      )}
    </section>
  );
}

function Quiz({ today }: { today: string }) {
  const q = dailyQuestion(today);
  const [pick, setPick] = useDeviceState<QuizPick | null>("sbw-daily-quiz", null, cleanQuiz);
  const chosen = pick && pick.day === today ? pick.choice : null;
  return (
    <section aria-labelledby="quiz" className={card}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Question of the day</p>
      <h2 id="quiz" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
        {q.q}
      </h2>
      <ul className="mt-3 space-y-2">
        {q.options.map((o, i) => {
          const right = i === q.answer;
          return (
            <li key={o}>
              <button
                type="button"
                disabled={chosen !== null}
                aria-pressed={chosen === i}
                onClick={() => setPick({ day: today, choice: i })}
                className={cn(
                  "flex min-h-11 w-full items-center gap-2 rounded-2xl border px-4 py-2 text-left text-sm",
                  chosen === null ? "border-border bg-background" : right ? "border-[var(--bloom-sage)] bg-[var(--tile-mint)] font-semibold" : chosen === i ? "border-border bg-[var(--tile-peach)]" : "border-border bg-background opacity-70",
                )}
              >
                {chosen !== null && right && <Check className="h-4 w-4 shrink-0 text-[var(--bloom-sage)]" aria-hidden="true" />}
                {o}
              </button>
            </li>
          );
        })}
      </ul>
      {chosen !== null && (
        <p className="mt-3 text-sm text-foreground" role="status">
          <span className="font-semibold">{chosen === q.answer ? "That's right. " : "Good try. "}</span>
          {q.why}
        </p>
      )}
    </section>
  );
}

export default function TodayPage() {
  const { facts, ready, updateJourney, firstName, setCheckins } = useEngagement();
  const [now] = useState(() => new Date());
  const today = isoDay(now);
  const challenge = dailyChallenge(now);
  const challengeDone = facts.journey.challengesDone.includes(challenge.key);
  const lessons = recommendedLessons(facts.journey.answers, facts.lessonsDone, { beginner: BEGINNER, hustles: HUSTLES });
  const next = nextStep(facts.journey);

  return (
    <EngagementPage
      title="Today"
      intro={`${firstName ? `Hi ${firstName}. ` : ""}A few minutes for your money today. Do as much or as little as you like.`}
      seo="A daily money check-in, tip, challenge and question from She Blooms Wealth."
      tint="butter"
      pose="encouraging"
    >
      <section aria-label="Affirmation" className={cn(card, "flex items-start gap-3 bg-[var(--tile-lavender)]")}>
        <Sparkle className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="font-serif text-lg leading-snug text-foreground">{dailyAffirmation(today)}</p>
      </section>

      <section aria-labelledby="tip" className={cn(card, "flex items-start gap-3")}>
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[var(--bloom-gold)]" aria-hidden="true" />
        <div>
          <h2 id="tip" className="text-sm font-semibold text-foreground">
            Pansy&apos;s tip
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{dailyTip(today)}</p>
        </div>
      </section>

      <div className="flex justify-end">
        <CurrencyPicker />
      </div>
      <Checkin today={today} checkins={facts.checkins} setCheckins={setCheckins} />

      <section aria-labelledby="challenge" className={cn(card, "bg-[var(--tile-peach)]")}>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Today&apos;s challenge</p>
        <h2 id="challenge" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
          {challenge.text}
        </h2>
        <button
          type="button"
          disabled={!ready}
          aria-pressed={challengeDone}
          onClick={() => updateJourney((s) => toggleChallenge(s, challenge.key))}
          className={cn("mt-3 inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold", challengeDone ? "bg-[var(--bloom-sage)] text-white" : "bg-card text-foreground")}
        >
          <Check className="h-4 w-4" aria-hidden="true" /> {challengeDone ? "Done for today" : "Mark as done"}
        </button>
      </section>

      <Quiz today={today} />

      {lessons.length > 0 && (
        <section aria-labelledby="lesson" className="space-y-2">
          <SectionTitle href="/lessons" link="Academy">
            <span id="lesson">A five-minute lesson</span>
          </SectionTitle>
          <Link href={lessons[0].href} className={cn(card, "flex items-center gap-3")}>
            <BookOpen className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-foreground">{lessons[0].title}</span>
              <span className="block text-sm text-muted-foreground">{lessons[0].subtitle}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">{lessons[0].minutes} min</span>
          </Link>
        </section>
      )}

      {ready && next && (
        <Link href={`/journey?task=${next.step.id}`} className={cn(card, "flex items-center gap-3 bg-[var(--tile-mint)]")}>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your next step</span>
            <span className="block font-semibold text-foreground">{next.step.label}</span>
            <span className="block text-sm text-muted-foreground">{next.stage.title}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        </Link>
      )}
    </EngagementPage>
  );
}

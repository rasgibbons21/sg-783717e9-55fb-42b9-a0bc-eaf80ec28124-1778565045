import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Check, Clock, Eye, EyeOff, Users } from "lucide-react";
import { BloomFlower } from "@/components/journey/JourneyBits";
import { useBudget } from "@/components/budget/useBudget";
import { WORK_FROM_HOME } from "@/data/work-from-home";
import { LEARNING_PATHS, pathLessons } from "@/data/lessons-stocks";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { allocate, PAYDAYS_PER_YEAR, periodBounds, safeToSpend, todayIn } from "@/lib/budget/maths";
import {
  dailyChallenge,
  formatAmount,
  gardenLevel,
  overviewCards,
  recommendedLessons,
  todaysTask,
  type DeviceRow,
} from "@/lib/dashboard/dashboard";
import { useStoredValue } from "@/lib/dashboard/useStoredValue";
import { badges, bloomFraction, nextStep, toggleChallenge, type JourneyState } from "@/lib/journey/logic";
import type { Bill } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";
import { T } from "@/i18n";

type Update = (change: (s: JourneyState) => JourneyState) => void;

function SectionHeading({ children, href, linkLabel }: { children: React.ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <h2 className="text-2xl leading-tight text-foreground sm:text-3xl">{children}</h2>
      {href && linkLabel && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-primary">
          <T>{linkLabel}</T>
        </Link>
      )}
    </div>
  );
}

const card = "rounded-3xl border border-border bg-card p-5 shadow-[var(--bloom-shadow)]";

/** Everything below Continue My Journey, in the order the spec gives. The 12 blocks come in as `blocks`. */
export function DashboardSections({
  journey,
  loaded,
  update,
  blocks,
}: {
  journey: JourneyState;
  loaded: boolean;
  update: Update;
  blocks: React.ReactNode;
}) {
  const budget = useBudget();
  const bills = useStoredValue<Bill[]>("sbw-bills", []);
  const debts = useStoredValue<DeviceRow[]>("sbw-debts", []);
  const assets = useStoredValue<DeviceRow[]>("sbw-nw-assets", []);
  const owed = useStoredValue<DeviceRow[]>("sbw-nw-debts", []);
  const { completed } = useLearningProgress();
  const [now] = useState(() => new Date());

  const plan = budget.plan;
  const currency = plan?.currency ?? journey.answers?.currency ?? "USD";

  const budgetView = useMemo(() => {
    if (!plan) return null;
    const today = todayIn(plan.timeZone, now);
    const month = today.slice(0, 7);
    const bounds = periodBounds(plan.nextPayday, plan.payFrequency, today);
    const expenses = budget.entries.filter((e) => e.kind === "expense");
    return {
      today,
      loggedToday: expenses.some((e) => e.occurredOn === today),
      numbers: {
        monthlyIncomeCents: Math.round((plan.payCents * PAYDAYS_PER_YEAR[plan.payFrequency]) / 12),
        monthSpendingCents: expenses.filter((e) => e.occurredOn.startsWith(month)).reduce((s, e) => s + e.amountCents, 0),
        availableCents: safeToSpend(allocate(plan), budget.entries, bounds, today),
        savingsCents: budget.balance,
      },
    };
  }, [plan, budget.entries, budget.balance, now]);

  const list = <T,>(v: T[]) => (Array.isArray(v) ? v : []);
  const next = loaded ? nextStep(journey) : null;
  const task = todaysTask({
    today: now,
    answers: journey.answers,
    hasBudgetPlan: !!plan,
    loggedSpendingToday: budgetView?.loggedToday ?? false,
    deviceBills: list(bills),
    next: next ? { id: next.step.id, label: next.step.label, minutes: next.step.minutes, href: `/journey?task=${next.step.id}` } : null,
  });

  return (
    <>
      <TodayTaskCard task={task} ready={loaded && !budget.loading} />
      <MoneyOverview
        currency={currency}
        loading={budget.loading}
        cards={overviewCards({
          budget: budgetView?.numbers ?? null,
          debts: list(debts),
          bills: list(bills),
          assets: list(assets),
          owed: list(owed),
          today: now,
        })}
      />
      <T>{blocks}</T>
      <GardenCard journey={journey} loaded={loaded} />
      <DailyChallengeCard journey={journey} loaded={loaded} update={update} now={now} />
      <Achievements journey={journey} loaded={loaded} />
      <Lessons journey={journey} completed={completed} />
      <CommunityCard />
    </>
  );
}

function TodayTaskCard({ task, ready }: { task: ReturnType<typeof todaysTask>; ready: boolean }) {
  if (!ready) return <div className="h-28 animate-pulse rounded-3xl bg-card" aria-hidden />;
  return (
    <section aria-labelledby="today-task" className={cn(card, "bg-[var(--tile-butter)]")}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T>Today&apos;s task</T></p>
      <h2 id="today-task" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
        <T>{task.title}</T>
      </h2>
      <p className="mt-1 text-sm text-muted-foreground"><T>{task.why}</T></p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" aria-hidden /> <T>About</T> <T>{task.minutes}</T> <T>{task.minutes === 1 ? "minute" : "minutes"}</T>
        </span>
        <Link
          href={task.href}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          <T>{task.action}</T> <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function MoneyOverview({ cards, currency, loading }: { cards: ReturnType<typeof overviewCards>; currency: string; loading: boolean }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try {
      setHidden(window.localStorage.getItem("sbw-hide-amounts") === "1");
    } catch {
      // Storage can be blocked; amounts then show by default.
    }
  }, []);
  const toggle = () => {
    setHidden((h) => {
      try {
        window.localStorage.setItem("sbw-hide-amounts", h ? "0" : "1");
      } catch {
        // The choice still applies for this visit.
      }
      return !h;
    });
  };
  const filled = cards.filter((c) => c.value !== null);
  const empty = cards.filter((c) => c.value === null);

  return (
    <section aria-labelledby="money-overview" className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <h2 id="money-overview" className="text-2xl leading-tight text-foreground sm:text-3xl">
          <T>Money overview</T>
        </h2>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={hidden}
          className="flex h-10 items-center gap-2 rounded-full bg-secondary px-3 text-sm font-semibold text-foreground"
        >
          {hidden ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          <T>{hidden ? "Show amounts" : "Hide amounts"}</T>
        </button>
      </div>
      {loading ? (
        <div className="h-24 animate-pulse rounded-3xl bg-card" aria-hidden />
      ) : (
        <>
          {filled.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {filled.map((c) => (
                <Link key={c.key} href={c.href} className={cn(card, "p-4 transition-transform active:scale-[0.98]")}>
                  <span className="block text-xs font-semibold text-muted-foreground"><T>{c.label}</T></span>
                  <span
                    className={cn(
                      "mt-1 block font-serif text-2xl font-semibold text-foreground",
                      c.value! < 0 && !hidden && "text-[var(--bloom-alert)]",
                    )}
                  >
                    {hidden ? "••••" : formatAmount(c.value!, currency)}
                  </span>
                  {c.note && <span className="mt-0.5 block text-xs text-muted-foreground"><T>{c.note}</T></span>}
                </Link>
              ))}
            </div>
          )}
          {empty.length > 0 && (
            <div className={cn(card, "p-4")}>
              <p className="text-sm text-muted-foreground">
                <T>{filled.length === 0
                  ? "Your money picture fills in as you use the tools. Nothing here is made up."
                  : "Add these when you're ready:"}</T>
              </p>
              <ul className="mt-2 divide-y divide-border">
                {empty.map((c) => (
                  <li key={c.key}>
                    <Link href={c.href} className="flex items-center gap-3 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground"><T>{c.label}</T></span>
                        <span className="block text-xs text-muted-foreground"><T>{c.empty}</T></span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-primary"><T>{c.emptyAction}</T></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function GardenCard({ journey, loaded }: { journey: JourneyState; loaded: boolean }) {
  if (!loaded) return null;
  const fraction = bloomFraction(journey);
  const g = gardenLevel(fraction);
  return (
    <section aria-labelledby="garden" className={cn(card, "flex items-center gap-4 bg-[var(--tile-mint)]")}>
      <BloomFlower fraction={fraction} size={84} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T>My Bloom Garden</T></p>
        <h2 id="garden" className="font-serif text-xl font-semibold leading-tight text-foreground">
          <T>Level</T> <T>{g.level}</T> <T>of 8:</T> <T>{g.name}</T>
        </h2>
        {g.level < 8 && (
          <>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/70" aria-hidden>
              <div className="h-full rounded-full bg-[var(--bloom-sage)]" style={{ width: `${g.toNext}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              <T>{g.toNext}</T><T>% of the way to the next stage. It grows as you finish journey tasks.</T>
            </p>
          </>
        )}
        <Link href="/garden" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
          <T>Visit my garden</T> <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function DailyChallengeCard({ journey, loaded, update, now }: { journey: JourneyState; loaded: boolean; update: Update; now: Date }) {
  const challenge = dailyChallenge(now);
  const done = journey.challengesDone.includes(challenge.key);
  return (
    <section id="daily-challenge" aria-labelledby="daily-challenge-title" className={cn(card, "scroll-mt-20 bg-[var(--tile-peach)]")}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T>Today&apos;s challenge</T></p>
      <h2 id="daily-challenge-title" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
        <T>{challenge.text}</T>
      </h2>
      <button
        type="button"
        disabled={!loaded}
        aria-pressed={done}
        onClick={() => update((s) => toggleChallenge(s, challenge.key))}
        className={cn(
          "mt-3 inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors",
          done ? "bg-[var(--bloom-sage)] text-white" : "bg-card text-foreground",
        )}
      >
        <Check className="h-4 w-4" aria-hidden /> <T>{done ? "Done for today" : "Mark as done"}</T>
      </button>
      <Link href="/today" className="ml-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
        <T>More for today</T> <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}

function Achievements({ journey, loaded }: { journey: JourneyState; loaded: boolean }) {
  if (!loaded) return null;
  const earned = badges(journey).filter((b) => b.earned);
  return (
    <section aria-labelledby="achievements" className="space-y-3">
      <SectionHeading href="/achievements" linkLabel="All badges">
        <span id="achievements"><T>Recent achievements</T></span>
      </SectionHeading>
      {earned.length === 0 ? (
        <p className={cn(card, "p-4 text-sm text-muted-foreground")}>
          <T>Your first badge comes with your money check-in. Every small step counts.</T>
        </p>
      ) : (
        <ul className="flex gap-3 overflow-x-auto pb-1">
          {earned
            .slice(-4)
            .reverse()
            .map((b) => (
              <li key={b.key} className={cn(card, "w-40 shrink-0 p-4")}>
                <Award className="h-7 w-7 text-[var(--bloom-gold)]" aria-hidden />
                <p className="mt-2 text-sm font-semibold leading-tight text-foreground"><T>{b.title}</T></p>
                <p className="mt-0.5 text-xs text-muted-foreground"><T>{b.description}</T></p>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}

const BEGINNER = pathLessons(LEARNING_PATHS.find((p) => p.id === "beginner")!).map((l) => ({
  slug: l.slug,
  title: l.title,
  subtitle: l.subtitle,
  minutes: l.minutes,
}));
const HUSTLES = WORK_FROM_HOME.map((h) => ({ slug: h.slug, title: h.title, blurb: h.blurb, minutes: h.minutes }));

function Lessons({ journey, completed }: { journey: JourneyState; completed: string[] }) {
  const picks = recommendedLessons(journey.answers, completed, { beginner: BEGINNER, hustles: HUSTLES });
  if (picks.length === 0) return null;
  return (
    <section aria-labelledby="lessons" className="space-y-3">
      <SectionHeading href="/lessons" linkLabel="Academy">
        <span id="lessons"><T>Recommended lessons</T></span>
      </SectionHeading>
      <ul className="space-y-2">
        {picks.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={cn(card, "flex items-center gap-3 p-4 transition-transform active:scale-[0.99]")}>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-foreground"><T>{l.title}</T></span>
                <span className="block text-sm text-muted-foreground"><T>{l.subtitle}</T></span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground"><T>{l.minutes}</T> <T>min</T></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CommunityCard() {
  return (
    <section aria-labelledby="community" className={cn(card, "flex items-center gap-4 bg-[var(--tile-sky)]")}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/70">
        <Users className="h-6 w-6 text-foreground" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="community" className="font-serif text-xl font-semibold leading-tight text-foreground">
          <T>Community</T>
        </h2>
        <p className="text-sm text-muted-foreground"><T>See who&apos;s learning and practising alongside you.</T></p>
      </div>
      <Link href="/leaderboard" className="shrink-0 text-sm font-semibold text-primary">
        <T>Open</T>
      </Link>
    </section>
  );
}

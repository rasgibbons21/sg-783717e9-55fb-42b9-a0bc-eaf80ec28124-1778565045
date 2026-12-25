import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, CalendarCheck, Check, PiggyBank, Plus, Target, Users } from "lucide-react";
import { AskPansyBanner, HomeBlocks } from "@/components/home/HomeBlocks";
import { MoneyPanel } from "@/components/home/MoneyPanel";
import { JourneyHomeCardView } from "@/components/journey/JourneyHomeCard";
import { BloomFlower } from "@/components/journey/JourneyBits";
import { useBudget } from "@/components/budget/useBudget";
import { WORK_FROM_HOME } from "@/data/work-from-home";
import { LEARNING_PATHS, pathLessons } from "@/data/lessons-stocks";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { allocate, PAYDAYS_PER_YEAR, periodBounds, periodSpending, safeToSpend, todayIn } from "@/lib/budget/maths";
import {
  dailyChallenge,
  formatAmount,
  gardenLevel,
  overviewCards,
  recommendedLessons,
  spendingByCategory,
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
      <h2 className="text-2xl leading-tight text-foreground">{children}</h2>
      {href && linkLabel && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-primary">
          <T>{linkLabel}</T>
        </Link>
      )}
    </div>
  );
}

const card = "rounded-3xl border border-border bg-card p-5";

/** Her money, the next step and every tool. On wide screens the next step sits beside the money. */
export function DashboardSections({
  journey,
  loaded,
  update,
  firstName,
}: {
  journey: JourneyState;
  loaded: boolean;
  update: Update;
  firstName: string | null;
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
    const available = safeToSpend(allocate(plan), budget.entries, bounds, today);
    const spent = periodSpending(budget.entries, bounds, today);
    const daysLeft = Math.max(1, Math.round((Date.parse(`${bounds.end}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000));
    return {
      daysLeft,
      perDayCents: Math.floor(available / daysLeft),
      spentCents: spent,
      spentPct: spent + available > 0 ? (spent / (spent + available)) * 100 : 0,
      categories: spendingByCategory(expenses.filter((e) => e.occurredOn.startsWith(month))),
      today,
      loggedToday: expenses.some((e) => e.occurredOn === today),
      numbers: {
        monthlyIncomeCents: Math.round((plan.payCents * PAYDAYS_PER_YEAR[plan.payFrequency]) / 12),
        monthSpendingCents: expenses.filter((e) => e.occurredOn.startsWith(month)).reduce((s, e) => s + e.amountCents, 0),
        availableCents: available,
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

  const cards = overviewCards({
    budget: budgetView?.numbers ?? null,
    debts: list(debts),
    bills: list(bills),
    assets: list(assets),
    owed: list(owed),
    today: now,
  });

  return (
    <div className="mt-4 space-y-8">
      <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
        <MoneyOverview currency={currency} loading={budget.loading} cards={cards} view={budgetView} />
        {/* On phones this sits between her money and the detail, so the next step is never far down. */}
        <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <TodayTaskCard task={task} ready={loaded && !budget.loading} />
          <JourneyHomeCardView state={journey} loaded={loaded} firstName={firstName} />
          <AskPansyBanner />
        </div>
      </div>
      <HomeBlocks />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Lessons journey={journey} completed={completed} />
        <div className="space-y-4">
          <DailyChallengeCard journey={journey} loaded={loaded} update={update} now={now} />
          <GardenCard journey={journey} loaded={loaded} />
        </div>
      </div>
      <Achievements journey={journey} loaded={loaded} />
      <CommunityCard />
    </div>
  );
}

const QUICK_ACTIONS = [
  { label: "Add spending", href: "/budget?add=expense", icon: Plus },
  { label: "Save money", href: "/budget?add=saving", icon: PiggyBank },
  { label: "Bills", href: "/tools/bills", icon: CalendarCheck },
  { label: "Goals", href: "/tools/goals", icon: Target },
];

/** The four things she comes back to do most, one tap from the top. */
function QuickActions({ hasPlan }: { hasPlan: boolean }) {
  return (
    <nav aria-label="Quick actions">
      <ul className="grid grid-cols-4 gap-2">
        {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <Link
              href={!hasPlan && href.startsWith("/budget") ? "/budget/setup" : href}
              className="flex flex-col items-center gap-2 rounded-2xl py-1 text-center text-[13px] font-semibold leading-tight text-foreground"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
                <Icon className="h-6 w-6" strokeWidth={1.9} aria-hidden />
              </span>
              <T>{label}</T>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TodayTaskCard({ task, ready }: { task: ReturnType<typeof todaysTask>; ready: boolean }) {
  if (!ready) return <div className="h-28 animate-pulse rounded-3xl bg-card" aria-hidden />;
  return (
    <section aria-labelledby="today-task" className="rounded-3xl bg-[var(--tile-butter)] p-5">
      <p className="text-sm font-semibold text-muted-foreground">
        <T>Today&apos;s task</T>
      </p>
      <h2 id="today-task" className="mt-1 text-xl leading-snug text-foreground">
        <T>{task.title}</T>
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        <T>{task.why}</T>
      </p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Link
          href={task.href}
          className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          <T>{task.action}</T>
        </Link>
        <span className="text-sm text-muted-foreground">
          <T>About</T> <T>{task.minutes}</T> <T>{task.minutes === 1 ? "minute" : "minutes"}</T>
        </span>
      </div>
    </section>
  );
}

interface BudgetView {
  daysLeft: number;
  perDayCents: number;
  spentCents: number;
  spentPct: number;
  categories: ReturnType<typeof spendingByCategory>;
}

const PANEL_KEYS = ["savings", "bills", "networth"];

function MoneyOverview({
  cards,
  currency,
  loading,
  view,
}: {
  cards: ReturnType<typeof overviewCards>;
  currency: string;
  loading: boolean;
  view: BudgetView | null;
}) {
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
  const money = (cents: number) => formatAmount(cents / 100, currency);
  const available = cards.find((c) => c.key === "available")!;
  const panel = cards.filter((c) => PANEL_KEYS.includes(c.key));
  const rows = cards.filter((c) => c.key !== "available" && !PANEL_KEYS.includes(c.key));

  if (loading) return <div className="h-64 animate-pulse rounded-3xl bg-secondary" aria-hidden />;
  return (
    <>
      <div className="space-y-6">
        <section aria-labelledby="money-overview">
          <MoneyPanel
            headingId="money-overview"
            amount={available.value === null ? null : formatAmount(available.value, currency)}
            detail={
              view && (
                <T values={{ amount: money(view.perDayCents), days: view.daysLeft }}>
                  {view.daysLeft === 1
                    ? "That's {amount} for today. Payday is tomorrow."
                    : "About {amount} a day for the next {days} days."}
                </T>
              )
            }
            spentPct={view?.spentPct}
            spentLabel={view && <T values={{ amount: money(view.spentCents) }}>{"{amount} spent since your last payday"}</T>}
            hidden={hidden}
            onToggleHidden={available.value === null && panel.every((c) => c.value === null) ? undefined : toggle}
            figures={panel.map((c) => ({
              key: c.key,
              label: c.label,
              value: c.value === null ? null : formatAmount(c.value, currency),
              action: c.emptyAction,
              href: c.href,
            }))}
          />
        </section>
        <QuickActions hasPlan={available.value !== null} />
      </div>
      <div className="order-last space-y-6 lg:order-none lg:col-start-1">
        {view && view.categories.length > 0 && <SpendingBars categories={view.categories} money={money} hidden={hidden} />}
        <section aria-label="More about my money" className={cn(card, "px-5 py-1")}>
          <ul className="divide-y divide-border">
            {rows.map((c) => (
              <li key={c.key}>
                <Link href={c.href} className="flex min-h-[60px] items-center gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">
                      <T>{c.label}</T>
                    </span>
                    {c.value === null && (
                      <span className="block text-sm text-muted-foreground">
                        <T>{c.empty}</T>
                      </span>
                    )}
                  </span>
                  <span
                    className={cn("shrink-0 font-bold tabular-nums", c.value === null ? "text-sm text-primary" : "text-lg text-foreground")}
                  >
                    {c.value === null ? <T>{c.emptyAction}</T> : hidden ? "••••" : formatAmount(c.value, currency)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/** Where this month's money went, biggest first. Bars are measured against the biggest category. */
function SpendingBars({
  categories,
  money,
  hidden,
}: {
  categories: BudgetView["categories"];
  money: (cents: number) => string;
  hidden: boolean;
}) {
  const top = Math.max(...categories.map((c) => c.amountCents));
  return (
    <section aria-labelledby="where-it-went" className={card}>
      <SectionHeading href="/budget" linkLabel="See all spending">
        <span id="where-it-went" className="text-xl">
          <T>Where it went this month</T>
        </span>
      </SectionHeading>
      <ul className="mt-4 space-y-3.5">
        {categories.map((c) => (
          <li key={c.key}>
            <span className="flex justify-between gap-3 text-sm text-foreground">
              <T>{c.label}</T>
              <span className="font-semibold tabular-nums">{hidden ? "••••" : money(c.amountCents)}</span>
            </span>
            {!hidden && (
              <span className="mt-1.5 block h-2.5" aria-hidden>
                <span
                  className="block h-full rounded-r-md rounded-l-sm bg-[var(--bloom-sage)]"
                  style={{ width: `${Math.max(2, (c.amountCents / top) * 100)}%` }}
                />
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function GardenCard({ journey, loaded }: { journey: JourneyState; loaded: boolean }) {
  if (!loaded) return null;
  const fraction = bloomFraction(journey);
  const g = gardenLevel(fraction);
  return (
    <section aria-labelledby="garden" className={cn(card, "flex items-center gap-4")}>
      <BloomFlower fraction={fraction} size={84} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-muted-foreground">
          <T>My Bloom Garden</T>
        </p>
        <h2 id="garden" className="font-serif text-xl font-semibold leading-tight text-foreground">
          <T>Level</T> <T>{g.level}</T> <T>of 8:</T> <T>{g.name}</T>
        </h2>
        {g.level < 8 && (
          <>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
              <div className="h-full rounded-full bg-[var(--bloom-sage)]" style={{ width: `${g.toNext}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              <T>{g.toNext}</T>
              <T>% of the way to the next stage. It grows as you finish journey tasks.</T>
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
    <section id="daily-challenge" aria-labelledby="daily-challenge-title" className={cn(card, "scroll-mt-20")}>
      <p className="text-sm font-semibold text-muted-foreground">
        <T>Today&apos;s challenge</T>
      </p>
      <h2 id="daily-challenge-title" className="mt-1 font-serif text-xl font-semibold leading-snug text-foreground">
        <T>{challenge.text}</T>
      </h2>
      <button
        type="button"
        disabled={!loaded}
        aria-pressed={done}
        onClick={() => update((s) => toggleChallenge(s, challenge.key))}
        className={cn(
          "mt-3 inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors",
          done ? "bg-[var(--bloom-sage)] text-white" : "bg-secondary text-primary",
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
        <span id="achievements">
          <T>Recent achievements</T>
        </span>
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
                <p className="mt-2 text-sm font-semibold leading-tight text-foreground">
                  <T>{b.title}</T>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  <T>{b.description}</T>
                </p>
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
        <span id="lessons">
          <T>Recommended lessons</T>
        </span>
      </SectionHeading>
      <ul className={cn(card, "divide-y divide-border px-5 py-1")}>
        {picks.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex items-center gap-3 py-4">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-foreground">
                  <T>{l.title}</T>
                </span>
                <span className="block text-sm text-muted-foreground">
                  <T>{l.subtitle}</T>
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                <T>{l.minutes}</T> <T>min</T>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CommunityCard() {
  return (
    <section aria-labelledby="community" className={cn(card, "flex items-center gap-4")}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary">
        <Users className="h-6 w-6 text-foreground" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="community" className="font-serif text-xl font-semibold leading-tight text-foreground">
          <T>Community</T>
        </h2>
        <p className="text-sm text-muted-foreground">
          <T>See who&apos;s learning and practising alongside you.</T>
        </p>
      </div>
      <Link href="/leaderboard" className="shrink-0 text-sm font-semibold text-primary">
        <T>Open</T>
      </Link>
    </section>
  );
}

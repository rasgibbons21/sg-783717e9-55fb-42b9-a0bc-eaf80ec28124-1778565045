import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowRight, Check, ChevronDown, Clock, Loader2, X } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { BloomFlower, PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { StageIcon } from "@/components/journey/StageIcon";
import { useSubscription } from "@/contexts/SubscriptionContext";
import {
  AUTO_STEPS,
  applicableSteps,
  badges,
  bloomFraction,
  completeStep,
  currentStage,
  defaultPath,
  isStepDone,
  nextStep,
  openStep,
  overallProgress,
  pansyMessage,
  setInvestPath,
  setStageSkipped,
  setStepSkipped,
  stageCompleteMessage,
  stageProgress,
  stageStatus,
  toggleChallenge,
  toggleStep,
  weeklyChallenge,
  type JourneyState,
  type StageStatus,
} from "@/lib/journey/logic";
import { STAGES, findStep, getStage, type InvestPath, type JourneyStage, type JourneyStep, type StageId } from "@/lib/journey/stages";
import { useJourney } from "@/lib/journey/useJourney";

const STATUS_LABEL: Record<StageStatus, string> = {
  recommended: "Recommended",
  "in-progress": "In progress",
  completed: "Completed",
  skipped: "Skipped",
  "not-started": "Not started",
};

const minutesText = (m: number) => (m >= 60 ? `about ${Math.round(m / 60)} hr` : `about ${m} min`);

export default function JourneyPage() {
  const router = useRouter();
  const { userId, userName, isLoggedIn, isLoading } = useSubscription();
  const { state, loaded, mode, update } = useJourney(userId);
  const [openId, setOpenId] = useState<StageId | "none" | null>(null);
  const [cheer, setCheer] = useState<string | null>(null);
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  const challenge = useMemo(() => weeklyChallenge(new Date()), []);
  const taskId = typeof router.query.task === "string" ? router.query.task : null;
  const task = taskId ? findStep(taskId) : null;

  const current = currentStage(state);
  const expanded = openId === "none" ? null : (openId ?? task?.stage.id ?? current?.id ?? null);
  const overall = overallProgress(state);

  const openTask = (id: string) =>
    void router.push({ pathname: "/journey", query: { task: id } }, undefined, { shallow: true, scroll: false });
  const closeTask = () => void router.push("/journey", undefined, { shallow: true, scroll: false });

  // Remember the task she opened, so Continue My Journey brings her straight back to it.
  useEffect(() => {
    if (loaded && taskId && findStep(taskId)) update((s) => openStep(s, taskId));
  }, [loaded, taskId, update]);

  const markDone = (id: string) => {
    const hit = findStep(id);
    if (!hit) return;
    const next = completeStep(state, id);
    update((s) => completeStep(s, id));
    const after = nextStep(next);
    setCheer(
      stageProgress(next, hit.stage).complete
        ? stageCompleteMessage(hit.stage)
        : `Lovely work${firstName ? `, ${firstName}` : ""}! ${after ? `Next up: ${after.step.label}.` : ""}`.trim(),
    );
    closeTask();
  };

  return (
    <>
      <SEO title="My Journey with Pansy - She Blooms Wealth" description="Your seven-stage money journey with Pansy." />
      <Layout>
        <div className="mx-auto max-w-xl space-y-5 px-4 py-6">
          <h1 className="text-3xl leading-tight text-foreground">My Journey with Pansy</h1>

          {isLoading || (isLoggedIn && !loaded) ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !isLoggedIn ? (
            <div className="space-y-4 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
              <PansySays pose="welcome">Create a free account and I&apos;ll walk with you one step at a time.</PansySays>
              <Link
                href="/onboarding"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
              >
                Start My Free Journey <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <PansySays pose={cheer ? "celebrating" : "encouraging"}>{cheer ?? pansyMessage(state, firstName)}</PansySays>

              {!state.answers && (
                <Link
                  href="/journey/start"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
                >
                  Answer 7 quick questions <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <div className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                <BloomFlower fraction={bloomFraction(state)} size={84} />
                <div className="min-w-0 flex-1">
                  <ProgressBar
                    value={overall.total ? overall.done / overall.total : 0}
                    label={`${overall.pct}% of your journey · ${overall.done} of ${overall.total} tasks`}
                  />
                  {state.skippedStages.length > 0 && (
                    <p className="mt-1 text-xs text-muted-foreground">Skipped stages aren&apos;t counted.</p>
                  )}
                </div>
              </div>

              <ol className="relative space-y-4 pl-7" aria-label="Journey stages">
                <span aria-hidden className="absolute bottom-8 left-[10px] top-8 w-[3px] rounded-full bg-[#B9D8B0]" />
                {STAGES.map((stage) => (
                  <li key={stage.id} className="relative">
                    <span
                      aria-hidden
                      className={`absolute -left-7 top-8 flex h-6 w-6 items-center justify-center rounded-full border-[3px] border-[#B9D8B0] ${
                        stageProgress(state, stage).complete ? "bg-[#7FAE78] text-white" : "bg-card"
                      }`}
                    >
                      {stageProgress(state, stage).complete && <Check className="h-3 w-3" />}
                    </span>
                    <StageCard
                      stage={stage}
                      state={state}
                      status={stageStatus(state, stage)}
                      open={expanded === stage.id}
                      onOpen={() => setOpenId(expanded === stage.id ? "none" : stage.id)}
                      onToggle={(id) => update((s) => toggleStep(s, id))}
                      onOpenTask={openTask}
                      onSkip={(skip) => update((s) => setStageSkipped(s, stage.id, skip))}
                    />
                  </li>
                ))}
              </ol>

              <section className="rounded-3xl bg-[var(--tile-peach)] p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">This week&apos;s challenge</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{challenge.text}</p>
                <button
                  type="button"
                  onClick={() => update((s) => toggleChallenge(s, challenge.key))}
                  className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold text-foreground"
                >
                  {state.challengesDone.includes(challenge.key) ? (
                    <>
                      <Check className="h-4 w-4 text-primary" /> Done this week
                    </>
                  ) : (
                    "Mark as done"
                  )}
                </button>
              </section>

              <section>
                <h2 className="text-xl text-foreground">Your badges</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {badges(state).map((b) => (
                    <div
                      key={b.key}
                      className={`flex items-center gap-2 rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)] ${b.earned ? "" : "opacity-50"}`}
                    >
                      <StageIcon name={b.stage ? getStage(b.stage).icon : "flower"} size={32} className={b.earned ? "" : "grayscale"} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-tight text-foreground">{b.title}</p>
                        <p className="text-xs leading-tight text-muted-foreground">{b.earned ? "Earned" : b.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                {state.answers && (
                  <Link href="/journey/start" className="underline underline-offset-2">
                    Retake the assessment (your ticked tasks stay)
                  </Link>
                )}
                {mode === "device" && <p className="text-xs">Your progress is saved on this device.</p>}
                <p className="text-center text-xs">
                  Pansy is an AI companion for learning and planning. She is not a licensed financial adviser.
                </p>
              </div>

              {task && (
                <TaskSheet
                  stage={task.stage}
                  step={task.step}
                  state={state}
                  onClose={closeTask}
                  onDone={() => markDone(task.step.id)}
                  onSkip={(skip) => {
                    update((s) => setStepSkipped(s, task.step.id, skip));
                    closeTask();
                  }}
                  onPath={(path) => {
                    update((s) => setInvestPath(s, path));
                    setCheer(`Lovely choice. Your ${path} modules are ready in Learn to Invest and Trade.`);
                    setOpenId("invest");
                    closeTask();
                  }}
                />
              )}
            </>
          )}
        </div>
      </Layout>
    </>
  );
}

function StageCard({
  stage,
  state,
  status,
  open,
  onOpen,
  onToggle,
  onOpenTask,
  onSkip,
}: {
  stage: JourneyStage;
  state: JourneyState;
  status: StageStatus;
  open: boolean;
  onOpen: () => void;
  onToggle: (id: string) => void;
  onOpenTask: (id: string) => void;
  onSkip: (skip: boolean) => void;
}) {
  const p = stageProgress(state, stage);
  const steps = applicableSteps(state, stage);
  const next = steps.find((s) => !isStepDone(state, s.id));
  const dark = stage.dark;
  const sub = dark ? "text-white/80" : "text-muted-foreground";

  return (
    <section
      id={`stage-${stage.id}`}
      className={`scroll-mt-20 rounded-3xl p-4 shadow-[var(--bloom-shadow)] ${dark ? "text-white" : "text-foreground"}`}
      style={{ background: stage.bg }}
    >
      <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 text-left" aria-expanded={open}>
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-card">
          <StageIcon name={stage.icon} size={42} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide ${sub}`}>
            Stage {stage.number}
            <span className={`rounded-full px-2 py-0.5 normal-case tracking-normal ${dark ? "bg-white/15" : "bg-card/80"}`}>
              {STATUS_LABEL[status]}
            </span>
          </span>
          <span className="mt-0.5 block font-serif text-xl font-semibold leading-tight">{stage.title}</span>
          <span className={`block text-sm ${sub}`}>{stage.theme}</span>
          {!p.skipped && (
            <span className={`mt-1 block text-sm ${sub}`}>
              {p.pct}% · {p.done} of {p.total} tasks{p.minutesLeft ? ` · ${minutesText(p.minutesLeft)} left` : ""}
            </span>
          )}
        </span>
        <ChevronDown className={`mt-2 h-5 w-5 shrink-0 transition-transform ${sub} ${open ? "rotate-180" : ""}`} />
      </button>

      {!p.skipped && (
        <div className={`mt-3 h-2 overflow-hidden rounded-full ${dark ? "bg-white/20" : "bg-card/70"}`} aria-hidden>
          <div className={`h-full rounded-full ${dark ? "bg-[var(--bloom-gold)]" : "bg-primary"}`} style={{ width: `${p.pct}%` }} />
        </div>
      )}

      {open && (
        <div className="mt-4 space-y-3">
          <p className={`rounded-2xl px-4 py-3 text-sm leading-snug ${dark ? "bg-white/10" : "bg-card/80"}`}>
            <strong>Pansy:</strong> {stage.intro}
          </p>

          {p.skipped ? (
            <p className="text-sm">Skipped because you have no debt right now. Your other progress and badges are safe.</p>
          ) : (
            <ul className="space-y-2">
              {steps.map((step) => {
                const done = isStepDone(state, step.id);
                const auto = AUTO_STEPS.includes(step.id);
                return (
                  <li key={step.id} className="flex items-center gap-1 rounded-2xl bg-card pr-3 text-foreground">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      aria-label={step.label}
                      disabled={auto}
                      onClick={() => onToggle(step.id)}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl disabled:cursor-default"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-md border-2 ${done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
                      >
                        {done && <Check className="h-4 w-4" />}
                      </span>
                    </button>
                    <button type="button" onClick={() => onOpenTask(step.id)} className="min-w-0 flex-1 py-2 text-left">
                      <span className={`block text-base leading-snug ${done ? "text-muted-foreground line-through" : ""}`}>
                        {step.label}
                      </span>
                      <span className="text-xs text-muted-foreground">{step.minutes} min</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {stage.paths && !p.skipped && state.investPath && (
            <p className={`text-sm ${sub}`}>
              You&apos;re on the {defaultPath(state)} path.{" "}
              <button type="button" className="min-h-[44px] underline underline-offset-2" onClick={() => onOpenTask("invest-path")}>
                Change path
              </button>
            </p>
          )}

          {!p.skipped && next && (
            <button
              type="button"
              onClick={() => onOpenTask(next.id)}
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold ${
                dark ? "bg-card text-foreground" : "bg-primary text-primary-foreground"
              }`}
            >
              Next: {next.label} <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}
          {p.complete && <p className="text-sm font-semibold">{stageCompleteMessage(stage)}</p>}

          {stage.extras && (
            <details className={`rounded-2xl px-4 py-3 ${dark ? "bg-white/10" : "bg-card/80"}`}>
              <summary className="cursor-pointer text-sm font-semibold">{stage.extras.title}</summary>
              <ul className="mt-2 space-y-2 text-sm">
                {stage.extras.items.map((x) => (
                  <li key={x.name}>
                    <strong>{x.name}.</strong> <span className={sub}>{x.body}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="flex flex-wrap gap-2">
            {stage.tools.map((t) => (
              <Link
                key={t.label}
                href={t.href}
                className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium ${dark ? "bg-white/15" : "bg-card"}`}
              >
                {t.label}
              </Link>
            ))}
          </div>

          <p className={`text-xs ${sub}`}>
            Badge: <strong>{stage.badge.title}</strong> · {stage.outcome}
          </p>

          {stage.skippable && (
            <button type="button" onClick={() => onSkip(!p.skipped)} className={`min-h-[44px] text-sm underline underline-offset-2 ${sub}`}>
              {p.skipped ? "I have debt to work on after all" : "I currently have no debt"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function TaskSheet({
  stage,
  step,
  state,
  onClose,
  onDone,
  onSkip,
  onPath,
}: {
  stage: JourneyStage;
  step: JourneyStep;
  state: JourneyState;
  onClose: () => void;
  onDone: () => void;
  onSkip: (skip: boolean) => void;
  onPath: (path: InvestPath) => void;
}) {
  const done = isStepDone(state, step.id);
  const skipped = state.skippedSteps.includes(step.id);
  const auto = AUTO_STEPS.includes(step.id);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ownPage = step.href.startsWith("/journey");

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const paths: [InvestPath, string, string][] = [
    [
      "investing",
      "Long-term investing",
      "12 modules: saving vs investing, stocks, bonds, ETFs, compound growth, fees and retirement basics.",
    ],
    ["trading", "Trading education", "16 modules: candlesticks, trends, structure, liquidity, risk and practice with pretend money."],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <StageIcon name={stage.icon} size={40} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Stage {stage.number} · {stage.title}
            </p>
            <h2 id="task-title" className="mt-1 text-2xl leading-tight text-foreground">
              {step.label}
            </h2>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" /> About {step.minutes} {step.minutes === 1 ? "minute" : "minutes"}
              {done ? " · Completed" : skipped ? " · Skipped" : ""}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step.id === "invest-path" ? (
          <div className="mt-4 space-y-3">
            <PansySays size={40} pose="explaining">
              Both paths are for learning only. You never need a broker, a deposit or a real trade here.
            </PansySays>
            {paths.map(([value, title, body]) => (
              <button
                key={value}
                type="button"
                onClick={() => onPath(value)}
                className={`w-full rounded-2xl border-2 p-4 text-left ${state.investPath === value ? "border-primary bg-accent" : "border-border bg-card"}`}
              >
                <span className="block font-semibold text-foreground">{title}</span>
                <span className="block text-sm text-muted-foreground">{body}</span>
              </button>
            ))}
          </div>
        ) : step.id === "roots-method" && stage.extras ? (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Pick the one that feels most doable. You can change it any time, and every percentage is yours to set.
            </p>
            {stage.extras.items.map((m) => (
              <div key={m.name} className="rounded-2xl bg-card p-3">
                <p className="font-semibold text-foreground">{m.name}</p>
                <p className="text-sm text-muted-foreground">{m.body}</p>
              </div>
            ))}
            <Link
              href="/budget/setup"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
            >
              Set up my budget <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          !ownPage && (
            <Link
              href={step.href}
              className="mt-5 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-4 font-semibold text-primary-foreground"
            >
              {step.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          )
        )}

        {!auto && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onDone}
              disabled={done}
              className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-primary text-sm font-semibold text-primary disabled:opacity-60"
            >
              <Check className="h-4 w-4" /> {done ? "Completed" : "Mark as done"}
            </button>
            {!done && (
              <button
                type="button"
                onClick={() => onSkip(!skipped)}
                className="h-12 rounded-full bg-secondary text-sm font-semibold text-foreground"
              >
                {skipped ? "Add it back" : "Doesn't apply to me"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

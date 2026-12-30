import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowRight, BookOpen, Check, ChevronRight, Clock, Loader2, Wrench, X } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansyPose } from "@/components/brand/PansyPose";
import { GardenPlant } from "@/components/journey/GardenPlant";
import { PansySays } from "@/components/journey/JourneyBits";
import { StageIcon } from "@/components/journey/StageIcon";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { gardenLevel } from "@/lib/dashboard/dashboard";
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
import { cheerPansy } from "@/lib/mascot/engine";
import { STAGE_POSE, checklistWindow, stageLearning, stageSegments, stagesComplete } from "@/lib/journey/view";
import { T } from "@/i18n";

const minutesText = (m: number) => (m >= 60 ? `about ${Math.round(m / 60)} hr` : `about ${m} min`);

/** The pale tile behind each stage icon in the list. In Full Bloom's own colour is deep plum, so its tile is lavender. */
const tileOf = (stage: JourneyStage) => (stage.dark ? "var(--tile-lavender)" : stage.bg);

export default function JourneyPage() {
  const router = useRouter();
  const { userId, userName, isLoggedIn, isLoading } = useSubscription();
  const { state, loaded, mode, update } = useJourney(userId);
  const [openId, setOpenId] = useState<StageId | null>(null);
  const [cheer, setCheer] = useState<string | null>(null);
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  const challenge = useMemo(() => weeklyChallenge(new Date()), []);
  const taskId = typeof router.query.task === "string" ? router.query.task : null;
  const task = taskId ? findStep(taskId) : null;
  const current = currentStage(state);

  const openTask = (id: string) =>
    void router.push({ pathname: "/journey", query: { task: id } }, undefined, { shallow: true, scroll: false });
  const closeTask = () => void router.push("/journey", undefined, { shallow: true, scroll: false });

  const showStage = (id: StageId) => {
    setOpenId(id);
    requestAnimationFrame(() => document.getElementById(`stage-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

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
    cheerPansy();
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
          <h1 className="text-center text-3xl leading-tight text-foreground sm:text-4xl"><T>My Journey with Pansy</T></h1>

          {isLoading || (isLoggedIn && !loaded) ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !isLoggedIn ? (
            <div className="space-y-4 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
              <PansySays pose="welcome"><T>Create a free account and I&apos;ll walk with you one step at a time.</T></PansySays>
              <Link
                href="/onboarding"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
              >
                <T>Start My Free Journey</T> <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <GardenBanner state={state} />

              {(cheer || !state.answers) && (
                <PansySays pose={cheer ? "celebrating" : "encouraging"}>{cheer ?? pansyMessage(state, firstName)}</PansySays>
              )}
              {!state.answers && (
                <Link
                  href="/journey/start"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
                >
                  <T>Answer 7 quick questions</T> <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <CurrentStageCard
                state={state}
                stage={current}
                onToggle={(id) => update((s) => toggleStep(s, id))}
                onOpenTask={openTask}
                onShowStage={showStage}
              />

              <section aria-labelledby="all-stages" className="space-y-2 pt-1">
                <h2 id="all-stages" className="text-3xl leading-tight text-foreground">
                  <T>All stages</T>
                </h2>
                <ol className="space-y-2">
                  {STAGES.map((stage) => (
                    <li key={stage.id}>
                      <StageRow
                        stage={stage}
                        state={state}
                        status={stageStatus(state, stage)}
                        isCurrent={current?.id === stage.id}
                        open={openId === stage.id}
                        onOpen={() => setOpenId(openId === stage.id ? null : stage.id)}
                        onToggle={(id) => update((s) => toggleStep(s, id))}
                        onOpenTask={openTask}
                        onSkip={(skip) => update((s) => setStageSkipped(s, stage.id, skip))}
                      />
                    </li>
                  ))}
                </ol>
              </section>

              <section className="rounded-3xl bg-[var(--tile-peach)] p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T>This week&apos;s challenge</T></p>
                <p className="mt-1 text-lg font-semibold text-foreground"><T>{challenge.text}</T></p>
                <button
                  type="button"
                  onClick={() => update((s) => toggleChallenge(s, challenge.key))}
                  className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold text-foreground"
                >
                  {state.challengesDone.includes(challenge.key) ? (
                    <>
                      <Check className="h-4 w-4 text-primary" /> <T>Done this week</T>
                    </>
                  ) : (
                    "Mark as done"
                  )}
                </button>
              </section>

              <section id="badges" aria-labelledby="badges-title" className="scroll-mt-20">
                <div className="flex items-end gap-3">
                  <PansyPose pose="certificate" width={64} decorative className="shrink-0" />
                  <h2 id="badges-title" className="pb-2 text-3xl leading-tight text-foreground">
                    <T>Your badges</T>
                  </h2>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {badges(state).map((b) => (
                    <div
                      key={b.key}
                      className={`flex items-center gap-2 rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)] ${b.earned ? "" : "bg-card/60"}`}
                    >
                      <StageIcon name={b.stage ? getStage(b.stage).icon : "flower"} size={32} className={b.earned ? "" : "opacity-50 grayscale"} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-tight text-foreground"><T>{b.title}</T></p>
                        <p className="text-xs leading-tight text-muted-foreground"><T>{b.earned ? "Earned" : b.description}</T></p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                {state.answers && (
                  <Link href="/journey/start" className="underline underline-offset-2">
                    <T>Retake the assessment (your ticked tasks stay)</T>
                  </Link>
                )}
                {mode === "device" && <p className="text-xs"><T>Your progress is saved on this device.</T></p>}
                <p className="text-center text-xs">
                  <T>Pansy is an AI companion for learning and planning. She is not a licensed financial adviser.</T>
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

/** Small leaf sprigs in the banner's corners, like the mockup. */
function Sprig({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 120" className={`pointer-events-none absolute ${className}`}>
      <path d="M30 118 C28 84 32 46 30 6" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path
        d="M30 92 C16 86 8 90 4 98 C14 102 24 100 30 92Z M30 70 C44 62 52 66 56 74 C46 80 36 78 30 70Z M30 48 C18 40 10 44 6 52 C16 56 24 54 30 48Z M30 28 C40 20 48 22 52 30 C44 36 36 34 30 28Z"
        fill="currentColor"
      />
    </svg>
  );
}

function GardenBanner({ state }: { state: JourneyState }) {
  const { complete, counted } = stagesComplete(state);
  const segments = stageSegments(state);
  const garden = gardenLevel(bloomFraction(state));
  return (
    <section
      aria-labelledby="garden-title"
      className="relative min-h-[164px] overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-[var(--bloom-shadow)]"
    >
      <Sprig className="-left-2 top-10 h-24 w-12 -rotate-12 text-[#B98AAE] opacity-50" />
      <Sprig className="-right-1 top-2 h-24 w-12 rotate-12 text-[#B98AAE] opacity-50" />
      <div className="relative z-10 pr-[30%]">
        <h2 id="garden-title" className="whitespace-nowrap text-[1.75rem] leading-tight sm:text-4xl">
          <T>My Bloom Garden</T>
        </h2>
        <p className="mt-1 text-base opacity-90">
          <T>{complete}</T> <T>of</T> <T>{counted}</T> <T>stages complete</T>
        </p>
        <div
          role="progressbar"
          aria-label="Journey stages complete"
          aria-valuemin={0}
          aria-valuemax={counted}
          aria-valuenow={complete}
          aria-valuetext={`${complete} of ${counted} stages complete`}
          className="mt-3 flex h-3.5 gap-[3px] overflow-hidden rounded-full"
        >
          {segments.map((s) => (
            <span key={s.id} className={`relative h-full flex-1 bg-white/25 ${s.status === "skipped" ? "opacity-40" : ""}`}>
              <span
                className="absolute inset-y-0 left-0 bg-[var(--bloom-gold)] transition-[width] duration-700"
                style={{ width: `${Math.round(s.fill * 100)}%` }}
              />
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm opacity-85">
          <T>Garden level</T> <T>{garden.level}</T> <T>of 8:</T> <T>{garden.name}</T>
        </p>
      </div>
      <div className="absolute -bottom-1 right-1 sm:right-6">
        <GardenPlant level={garden.level} size={124} />
      </div>
    </section>
  );
}

function Tick({ done }: { done: boolean }) {
  return (
    <span
      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors ${
        done ? "border-[var(--bloom-sage)] bg-[var(--bloom-sage)] text-white" : "border-foreground/70 bg-transparent"
      }`}
    >
      {done && <Check className="h-4 w-4" strokeWidth={3} />}
    </span>
  );
}

function CurrentStageCard({
  state,
  stage,
  onToggle,
  onOpenTask,
  onShowStage,
}: {
  state: JourneyState;
  stage: JourneyStage | null;
  onToggle: (id: string) => void;
  onOpenTask: (id: string) => void;
  onShowStage: (id: StageId) => void;
}) {
  if (!stage) {
    return (
      <section className="relative overflow-hidden rounded-3xl border border-[var(--bloom-gold)]/50 bg-[var(--tile-butter)] p-5 pr-[40%] shadow-[var(--bloom-shadow)]">
        <span className="inline-block rounded-full bg-[var(--bloom-gold)]/35 px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
          <T>All seven stages done</T>
        </span>
        <h2 className="mt-2 text-3xl leading-tight text-foreground"><T>You&apos;re in full bloom</T></h2>
        <p className="mt-2 text-sm text-muted-foreground"><T>Every stage is finished. Keep reviewing your plan each month.</T></p>
        <Link
          href="#badges"
          className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground"
        >
          <T>See my badges</T> <ArrowRight className="h-4 w-4" />
        </Link>
        <div className="pointer-events-none absolute bottom-0 right-0">
          <PansyPose pose="certificate" width={140} />
        </div>
      </section>
    );
  }

  const p = stageProgress(state, stage);
  const steps = checklistWindow(state, stage);
  const hit = nextStep(state);
  const next = hit && hit.stage.id === stage.id ? hit.step : applicableSteps(state, stage).find((s) => !isStepDone(state, s.id));

  return (
    <section
      aria-labelledby="current-stage"
      className="relative rounded-3xl border border-[var(--bloom-gold)]/60 bg-[var(--tile-butter)] p-5 shadow-[var(--bloom-shadow)]"
    >
      <div className="pointer-events-none absolute bottom-0 right-0 z-10 flex w-[44%] items-end justify-end sm:w-[40%]">
        <PansyPose
          key={stage.id}
          pose={STAGE_POSE[stage.id]}
          width={210}
          className="h-auto max-h-full w-auto max-w-full object-contain object-bottom drop-shadow-sm motion-safe:animate-[garden-grow_500ms_ease-out]"
        />
      </div>
      <div className="relative">
        <span className="flex items-center gap-2">
          <StageIcon name={stage.icon} size={36} className="shrink-0 sm:hidden" />
          <span className="inline-block rounded-full bg-[var(--bloom-gold)]/40 px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
            <T>Stage</T> <T>{stage.number}</T> • <T>{p.done > 0 ? "In progress" : "Up next"}</T>
          </span>
        </span>
        <h2 id="current-stage" className="mt-2 pr-[12%] text-[1.75rem] leading-tight text-foreground sm:text-3xl">
          <T>{stage.title}</T>
        </h2>
        <p className="mt-1 pr-[30%] text-sm text-muted-foreground">
          <T>{p.done}</T> <T>of</T> <T>{p.total}</T> <T>tasks</T>{p.minutesLeft ? ` · ${minutesText(p.minutesLeft)} left` : ""}
        </p>
      </div>

      <div className="relative mt-3 flex items-start gap-3 pr-[42%] sm:gap-4 sm:pr-[38%]">
        <StageIcon name={stage.icon} size={72} className="hidden shrink-0 sm:block" />
        <ul className="min-w-0 flex-1 space-y-1" aria-label={`${stage.title} tasks`}>
          {steps.map((step) => {
            const done = isStepDone(state, step.id);
            const auto = AUTO_STEPS.includes(step.id);
            return (
              <li key={step.id} className="flex items-center gap-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={step.label}
                  disabled={auto}
                  onClick={() => onToggle(step.id)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:cursor-default"
                >
                  <Tick done={done} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTask(step.id)}
                  className={`min-w-0 flex-1 py-1 text-left text-[0.95rem] leading-snug ${done ? "text-muted-foreground" : "text-foreground"}`}
                >
                  <T>{step.label}</T>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative mt-4 space-y-2 sm:pr-[38%]">
        {next && (
          <button
            type="button"
            onClick={() => onOpenTask(next.id)}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-base font-semibold text-primary-foreground shadow-sm transition-transform active:scale-[0.98] max-sm:w-[56%] max-sm:px-3 max-sm:text-[0.95rem]"
          >
            <T>{next.cta}</T> <ArrowRight className="h-5 w-5 shrink-0" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onShowStage(stage.id)}
          className="min-h-[44px] text-left text-sm font-semibold text-primary underline-offset-2 hover:underline max-sm:max-w-[56%]"
        >
          <T>See all</T> <T>{p.total}</T> <T>tasks, tools and lessons</T>
        </button>
      </div>
    </section>
  );
}

function StageRow({
  stage,
  state,
  status,
  isCurrent,
  open,
  onOpen,
  onToggle,
  onOpenTask,
  onSkip,
}: {
  stage: JourneyStage;
  state: JourneyState;
  status: StageStatus;
  isCurrent: boolean;
  open: boolean;
  onOpen: () => void;
  onToggle: (id: string) => void;
  onOpenTask: (id: string) => void;
  onSkip: (skip: boolean) => void;
}) {
  const p = stageProgress(state, stage);
  return (
    <div
      id={`stage-${stage.id}`}
      className={`scroll-mt-20 overflow-hidden rounded-2xl border transition-colors ${
        isCurrent ? "border-[var(--bloom-gold)] bg-[var(--tile-butter)]" : "border-border bg-card"
      }`}
    >
      <button type="button" onClick={onOpen} aria-expanded={open} className="flex w-full items-center gap-3 p-2 pr-4 text-left">
        <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl" style={{ background: tileOf(stage) }}>
          <StageIcon name={stage.icon} size={46} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold leading-tight text-foreground sm:text-lg">
            <T>{stage.number}</T>. <T>{stage.title}</T>
          </span>
          {!p.complete && !p.skipped && p.done > 0 && (
            <span className="block text-xs text-muted-foreground">
              <T>{p.done}</T> <T>of</T> <T>{p.total}</T> <T>tasks</T>
            </span>
          )}
          {p.skipped && <span className="block text-xs text-muted-foreground"><T>Skipped</T></span>}
        </span>
        {isCurrent && (
          <span className="shrink-0 rounded-full bg-[var(--bloom-gold)]/45 px-3 py-1 text-xs font-semibold text-foreground"><T>Current</T></span>
        )}
        {status === "completed" ? (
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bloom-sage)] text-white"
            aria-label="Completed"
          >
            <Check className="h-5 w-5" strokeWidth={3} />
          </span>
        ) : (
          <ChevronRight className={`h-5 w-5 shrink-0 text-foreground transition-transform ${open ? "rotate-90" : ""}`} aria-hidden />
        )}
      </button>
      {open && <StageDetails stage={stage} state={state} onToggle={onToggle} onOpenTask={onOpenTask} onSkip={onSkip} />}
    </div>
  );
}

function StageDetails({
  stage,
  state,
  onToggle,
  onOpenTask,
  onSkip,
}: {
  stage: JourneyStage;
  state: JourneyState;
  onToggle: (id: string) => void;
  onOpenTask: (id: string) => void;
  onSkip: (skip: boolean) => void;
}) {
  const p = stageProgress(state, stage);
  const steps = applicableSteps(state, stage);
  const next = steps.find((s) => !isStepDone(state, s.id));
  const learning = stageLearning(stage, state);

  return (
    <div className="space-y-3 border-t border-border/60 px-3 pb-4 pt-3">
      <div className="flex items-end gap-2">
        <PansyPose pose={STAGE_POSE[stage.id]} width={56} decorative className="shrink-0" />
        <p className="min-w-0 flex-1 rounded-2xl rounded-bl-md bg-[var(--bloom-ivory)] px-4 py-3 text-sm leading-snug text-foreground">
          <strong><T>Pansy:</T></strong> <T>{stage.intro}</T>
        </p>
      </div>

      {!p.skipped && (
        <div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="h-full rounded-full bg-[var(--bloom-sage)]" style={{ width: `${p.pct}%` }} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            <T>{p.pct}</T>% · <T>{p.done}</T> <T>of</T> <T>{p.total}</T> <T>tasks</T>{p.minutesLeft ? ` · ${minutesText(p.minutesLeft)} left` : ""}
          </p>
        </div>
      )}

      {p.skipped ? (
        <p className="text-sm"><T>Skipped because you have no debt right now. Your other progress and badges are safe.</T></p>
      ) : (
        <ul className="space-y-1.5">
          {steps.map((step) => {
            const done = isStepDone(state, step.id);
            const auto = AUTO_STEPS.includes(step.id);
            return (
              <li key={step.id} className="flex items-center gap-1 rounded-2xl bg-[var(--bloom-ivory)] pr-3 text-foreground">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={step.label}
                  disabled={auto}
                  onClick={() => onToggle(step.id)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl disabled:cursor-default"
                >
                  <Tick done={done} />
                </button>
                <button type="button" onClick={() => onOpenTask(step.id)} className="min-w-0 flex-1 py-2 text-left">
                  <span className={`block text-base leading-snug ${done ? "text-muted-foreground line-through" : ""}`}><T>{step.label}</T></span>
                  <span className="text-xs text-muted-foreground"><T>{step.minutes}</T> <T>min</T></span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {stage.paths && !p.skipped && state.investPath && (
        <p className="text-sm text-muted-foreground">
          <T>You&apos;re on the</T> {defaultPath(state)} <T>path.</T><T>{" "}</T>
          <button type="button" className="min-h-[44px] underline underline-offset-2" onClick={() => onOpenTask("invest-path")}>
            <T>Change path</T>
          </button>
        </p>
      )}

      {!p.skipped && next && (
        <button
          type="button"
          onClick={() => onOpenTask(next.id)}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <T>Next:</T> <T>{next.label}</T> <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      )}
      {p.complete && <p className="text-sm font-semibold text-foreground">{stageCompleteMessage(stage)}</p>}

      {stage.extras && (
        <details className="rounded-2xl bg-[var(--bloom-ivory)] px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold"><T>{stage.extras.title}</T></summary>
          <ul className="mt-2 space-y-2 text-sm">
            {stage.extras.items.map((x) => (
              <li key={x.name}>
                <strong><T>{x.name}</T>.</strong> <span className="text-muted-foreground"><T>{x.body}</T></span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <LinkGroup icon={<Wrench className="h-4 w-4" aria-hidden />} title="Tools for this stage" links={stage.tools} />
      <LinkGroup icon={<BookOpen className="h-4 w-4" aria-hidden />} title="Learn" links={learning} />

      <p className="text-xs text-muted-foreground">
        <T>Badge:</T> <strong><T>{stage.badge.title}</T></strong> · <T>{stage.outcome}</T>
      </p>

      {stage.skippable && (
        <button
          type="button"
          onClick={() => onSkip(!p.skipped)}
          className="min-h-[44px] text-sm text-muted-foreground underline underline-offset-2"
        >
          <T>{p.skipped ? "I have debt to work on after all" : "I currently have no debt"}</T>
        </button>
      )}
    </div>
  );
}

function LinkGroup({ icon, title, links }: { icon: React.ReactNode; title: string; links: { label: string; href: string }[] }) {
  if (links.length === 0) return null;
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <T>{icon}</T> <T>{title}</T>
      </p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {links.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground"
          >
            <T>{t.label}</T>
          </Link>
        ))}
      </div>
    </div>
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
              <T>Stage</T> <T>{stage.number}</T> · <T>{stage.title}</T>
            </p>
            <h2 id="task-title" className="mt-1 text-2xl leading-tight text-foreground">
              <T>{step.label}</T>
            </h2>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" /> <T>About</T> <T>{step.minutes}</T> <T>{step.minutes === 1 ? "minute" : "minutes"}</T>
              <T>{done ? " · Completed" : skipped ? " · Skipped" : ""}</T>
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
              <T>Both paths are for learning only. You never need a broker, a deposit or a real trade here.</T>
            </PansySays>
            {paths.map(([value, title, body]) => (
              <button
                key={value}
                type="button"
                onClick={() => onPath(value)}
                className={`w-full rounded-2xl border-2 p-4 text-left ${state.investPath === value ? "border-primary bg-accent" : "border-border bg-card"}`}
              >
                <span className="block font-semibold text-foreground"><T>{title}</T></span>
                <span className="block text-sm text-muted-foreground"><T>{body}</T></span>
              </button>
            ))}
          </div>
        ) : step.id === "roots-method" && stage.extras ? (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              <T>Pick the one that feels most doable. You can change it any time, and every percentage is yours to set.</T>
            </p>
            {stage.extras.items.map((m) => (
              <div key={m.name} className="rounded-2xl bg-card p-3">
                <p className="font-semibold text-foreground"><T>{m.name}</T></p>
                <p className="text-sm text-muted-foreground"><T>{m.body}</T></p>
              </div>
            ))}
            <Link
              href="/budget/setup"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
            >
              <T>Set up my budget</T> <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          !ownPage && (
            <Link
              href={step.href}
              className="mt-5 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-4 font-semibold text-primary-foreground"
            >
              <T>{step.cta}</T> <ArrowRight className="h-4 w-4" />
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
              <Check className="h-4 w-4" /> <T>{done ? "Completed" : "Mark as done"}</T>
            </button>
            {!done && (
              <button
                type="button"
                onClick={() => onSkip(!skipped)}
                className="h-12 rounded-full bg-secondary text-sm font-semibold text-foreground"
              >
                <T>{skipped ? "Add it back" : "Doesn't apply to me"}</T>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

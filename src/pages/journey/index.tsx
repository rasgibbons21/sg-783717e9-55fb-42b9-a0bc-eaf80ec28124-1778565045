import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { BloomFlower, PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { TINT_BG } from "@/config/homeBlocks";
import { useSubscription } from "@/contexts/SubscriptionContext";
import {
  badges,
  bloomFraction,
  completedStages,
  currentStage,
  isStageSkipped,
  pansyMessage,
  setStageSkipped,
  stageProgress,
  toggleChallenge,
  toggleStep,
  weeklyChallenge,
} from "@/lib/journey/logic";
import { STAGES, type JourneyStage, type StageId } from "@/lib/journey/stages";
import { useJourney } from "@/lib/journey/useJourney";

export default function JourneyPage() {
  const { userId, userName, isLoggedIn, isLoading } = useSubscription();
  const { state, loaded, mode, update } = useJourney(userId);
  const [openId, setOpenId] = useState<StageId | null>(null);
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  const challenge = useMemo(() => weeklyChallenge(new Date()), []);

  const current = currentStage(state);
  const expanded = openId ?? current?.id ?? null;
  const stagesDone = completedStages(state);

  return (
    <>
      <SEO title="My Journey - She Blooms Wealth" description="Your step-by-step money journey with Pansy." />
      <Layout>
        <div className="mx-auto max-w-xl space-y-5 px-4 py-6">
          <h1 className="text-3xl leading-tight text-foreground">Your journey with Pansy</h1>

          {isLoading || (isLoggedIn && !loaded) ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !isLoggedIn ? (
            <div className="space-y-4 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
              <PansySays>Create a free account and I'll walk with you one step at a time.</PansySays>
              <Link
                href="/onboarding"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
              >
                Start my journey <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <PansySays>{pansyMessage(state, firstName)}</PansySays>

              {!state.answers && (
                <Link
                  href="/journey/start"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
                >
                  Answer 6 quick questions <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <div className="flex items-center gap-4 rounded-3xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                <BloomFlower fraction={bloomFraction(state)} size={84} />
                <div className="min-w-0 flex-1">
                  <ProgressBar value={bloomFraction(state)} label={`${stagesDone} of ${STAGES.length} stages complete`} />
                  <p className="mt-2 text-sm text-muted-foreground">Your flower opens a little with every step.</p>
                </div>
              </div>

              <div className="space-y-3">
                {STAGES.map((stage) => (
                  <StageCard
                    key={stage.id}
                    stage={stage}
                    isCurrent={current?.id === stage.id}
                    open={expanded === stage.id}
                    onOpen={() => setOpenId(expanded === stage.id ? null : stage.id)}
                    state={state}
                    onToggle={(stepId) => update((s) => toggleStep(s, stepId))}
                    onSkip={(skip) => update((s) => setStageSkipped(s, stage.id, skip))}
                  />
                ))}
              </div>

              <section className="rounded-3xl p-5" style={{ background: TINT_BG.peach }}>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">This week's challenge</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{challenge.text}</p>
                <button
                  type="button"
                  onClick={() => update((s) => toggleChallenge(s, challenge.key))}
                  className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold text-foreground"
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
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {badges(state).map((b) => (
                    <div
                      key={b.key}
                      className={`rounded-2xl bg-card p-3 text-center shadow-[var(--bloom-shadow)] ${b.earned ? "" : "opacity-40 grayscale"}`}
                      title={b.description}
                    >
                      <div className="text-2xl" aria-hidden>
                        {b.emoji}
                      </div>
                      <p className="mt-1 text-xs font-semibold leading-tight text-foreground">{b.title}</p>
                      <p className="sr-only">{b.earned ? "Earned" : "Not earned yet"}: {b.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              {state.answers && (
                <Link href="/journey/start" className="block text-center text-sm text-muted-foreground underline underline-offset-2">
                  Answer Pansy's questions again
                </Link>
              )}
              {mode === "device" && (
                <p className="text-center text-xs text-muted-foreground">Your progress is saved on this device.</p>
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
  isCurrent,
  open,
  onOpen,
  state,
  onToggle,
  onSkip,
}: {
  stage: JourneyStage;
  isCurrent: boolean;
  open: boolean;
  onOpen: () => void;
  state: Parameters<typeof stageProgress>[0];
  onToggle: (stepId: string) => void;
  onSkip: (skip: boolean) => void;
}) {
  const progress = stageProgress(state, stage);
  const skipped = isStageSkipped(state, stage);
  const next = stage.steps.find((s) => !state.doneSteps.includes(s.id));

  return (
    <section className="rounded-3xl p-4" style={{ background: TINT_BG[stage.tint] }}>
      <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 text-left" aria-expanded={open}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-xl" aria-hidden>
          {progress.complete ? "✅" : stage.emoji}
        </span>
        <span className="min-w-0 flex-1">
          {isCurrent && (
            <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Stage {stage.number} • Start here
            </span>
          )}
          <span className="block text-lg font-semibold leading-tight text-foreground">
            {isCurrent ? stage.title : `${stage.number}. ${stage.title}`}
          </span>
          <span className="block text-sm text-muted-foreground">
            {skipped ? "Skipped, you're debt-free" : `${stage.short} · ${progress.done} of ${progress.total}`}
          </span>
        </span>
        <ChevronDown className={`mt-2 h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-foreground">{stage.tip}</p>
          {!skipped &&
            stage.steps.map((step) => {
              const done = state.doneSteps.includes(step.id);
              return (
                <div key={step.id} className="flex items-center gap-3 rounded-2xl bg-card/80 px-3 py-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={step.label}
                    onClick={() => onToggle(step.id)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"
                    }`}
                  >
                    {done && <Check className="h-4 w-4" />}
                  </button>
                  <Link href={step.href} className={`min-w-0 flex-1 text-base ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                    {step.label}
                  </Link>
                </div>
              );
            })}
          {!skipped && next && (
            <Link
              href={next.href}
              className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              {next.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {!skipped && !next && <p className="text-sm font-semibold text-foreground">Stage complete. Beautiful work! 🌸</p>}
          {stage.skippable && (
            <button type="button" onClick={() => onSkip(!skipped)} className="text-sm text-muted-foreground underline underline-offset-2">
              {skipped ? "I have debt to work on after all" : "I'm debt-free, skip this stage"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

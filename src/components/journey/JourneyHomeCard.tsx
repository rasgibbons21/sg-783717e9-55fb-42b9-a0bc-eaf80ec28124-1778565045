import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BloomFlower, PansyAvatar, ProgressBar } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { bloomFraction, completedStages, hasStarted, nextStep, pansyMessage } from "@/lib/journey/logic";
import { STAGES } from "@/lib/journey/stages";
import { useJourney } from "@/lib/journey/useJourney";

/** The My Journey card at the top of the signed-in home page. */
export function JourneyHomeCard() {
  const { userId, userName } = useSubscription();
  const { state, loaded } = useJourney(userId);
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  if (!loaded) return <div className="h-40 animate-pulse rounded-3xl bg-card" aria-hidden />;

  const started = hasStarted(state);
  const stagesDone = completedStages(state);
  const next = nextStep(state);
  const href = state.answers ? "/journey" : "/journey/start";

  return (
    <section className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-[var(--bloom-shadow)]">
      <div className="flex items-start gap-3">
        <PansyAvatar size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-80">My journey</p>
          <p className="mt-1 text-base leading-snug">{pansyMessage(state, firstName)}</p>
        </div>
        {started && <BloomFlower fraction={bloomFraction(state)} size={48} />}
      </div>
      {started && (
        <div className="mt-4 rounded-2xl bg-card p-3 text-foreground">
          <ProgressBar value={bloomFraction(state)} label={`${stagesDone} of ${STAGES.length} stages complete`} />
          {next && (
            <p className="mt-1 text-sm text-foreground">
              Next: {next.stage.emoji} {next.step.label}
            </p>
          )}
        </div>
      )}
      <Link
        href={href}
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-card font-semibold text-foreground"
      >
        {started ? "Continue my journey" : "Start my journey"} <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}

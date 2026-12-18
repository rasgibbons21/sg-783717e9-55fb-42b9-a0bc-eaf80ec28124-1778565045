import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { BloomFlower, PansyAvatar } from "@/components/journey/JourneyBits";
import { StageIcon } from "@/components/journey/StageIcon";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { bloomFraction, hasStarted, nextStep, pansyMessage, stageProgress, type JourneyState } from "@/lib/journey/logic";
import { STAGES } from "@/lib/journey/stages";
import { useJourney } from "@/lib/journey/useJourney";
import { T } from "@/i18n";

/** The Continue My Journey card at the top of the signed-in home page. It always opens the exact next task. */
export function JourneyHomeCard() {
  const { userId, userName } = useSubscription();
  const { state, loaded } = useJourney(userId);
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  return <JourneyHomeCardView state={state} loaded={loaded} firstName={firstName} />;
}

/** The same card, for a page that already holds her journey. */
export function JourneyHomeCardView({ state, loaded, firstName }: { state: JourneyState; loaded: boolean; firstName: string | null }) {
  if (!loaded) return <div className="h-40 animate-pulse rounded-3xl bg-card" aria-hidden />;

  const started = hasStarted(state);
  const next = nextStep(state);
  const p = next ? stageProgress(state, next.stage) : null;
  const href = !state.answers ? "/journey/start" : next ? `/journey?task=${next.step.id}` : "/journey";

  return (
    <section className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-[var(--bloom-shadow)]">
      <div className="flex items-start gap-3">
        <PansyAvatar size={52} pose="encouraging" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-80"><T>{started ? "Continue my journey" : "My journey"}</T></p>
          <p className="mt-1 text-base leading-snug">{pansyMessage(state, firstName)}</p>
        </div>
        {started && <BloomFlower fraction={bloomFraction(state)} size={48} />}
      </div>
      {started && next && p && (
        <div className="mt-4 rounded-2xl bg-card p-4 text-foreground">
          <div className="flex items-center gap-3">
            <StageIcon name={next.stage.icon} size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <T>Stage</T> <T>{next.stage.number}</T> <T>of</T> <T>{STAGES.length}</T>
              </p>
              <p className="font-serif text-lg font-semibold leading-tight"><T>{next.stage.title}</T></p>
            </div>
            <span className="text-sm font-semibold text-primary"><T>{p.pct}</T>%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
            <div className="h-full rounded-full bg-primary" style={{ width: `${p.pct}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            <T>You&apos;ve completed</T> <T>{p.done}</T> <T>of</T> <T>{p.total}</T> <T>steps.</T>
          </p>
          <p className="mt-1 text-sm">
            <strong><T>Next:</T></strong> <T>{next.step.label}</T>
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> <T>About</T> <T>{next.step.minutes}</T> <T>{next.step.minutes === 1 ? "minute" : "minutes"}</T>
          </p>
        </div>
      )}
      <Link
        href={href}
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-card font-semibold text-foreground"
      >
        <T>{!state.answers ? "Start My Journey" : next ? "Continue My Journey" : "See my journey"}</T> <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}

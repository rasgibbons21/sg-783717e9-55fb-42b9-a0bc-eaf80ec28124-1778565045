import Link from "next/link";
import { Clock } from "lucide-react";
import { PansyAvatar } from "@/components/journey/JourneyBits";
import { StageIcon } from "@/components/journey/StageIcon";
import { hasStarted, nextStep, pansyMessage, stageProgress, type JourneyState } from "@/lib/journey/logic";
import { STAGES } from "@/lib/journey/stages";
import { T } from "@/i18n";

/** Continue My Journey on the signed-in home. It always opens the exact next task. */
export function JourneyHomeCardView({ state, loaded, firstName }: { state: JourneyState; loaded: boolean; firstName: string | null }) {
  if (!loaded) return <div className="h-40 animate-pulse rounded-3xl bg-card" aria-hidden />;

  const started = hasStarted(state);
  const next = nextStep(state);
  const p = next ? stageProgress(state, next.stage) : null;
  const href = !state.answers ? "/journey/start" : next ? `/journey?task=${next.step.id}` : "/journey";

  return (
    <section aria-label="My journey" className="rounded-3xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <PansyAvatar size={44} pose="encouraging" />
        <p className="min-w-0 flex-1 text-base leading-snug text-foreground">{pansyMessage(state, firstName)}</p>
      </div>
      {started && next && p && (
        <div className="mt-4">
          <div className="flex items-center gap-3">
            <StageIcon name={next.stage.icon} size={36} />
            <p className="min-w-0 flex-1 text-sm text-muted-foreground">
              <T>Stage</T> <T>{next.stage.number}</T> <T>of</T> <T>{STAGES.length}</T>
              <strong className="block text-base text-foreground">
                <T>{next.stage.title}</T>
              </strong>
            </p>
            <span className="font-bold tabular-nums text-primary">{p.pct}%</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
            <div className="h-full rounded-full bg-primary" style={{ width: `${p.pct}%` }} />
          </div>
          <p className="mt-3 text-sm text-foreground">
            <strong>
              <T>Next:</T>
            </strong>{" "}
            <T>{next.step.label}</T>
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden /> <T>About</T> <T>{next.step.minutes}</T>{" "}
            <T>{next.step.minutes === 1 ? "minute" : "minutes"}</T>
          </p>
        </div>
      )}
      <Link href={href} className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-secondary font-semibold text-primary">
        <T>{!state.answers ? "Start My Journey" : next ? "Continue My Journey" : "See my journey"}</T>
      </Link>
    </section>
  );
}

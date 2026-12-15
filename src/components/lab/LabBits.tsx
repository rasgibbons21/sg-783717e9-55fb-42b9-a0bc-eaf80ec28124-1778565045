import { Sprout } from "lucide-react";
import { MILESTONES, reachedMilestones, type LabProject } from "@/lib/lab/model";

/** Shown while saved projects load from the device. */
export function SeedLoader() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-center">
      <Sprout className="h-10 w-10 text-primary motion-safe:animate-bounce" aria-hidden />
      <p className="font-serif text-lg">Great ideas begin with a seed.</p>
    </div>
  );
}

export function MilestoneTrail({ project, compact = false }: { project: LabProject; compact?: boolean }) {
  const got = reachedMilestones(project);
  const next = MILESTONES.find((m) => !got.has(m.id));
  return (
    <div>
      <ol className="flex flex-wrap gap-1.5" aria-label="Milestones">
        {MILESTONES.map((m) => (
          <li
            key={m.id}
            title={m.hint}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${got.has(m.id) ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
          >
            {got.has(m.id) ? "✓ " : ""}
            {m.name}
          </li>
        ))}
      </ol>
      {!compact && next && <p className="mt-2 text-sm text-muted-foreground">Next: {next.hint.toLowerCase()} to reach {next.name}.</p>}
      {!compact && !next && <p className="mt-2 text-sm font-semibold text-primary">You reached every milestone. Well done!</p>}
    </div>
  );
}

export function RatingPicker({ label, value, onChange, low, high }: { label: string; value: number | null; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">{low}</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            onClick={() => onChange(n)}
            className={`h-9 w-9 rounded-full border text-sm font-semibold ${value === n ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
          >
            {n}
          </button>
        ))}
        <span className="text-xs text-muted-foreground">{high}</span>
      </div>
    </fieldset>
  );
}

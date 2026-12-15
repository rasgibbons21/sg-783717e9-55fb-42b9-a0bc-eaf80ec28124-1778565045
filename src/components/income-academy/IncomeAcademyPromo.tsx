import Link from "next/link";
import { PansyPose } from "@/components/brand/PansyPose";
import { PROMO_PATHWAYS, PROMO_TOTAL } from "@/data/income-academy/promo";

/** The Income Academy invitation used on the homepage and the Learn page. */
export function IncomeAcademyPromo({ compact = false }: { compact?: boolean }) {
  const sample = PROMO_PATHWAYS.slice(0, compact ? 4 : 6);
  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[var(--tile-lavender)] p-6 sm:p-8">
      <div className="flex flex-col items-center gap-6 md:flex-row">
        <div className="flex-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">SheBlooms Income Academy</p>
          <h2 className={`mt-1 font-serif font-semibold leading-tight text-foreground ${compact ? "text-2xl" : "text-3xl md:text-4xl"}`}>
            Your skills could become your next income stream.
          </h2>
          <p className="mt-2 text-muted-foreground">Discover practical ways to earn additional income, develop valuable skills and build something of your own.</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Some of the 18 pathways">
            {sample.map((c) => (
              <li key={c} className="rounded-full bg-card px-3 py-1 text-sm">
                {c}
              </li>
            ))}
            <li className="rounded-full bg-card px-3 py-1 text-sm text-muted-foreground">and {PROMO_TOTAL - sample.length} more</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/income-academy/finder" className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
              Find My Side Hustle
            </Link>
            <Link href="/income-academy#explore" className="rounded-full border border-primary bg-card px-5 py-3 font-semibold text-primary">
              Explore All Opportunities
            </Link>
          </div>
        </div>
        {!compact && <PansyPose pose="laptop" width={200} className="shrink-0" />}
      </div>
    </div>
  );
}

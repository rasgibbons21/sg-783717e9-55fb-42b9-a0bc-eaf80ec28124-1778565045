import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WORK_FROM_HOME } from "@/data/work-from-home";
import { T } from "@/i18n";

/** A grid of work-from-home tutorial blocks. `limit` shows only the first few, with a link to the rest. */
export function WorkFromHomeBlocks({ limit }: { limit?: number }) {
  const tutorials = limit ? WORK_FROM_HOME.slice(0, limit) : WORK_FROM_HOME;

  return (
    <section aria-labelledby="work-from-home-heading">
      {limit && (
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="work-from-home-heading" className="text-xl font-semibold text-foreground">
            <T>Work-from-home tutorials</T>
          </h2>
          <Link href="/work-from-home" className="flex items-center gap-1 text-sm font-semibold text-primary">
            <T>See all</T> <T>{WORK_FROM_HOME.length}</T>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tutorials.map(({ slug, title, blurb, icon: Icon, minutes }) => (
          <Link
            key={slug}
            href={`/work-from-home/${slug}`}
            className="flex flex-col rounded-2xl border border-border bg-card p-4 transition-transform active:scale-[0.98]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="mt-3 font-semibold leading-snug text-foreground"><T>{title}</T></span>
            <span className="mt-1 line-clamp-2 text-sm text-muted-foreground"><T>{blurb}</T></span>
            <span className="mt-auto pt-3 text-xs text-muted-foreground"><T>{minutes}</T> <T>min read</T></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

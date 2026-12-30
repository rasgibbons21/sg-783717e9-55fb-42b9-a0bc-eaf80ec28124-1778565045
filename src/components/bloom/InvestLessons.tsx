import Link from "next/link";
import { Award, Check } from "lucide-react";
import { LEARNING_PATHS, pathLessons } from "@/data/lessons-stocks";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { cn } from "@/lib/utils";

const INVESTING = LEARNING_PATHS.find((path) => path.id === "investing")!;

/** The twelve lessons of Bloom Invest, in order. */
export const INVEST_LESSONS = pathLessons(INVESTING);
export const INVEST_MINUTES = INVEST_LESSONS.reduce((sum, lesson) => sum + lesson.minutes, 0);

export const lessonHref = (slug: string) => `/lessons/${slug}?path=investing`;

/** Her progress through the twelve lessons, the next one to open and the certificate at the end. */
export function InvestLessons({ compact = false }: { compact?: boolean }) {
  const { isLoggedIn } = useSubscription();
  const { completed, loading } = useLearningProgress();
  const done = new Set(completed);
  const finished = INVEST_LESSONS.filter((lesson) => done.has(lesson.slug)).length;
  const next = INVEST_LESSONS.find((lesson) => !done.has(lesson.slug));
  const allDone = finished === INVEST_LESSONS.length;
  const showProgress = isLoggedIn && !loading;

  return (
    <div>
      {showProgress && (
        <div className="mb-6 rounded-[20px] border border-[var(--bloom-line)] bg-white p-5">
          <p className="text-[15px] font-semibold text-[var(--bloom-quiet)]">
            {finished} of {INVEST_LESSONS.length} lessons finished
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bloom-lilac)]" aria-hidden>
            <span className="block h-full rounded-full bg-[var(--bloom-plum)]" style={{ width: `${Math.round((finished / INVEST_LESSONS.length) * 100)}%` }} />
          </div>
          {allDone ? (
            <Link href="/certificates" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bloom-cta px-5 text-[15px] font-bold">
              <Award className="h-4 w-4" aria-hidden="true" /> Get your certificate
            </Link>
          ) : (
            next && (
              <Link href={lessonHref(next.slug)} className="mt-4 inline-flex h-11 items-center rounded-full bloom-cta px-5 text-[15px] font-bold">
                {finished === 0 ? "Start lesson 1" : `Carry on: ${next.title}`}
              </Link>
            )
          )}
        </div>
      )}

      <ol className={cn("grid gap-x-10", !compact && "md:grid-cols-2")}>
        {INVEST_LESSONS.map((lesson, i) => {
          const isDone = showProgress && done.has(lesson.slug);
          return (
            <li key={lesson.slug} className="border-b border-[var(--bloom-line)]">
              <Link href={lessonHref(lesson.slug)} className="group flex items-start gap-4 py-4">
                <span
                  className={cn(
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-bold",
                    isDone ? "bg-[var(--bloom-plum)] text-white" : "bg-[var(--bloom-lilac)] text-[var(--bloom-ink)]",
                  )}
                >
                  {isDone ? <Check className="h-4 w-4" aria-label="Finished" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-[19px] leading-[25px] group-hover:text-[var(--bloom-plum)]">{lesson.title}</span>
                  <span className="mt-0.5 block text-[15px] leading-[22px] text-[var(--bloom-quiet)]">
                    {lesson.subtitle} · {lesson.minutes} min
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

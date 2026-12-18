import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Award, BookOpen } from "lucide-react";
import { ProgressLine } from "@/components/ProgressLine";
import { motion } from "framer-motion";
import { Check, Clock } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { RiskNote } from "@/components/RiskNote";
import { WorkFromHomeBlocks } from "@/components/home/WorkFromHomeBlocks";
import { IncomeAcademyPromo } from "@/components/income-academy/IncomeAcademyPromo";
import { ALL_LESSONS, LEARNING_PATHS, MODULES, allLessonSlugs, firstIncomplete, lessonsInModule, pathLessons, type LearningPath } from "@/data/lessons-stocks";
import type { Lesson } from "@/data/lessons-stocks/types";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { cn } from "@/lib/utils";
import { T } from "@/i18n";

function LessonRow({ lesson, isDone, isNext, pathId }: { lesson: Lesson; isDone: boolean; isNext: boolean; pathId?: string }) {
  return (
    <motion.div whileTap={{ scale: 0.98 }}>
      <Link
        href={pathId ? `/lessons/${lesson.slug}?path=${pathId}` : `/lessons/${lesson.slug}`}
        className={cn("flex items-center gap-3 rounded-2xl border border-border bg-card p-4", isNext && "border-primary shadow-[var(--bloom-shadow)]")}
      >
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", isDone ? "bg-primary text-primary-foreground" : "bg-accent text-foreground")}>
          {isDone ? <Check className="h-5 w-5" aria-label="Finished" /> : <Clock className="h-4 w-4" aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-foreground"><T>{lesson.title}</T></span>
          <span className="block text-sm text-muted-foreground">
            <T>{isNext ? "Up next · " : ""}</T>
            <T>{lesson.minutes}</T> <T>min</T>
          </span>
        </span>
      </Link>
    </motion.div>
  );
}

/** Lessons finished, quizzes passed and paths complete, all read from her saved lesson records. */
function ProgressSummary({ done, quizzes }: { done: Set<string>; quizzes: number }) {
  const lessonsDone = allLessonSlugs().filter((slug) => done.has(slug)).length;
  const pathsDone = LEARNING_PATHS.filter((path) => path.slugs.length > 0 && path.slugs.every((slug) => done.has(slug))).length;
  const stats = [
    { label: "Lessons finished", value: lessonsDone },
    { label: "Lesson tests passed", value: quizzes },
    { label: "Paths complete", value: pathsDone },
  ];
  return (
    <section aria-label="Your learning progress" className="mt-6 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
      <h2 className="text-lg font-semibold text-foreground"><T>Your learning so far</T></h2>
      <div className="mt-3 grid grid-cols-3 gap-3 text-center">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-secondary p-3">
            <p className="font-serif text-2xl text-foreground"><T>{stat.value}</T></p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground"><T>{stat.label}</T></p>
          </div>
        ))}
      </div>
      <Link href="/certificates" className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-primary px-4 text-sm font-semibold text-foreground">
        <Award className="h-4 w-4" aria-hidden="true" /> <T>My certificates</T>
      </Link>
    </section>
  );
}

function PathView({ path, done }: { path: LearningPath; done: Set<string> }) {
  const lessons = pathLessons(path);
  const next = lessons.find((lesson) => !done.has(lesson.slug));
  const finished = lessons.filter((lesson) => done.has(lesson.slug)).length;
  return (
    <section aria-labelledby={`path-${path.id}`} className="mt-6">
      <h2 id={`path-${path.id}`} className="text-2xl font-semibold text-foreground"><T>{path.title}</T></h2>
      <p className="mt-1 text-base text-muted-foreground"><T>{path.subtitle}</T></p>
      <div className="mt-3">
        <ProgressLine done={finished} total={lessons.length} label={`${path.title} lessons finished`} />
      </div>
      <div className="mt-4 space-y-2">
        {lessons.map((lesson) => (
          <LessonRow key={lesson.slug} lesson={lesson} isDone={done.has(lesson.slug)} isNext={next?.slug === lesson.slug} pathId={path.id} />
        ))}
      </div>
      {lessons.length > 0 && finished === lessons.length && (path.id === "investing" || path.id === "trading") && (
        <Link href="/certificates" className="mt-4 flex items-center gap-3 rounded-3xl bg-accent/60 p-5">
          <Award className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <span className="block font-semibold text-foreground"><T>You&apos;ve finished this path</T></span>
            <span className="block text-sm text-muted-foreground"><T>Your certificate of completion is ready on the certificates page.</T></span>
          </span>
        </Link>
      )}
    </section>
  );
}

export default function LessonsPage() {
  const { completed, quizzes } = useLearningProgress();
  const done = new Set(completed);
  const nextUp = firstIncomplete(completed);
  const finishedCount = ALL_LESSONS.filter((lesson) => done.has(lesson.slug)).length;
  const [pathId, setPathId] = useState<LearningPath["id"]>("investing");
  const router = useRouter();
  // A Home block can open a path directly, such as /lessons?path=beginner for Investing.
  useEffect(() => {
    const wanted = router.query.path;
    if (typeof wanted === "string" && LEARNING_PATHS.some((p) => p.id === wanted)) setPathId(wanted as LearningPath["id"]);
  }, [router.query.path]);
  const activePath = LEARNING_PATHS.find((path) => path.id === pathId) ?? LEARNING_PATHS[0];

  return (
    <>
      <SEO title="Academy - She Blooms Wealth" description="Learn stock analysis with free, interactive chart lessons, from candles to fair value gaps." />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <div className="relative overflow-hidden rounded-3xl bg-secondary p-6">
            <p className="text-sm font-semibold text-muted-foreground"><T>Bloom Academy</T></p>
            <h1 className="mt-1 max-w-[80%] text-3xl font-semibold leading-tight text-foreground"><T>Pick a path and learn at your own pace</T></h1>
            <p className="mt-2 text-base text-muted-foreground"><T>Short lessons with a quick test at the end. Your progress is saved.</T></p>
            <Link href="/glossary" className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-primary px-4 text-sm font-semibold text-foreground">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> <T>Glossary</T>
            </Link>
          </div>

          <ProgressSummary done={done} quizzes={quizzes.length} />

          <div className="mt-8" role="tablist" aria-label="Learning paths">
            <div className="flex flex-wrap gap-2">
              {LEARNING_PATHS.map((path) => (
                <button
                  key={path.id}
                  role="tab"
                  aria-selected={path.id === pathId}
                  onClick={() => setPathId(path.id)}
                  className={cn("h-10 rounded-full px-4 text-sm font-semibold", path.id === pathId ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground")}
                >
                  <T>{path.short ?? path.title}</T>
                </button>
              ))}
            </div>
          </div>

          {activePath.id !== "chart" ? (
            <PathView path={activePath} done={done} />
          ) : (
            <div className="mt-6 space-y-8">
              <p className="text-base text-muted-foreground">
                <T>{finishedCount}</T> <T>of</T> <T>{ALL_LESSONS.length}</T> <T>chart lessons finished. Finish them all for your certificate.</T>
              </p>
              {MODULES.map((mod) => (
                <section key={mod.id} aria-labelledby={`module-${mod.id}`}>
                  <p className="text-sm font-semibold text-muted-foreground"><T>Module</T> <T>{mod.number}</T></p>
                  <h2 id={`module-${mod.id}`} className="text-2xl font-semibold text-foreground"><T>{mod.title}</T></h2>
                  <p className="mt-1 text-base text-muted-foreground"><T>{mod.subtitle}</T></p>
                  <div className="mt-3 space-y-2">
                    {lessonsInModule(mod.id).map((lesson) => (
                      <LessonRow key={lesson.slug} lesson={lesson} isDone={done.has(lesson.slug)} isNext={nextUp?.slug === lesson.slug} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {activePath.id === "chart" && finishedCount === ALL_LESSONS.length && (
            <div className="mt-8 rounded-3xl bg-accent/60 p-5">
              <h2 className="text-xl font-semibold text-foreground"><T>You&apos;ve finished every lesson</T></h2>
              <p className="mt-1 text-base text-muted-foreground"><T>Keep sharpening your process in Practice, or see where to practise for real when you feel ready.</T></p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/certificates" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><T>My certificate</T></Link>
                <Link href="/practice" className="rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary"><T>Go to Practice</T></Link>
                <Link href="/brokers" className="rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary"><T>Where to practise for real</T></Link>
              </div>
            </div>
          )}

          <div className="mt-10">
            <IncomeAcademyPromo compact />
          </div>

          <div className="mt-10">
            <WorkFromHomeBlocks limit={4} />
          </div>

          <div className="mt-8">
            <RiskNote />
          </div>
        </div>
      </Layout>
    </>
  );
}

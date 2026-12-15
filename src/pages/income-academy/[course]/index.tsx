import Link from "next/link";
import { ArrowLeft, Award, BookOpenCheck, Check, ClipboardList, Clock, Coins, FileText } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { COURSE_ICON, ToolLink } from "@/components/income-academy/AcademyBits";
import { TINT_BG } from "@/config/homeBlocks";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { formatCost, getCourse } from "@/data/income-academy";
import { coursePercent, isCourseComplete, nextLessonSlug, readyForAssessment, toggleSaved } from "@/lib/income-academy/progress";
import { useIncomeAcademy } from "@/lib/income-academy/useIncomeAcademy";
import { courseStaticPaths, courseStaticProps } from "@/lib/income-academy/paths";

export const getStaticPaths = courseStaticPaths;
export const getStaticProps = courseStaticProps;

export default function CoursePage({ slug }: { slug: string }) {
  const course = getCourse(slug)!;
  const { userId } = useSubscription();
  const { state, update } = useIncomeAcademy(userId);
  const p = state.courses[slug];
  const done = new Set(p?.lessons ?? []);
  const pct = coursePercent(state, slug);
  const nxt = nextLessonSlug(state, slug);
  const complete = isCourseComplete(state, slug);
  const ready = readyForAssessment(state, slug);

  const startHref = nxt ? `/income-academy/${slug}/${nxt}` : `/income-academy/${slug}/assessment`;
  const startLabel = complete ? "Review the lessons" : !p?.lessons.length ? "Start the course" : nxt ? "Continue" : "Take the final assessment";

  return (
    <>
      <SEO title={`${course.title} course`} description={course.blurb} />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <Link href="/income-academy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Income Academy
          </Link>

          <header className="mt-3 rounded-3xl p-5 sm:p-6" style={{ background: TINT_BG[course.tint] }}>
            <div className="flex items-start gap-4">
              <BloomIcon name={COURSE_ICON[slug] ?? "side-hustles"} size={64} />
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {course.flagship ? "Flagship course" : `Pathway ${course.number}`} · {course.difficulty}
                </p>
                <h1 className="font-serif text-3xl font-semibold leading-tight">{course.title}</h1>
              </div>
            </div>
            <p className="mt-3">{course.description}</p>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-primary" aria-hidden />
                <dt className="sr-only">Startup cost</dt>
                <dd>{formatCost(course)} to start</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" aria-hidden />
                <dt className="sr-only">Time</dt>
                <dd>About {course.hours} hours</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <BookOpenCheck className="h-4 w-4 text-primary" aria-hidden />
                <dt className="sr-only">Lessons</dt>
                <dd>{course.lessons.length} lessons and a final assessment</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-muted-foreground">Startup cost assumes: {course.startupCost.assumes}</p>
            {pct > 0 && (
              <div className="mt-4">
                <ProgressBar value={pct / 100} label={`${pct}% complete`} />
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={complete ? `/income-academy/${slug}/${course.lessons[0].slug}` : startHref} className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
                {startLabel}
              </Link>
              {complete && (
                <Link href={`/income-academy/${slug}/certificate`} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-5 py-2.5 font-semibold text-primary">
                  <Award className="h-4 w-4" aria-hidden /> View my certificate
                </Link>
              )}
              <button type="button" onClick={() => update((s) => toggleSaved(s, slug))} aria-pressed={!!p?.saved} className="rounded-full px-4 py-2.5 font-semibold text-primary">
                {p?.saved ? "Saved" : "Save for later"}
              </button>
            </div>
          </header>

          <section aria-labelledby="lessons" className="mt-8">
            <h2 id="lessons" className="font-serif text-2xl font-semibold">
              Lessons
            </h2>
            <ol className="mt-3 space-y-2">
              {course.lessons.map((l, i) => {
                const isDone = done.has(l.slug);
                const isNext = l.slug === nxt;
                return (
                  <li key={l.slug}>
                    <Link
                      href={`/income-academy/${slug}/${l.slug}`}
                      className={`flex items-center gap-3 rounded-2xl border bg-card p-4 ${isNext ? "border-primary shadow-[var(--bloom-shadow)]" : "border-border"}`}
                    >
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${isDone ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                        {isDone ? <Check className="h-5 w-5" aria-label="Finished" /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{l.title}</span>
                        <span className="block text-sm text-muted-foreground">
                          {isNext ? "Up next · " : ""}
                          {l.minutes} min
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href={`/income-academy/${slug}/assessment`}
                  className={`flex items-center gap-3 rounded-2xl border bg-card p-4 ${ready && !complete ? "border-primary shadow-[var(--bloom-shadow)]" : "border-border"}`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${p?.assessment?.passed ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    <Award className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">Final assessment</span>
                    <span className="block text-sm text-muted-foreground">
                      {p?.assessment
                        ? `Best score ${p.assessment.score} of ${p.assessment.total}${p.assessment.passed ? " · passed" : ""}`
                        : `${course.lessons.length} questions · 70% to pass`}
                    </span>
                  </span>
                </Link>
              </li>
            </ol>
          </section>

          <section aria-labelledby="practical" className="mt-8 grid gap-3 sm:grid-cols-2">
            <h2 id="practical" className="sr-only">
              Practical resources
            </h2>
            <ToolLink course={course} />
            <Link href={`/income-academy/${slug}/workbook`} className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] hover:ring-2 hover:ring-primary/30">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary">
                <FileText className="h-5 w-5 text-primary" aria-hidden />
              </span>
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Workbook</span>
                <span className="block font-semibold">Assignments, checklist and project, ready to print</span>
              </span>
            </Link>
          </section>

          <section aria-labelledby="checklist" className="mt-8">
            <h2 id="checklist" className="flex items-center gap-2 font-serif text-2xl font-semibold">
              <ClipboardList className="h-6 w-6 text-primary" aria-hidden /> Startup checklist
            </h2>
            <ul className="mt-3 space-y-2">
              {course.checklist.map((item) => (
                <li key={item} className="flex gap-2 rounded-xl bg-card p-3 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recommended" className="mt-8">
            <h2 id="recommended" className="font-serif text-2xl font-semibold">
              Recommended tools
            </h2>
            <p className="text-sm text-muted-foreground">These are suggestions, not paid partnerships. Check each one&apos;s current price before you sign up.</p>
            <ul className="mt-3 divide-y divide-border rounded-2xl bg-card">
              {course.tools.map((t) => (
                <li key={t.name} className="flex items-start justify-between gap-3 p-3 text-sm">
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="text-muted-foreground">{t.use}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs">{t.cost}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="project" className="mt-8 mb-6">
            <h2 id="project" className="font-serif text-2xl font-semibold">
              Practical project: {course.project.title}
            </h2>
            <p className="mt-2">{course.project.brief}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {course.project.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <div className="mt-5">
              <PansySays pose="encouraging">Take it one lesson at a time. Small, steady steps are how real businesses get built.</PansySays>
            </div>
          </section>
        </div>
      </Layout>
    </>
  );
}

import { useMemo, useState } from "react";
import Link from "next/link";
import { Award, CalendarDays, Search, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansyPose } from "@/components/brand/PansyPose";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { BloomFlower, PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { CourseCard } from "@/components/income-academy/AcademyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { TINT_BG } from "@/config/homeBlocks";
import { ALL_COURSES, FILTERS, FLAGSHIP_SLUG, filterCourses, getCourse } from "@/data/income-academy";
import { MASTERCLASSES } from "@/data/income-academy/masterclasses";
import { ACADEMY_TOOLS } from "@/data/income-academy/tools";
import { useIncomeAcademy } from "@/lib/income-academy/useIncomeAcademy";
import { academySummary, bloomStage, coursePercent, nextLessonSlug, toggleSaved } from "@/lib/income-academy/progress";

type FilterId = (typeof FILTERS)[number]["id"];

function SectionTitle({ id, children, sub }: { id: string; children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-3 mt-10">
      <h2 id={id} className="font-serif text-2xl font-semibold">
        {children}
      </h2>
      {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

export default function IncomeAcademyHub() {
  const { userId, userName } = useSubscription();
  const firstName = userName?.trim().split(/\s+/)[0];
  const { state, loaded, mode, update } = useIncomeAcademy(userId);
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");

  const summary = useMemo(() => academySummary(state), [state]);
  const shown = useMemo(() => filterCourses(ALL_COURSES, filter, query), [filter, query]);
  const { current, next } = bloomStage(summary.lessonsDone);

  // The course she touched most recently, or the flagship if she hasn't started.
  const recentSlug = useMemo(() => {
    const entries = Object.entries(state.courses).filter(([slug]) => summary.inProgress.includes(slug));
    if (!entries.length) return null;
    return entries.sort((a, b) => (b[1].startedAt ?? "").localeCompare(a[1].startedAt ?? ""))[0][0];
  }, [state.courses, summary.inProgress]);
  const recent = recentSlug ? getCourse(recentSlug) : undefined;
  const recentNext = recent ? nextLessonSlug(state, recent.slug) : null;
  const continueHref = recent ? (recentNext ? `/income-academy/${recent.slug}/${recentNext}` : `/income-academy/${recent.slug}`) : `/income-academy/${FLAGSHIP_SLUG}`;

  // Pansy's picks: her Side Hustle Finder results first, then the flagship and beginner courses.
  const picks = useMemo(() => {
    const fromFinder = (state.finder?.results ?? []).map((s) => getCourse(s)).filter(Boolean);
    const fallback = [FLAGSHIP_SLUG, "printables", "virtual-assistance"].map((s) => getCourse(s));
    return (fromFinder.length ? fromFinder : fallback).filter((c) => c && !summary.completedSlugs.includes(c.slug)).slice(0, 3);
  }, [state.finder, summary.completedSlugs]);

  return (
    <>
      <SEO
        title="SheBlooms Income Academy"
        description="Your skills could become your next income stream. Practical courses and tools for building a side income, one step at a time."
      />
      <Layout>
        <div className="mx-auto max-w-5xl px-4 py-6">
          {/* A. Welcome hero */}
          <section aria-labelledby="hub-title" className="overflow-hidden rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] sm:p-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="flex-1">
                <p className="text-sm font-semibold uppercase tracking-wide text-primary">SheBlooms Income Academy</p>
                <h1 id="hub-title" className="mt-1 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                  {firstName ? `Welcome, ${firstName}. ` : ""}Your skills could become your next income stream.
                </h1>
                <p className="mt-3 text-muted-foreground">
                  Discover practical ways to earn additional income, develop valuable skills and build something of your own.
                </p>
                {loaded && summary.lessonsDone > 0 && (
                  <div className="mt-4 max-w-sm">
                    <ProgressBar value={Math.min(1, summary.lessonsDone / 60)} label={`${summary.lessonsDone} lessons finished · ${summary.completed} courses complete`} />
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/income-academy/finder" className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90">
                    Find My Side Hustle
                  </Link>
                  {summary.started > 0 ? (
                    <Link href={continueHref} className="rounded-full border border-primary px-5 py-3 font-semibold text-primary hover:bg-secondary">
                      Continue Learning
                    </Link>
                  ) : (
                    <a href="#explore" className="rounded-full border border-primary px-5 py-3 font-semibold text-primary hover:bg-secondary">
                      Explore All Opportunities
                    </a>
                  )}
                </div>
              </div>
              <PansyPose pose="presenting" width={200} className="shrink-0" priority />
            </div>
          </section>

          {/* B. Side Hustle Finder */}
          <section aria-labelledby="finder" className="mt-6 rounded-3xl p-5 sm:p-6" style={{ background: TINT_BG.lavender }}>
            <div className="flex items-start gap-4">
              <BloomIcon name="side-hustles" size={56} />
              <div className="flex-1">
                <h2 id="finder" className="font-serif text-xl font-semibold">
                  Side Hustle Finder
                </h2>
                {state.finder ? (
                  <p className="mt-1 text-sm">
                    Your last results:{" "}
                    {state.finder.results
                      .map((s) => getCourse(s)?.title)
                      .filter(Boolean)
                      .join(", ")}
                    .
                  </p>
                ) : (
                  <p className="mt-1 text-sm">Answer 8 quick questions about your skills, time and budget, and Pansy will suggest 3 to 5 pathways that fit your life.</p>
                )}
                <Link href="/income-academy/finder" className="mt-3 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                  {state.finder ? "Take it again" : "Start the finder"}
                </Link>
              </div>
            </div>
          </section>

          {/* D. Continue your journey */}
          {loaded && (summary.inProgress.length > 0 || summary.saved.length > 0) && (
            <section aria-labelledby="continue">
              <SectionTitle id="continue">Continue your journey</SectionTitle>
              <div className="grid gap-3 sm:grid-cols-2">
                {[...new Set([...summary.inProgress, ...summary.saved])].map((slug) => {
                  const c = getCourse(slug)!;
                  const nxt = nextLessonSlug(state, slug);
                  const lesson = nxt ? c.lessons.find((l) => l.slug === nxt) : null;
                  const pct = coursePercent(state, slug);
                  return (
                    <Link key={slug} href={nxt ? `/income-academy/${slug}/${nxt}` : `/income-academy/${slug}`} className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] hover:ring-2 hover:ring-primary/30">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{pct > 0 ? `${pct}% done` : "Saved for later"}</p>
                      <p className="font-semibold">{c.title}</p>
                      <p className="text-sm text-muted-foreground">{lesson ? `Next: ${lesson.title}` : "Ready for the final assessment"}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* F. Pansy's recommendations */}
          <section aria-labelledby="picks">
            <SectionTitle id="picks">Pansy&apos;s recommendations</SectionTitle>
            <PansySays pose="encouraging">
              {state.finder
                ? "These fit what you told me about your time, budget and skills. Start with one and give it a fair try before switching."
                : "Not sure where to begin? Most women start with a digital product, because it costs little and teaches skills you can use in any pathway."}
            </PansySays>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {picks.map((c) =>
                c ? (
                  <Link key={c.slug} href={`/income-academy/${c.slug}`} className="flex items-center gap-3 rounded-2xl p-4 hover:ring-2 hover:ring-primary/30" style={{ background: TINT_BG[c.tint] }}>
                    <Sparkles className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                    <span className="font-semibold">{c.title}</span>
                  </Link>
                ) : null,
              )}
            </div>
          </section>

          {/* C. Explore income opportunities */}
          <section aria-labelledby="explore-title" id="explore" className="scroll-mt-20">
            <SectionTitle id="explore-title" sub="18 pathways, each with practical lessons, a workbook, a tool and a certificate.">
              Explore income opportunities
            </SectionTitle>
            <label className="relative block">
              <span className="sr-only">Search courses</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search, for example templates or tutoring"
                className="w-full rounded-full border border-border bg-card py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
            <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter courses">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${filter === f.id ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-[var(--bloom-shadow)]"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {shown.length === 0 ? (
              <p className="mt-6 rounded-2xl bg-card p-6 text-center text-muted-foreground">No courses match that search yet. Try another word or clear the filter.</p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((c) => (
                  <CourseCard
                    key={c.slug}
                    course={c}
                    percent={coursePercent(state, c.slug)}
                    started={!!state.courses[c.slug]?.lessons.length}
                    saved={!!state.courses[c.slug]?.saved}
                    onToggleSave={() => update((s) => toggleSaved(s, c.slug))}
                  />
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Startup costs are rough ranges based on the assumptions shown on each card. Courses teach skills and steps; they don&apos;t promise any income.
            </p>
          </section>

          {/* E. Business tools */}
          <section aria-labelledby="tools">
            <SectionTitle id="tools" sub="Free tools to plan, price and track your side business.">
              Business tools
            </SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ACADEMY_TOOLS.map((t) => (
                <Link key={t.id} href={t.href} className="rounded-2xl p-4 hover:ring-2 hover:ring-primary/30" style={{ background: TINT_BG[t.tint] }}>
                  <BloomIcon name={t.icon} size={40} />
                  <p className="mt-2 font-semibold">{t.title}</p>
                  <p className="text-sm text-muted-foreground">{t.blurb}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* G. Masterclasses */}
          <section aria-labelledby="masterclasses">
            <SectionTitle id="masterclasses" sub="Live sessions with time for your questions.">
              Masterclasses and live sessions
            </SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              {MASTERCLASSES.map((m) => {
                const related = m.relatedCourse ? getCourse(m.relatedCourse) : undefined;
                return (
                  <article key={m.id} className={`rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] ${m.featured ? "sm:col-span-2 border-2 border-primary/30" : ""}`}>
                    {m.featured && <p className="text-xs font-semibold uppercase tracking-wide text-primary">Featured</p>}
                    <h3 className="font-serif text-lg font-semibold">{m.title}</h3>
                    <p className="text-sm text-muted-foreground">{m.blurb}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-primary" aria-hidden />
                        {m.date ? new Date(m.date).toLocaleDateString(undefined, { dateStyle: "medium" }) : "Date to be announced"}
                      </span>
                      {m.registrationUrl && (
                        <a href={m.registrationUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary px-3 py-1.5 font-semibold text-primary-foreground">
                          Save my seat
                        </a>
                      )}
                      {!m.registrationUrl && related && (
                        <Link href={`/income-academy/${related.slug}`} className="font-semibold text-primary underline-offset-2 hover:underline">
                          Start the {related.title} course meanwhile
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* H. Achievements */}
          <section aria-labelledby="achievements" className="mb-6">
            <SectionTitle id="achievements">Your achievements</SectionTitle>
            <div className="flex flex-col items-center gap-5 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] sm:flex-row">
              <BloomFlower fraction={Math.min(1, summary.lessonsDone / 60)} size={120} />
              <div className="flex-1">
                <p className="font-serif text-xl font-semibold">{current.name}</p>
                <p className="text-sm text-muted-foreground">
                  {next ? `${next.at - summary.lessonsDone} more lesson${next.at - summary.lessonsDone === 1 ? "" : "s"} to reach ${next.name}.` : "You've reached full bloom. Beautiful work."}
                </p>
                <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-secondary p-2">
                    <dt className="text-xs text-muted-foreground">Lessons</dt>
                    <dd className="text-xl font-semibold">{summary.lessonsDone}</dd>
                  </div>
                  <div className="rounded-xl bg-secondary p-2">
                    <dt className="text-xs text-muted-foreground">Courses started</dt>
                    <dd className="text-xl font-semibold">{summary.started}</dd>
                  </div>
                  <div className="rounded-xl bg-secondary p-2">
                    <dt className="text-xs text-muted-foreground">Certificates</dt>
                    <dd className="text-xl font-semibold">{summary.completed}</dd>
                  </div>
                </dl>
                {summary.completedSlugs.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm">
                    {summary.completedSlugs.map((slug) => (
                      <li key={slug}>
                        <Link href={`/income-academy/${slug}/certificate`} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                          <Award className="h-4 w-4" aria-hidden /> {getCourse(slug)?.title} certificate
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {loaded && (
              <p className="mt-2 text-xs text-muted-foreground">
                {mode === "account" ? "Your progress is saved to your account." : userId ? "Your progress is saved on this device for now." : "Your progress is saved on this device. Sign in to keep it on every device."}
              </p>
            )}
          </section>

        </div>
      </Layout>
    </>
  );
}

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Lightbulb, PenLine, Target } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays } from "@/components/journey/JourneyBits";
import { CheckQuestion, RichText } from "@/components/income-academy/AcademyBits";
import { TINT_BG } from "@/config/homeBlocks";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { getLesson } from "@/data/income-academy";
import { markLessonDone, setLastLesson } from "@/lib/income-academy/progress";
import { readNote, useIncomeAcademy, writeNote } from "@/lib/income-academy/useIncomeAcademy";
import { lessonStaticPaths, lessonStaticProps } from "@/lib/income-academy/paths";

export const getStaticPaths = lessonStaticPaths;
export const getStaticProps = lessonStaticProps;

export default function LessonPage({ slug, lesson: lessonSlug }: { slug: string; lesson: string }) {
  const found = getLesson(slug, lessonSlug)!;
  const { course, lesson, index, prev, next } = found;
  const router = useRouter();
  const { userId } = useSubscription();
  const { state, loaded, update } = useIncomeAcademy(userId);
  const done = !!state.courses[slug]?.lessons.includes(lessonSlug);
  const noteKey = `${slug}/${lessonSlug}`;
  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setNote(readNote(userId, noteKey));
    setNoteSaved(false);
  }, [userId, noteKey]);

  useEffect(() => {
    if (loaded) update((s) => setLastLesson(s, slug, lessonSlug));
  }, [loaded, slug, lessonSlug, update]);

  function finish() {
    update((s) => markLessonDone(s, slug, lessonSlug));
    void router.push(next ? `/income-academy/${slug}/${next.slug}` : `/income-academy/${slug}/assessment`);
  }

  return (
    <>
      <SEO title={`${lesson.title} · ${course.title}`} description={lesson.objectives[0] ?? course.blurb} />
      <Layout>
        <article className="mx-auto max-w-2xl px-4 py-6">
          <Link href={`/income-academy/${slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> {course.title}
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Lesson {index + 1} of {course.lessons.length} · {lesson.minutes} min
          </p>
          <h1 className="font-serif text-3xl font-semibold leading-tight">{lesson.title}</h1>

          <section aria-labelledby="objectives" className="mt-4 rounded-2xl p-4" style={{ background: TINT_BG[course.tint] }}>
            <h2 id="objectives" className="flex items-center gap-2 font-semibold">
              <Target className="h-4 w-4 text-primary" aria-hidden /> By the end of this lesson you can
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {lesson.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </section>

          <div className="mt-6 space-y-6">
            {lesson.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="font-serif text-xl font-semibold">{s.heading}</h2>
                <RichText text={s.body} />
              </section>
            ))}
          </div>

          <section aria-labelledby="example" className="mt-6 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
            <h2 id="example" className="flex items-center gap-2 font-semibold">
              <Lightbulb className="h-4 w-4 text-primary" aria-hidden /> Example: {lesson.example.title}
            </h2>
            <div className="text-sm">
              <RichText text={lesson.example.body} />
            </div>
          </section>

          <div className="mt-6">
            <PansySays pose="explaining">{lesson.pansyTip}</PansySays>
          </div>

          <section aria-labelledby="mistakes" className="mt-6">
            <h2 id="mistakes" className="flex items-center gap-2 font-serif text-xl font-semibold">
              <AlertTriangle className="h-5 w-5 text-primary" aria-hidden /> Common mistakes
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {lesson.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="check" className="mt-6">
            <h2 id="check" className="mb-2 font-serif text-xl font-semibold">
              Quick check
            </h2>
            <CheckQuestion key={noteKey} check={lesson.checks[0]} />
          </section>

          <section aria-labelledby="assignment" className="mt-6 rounded-2xl p-4" style={{ background: TINT_BG.butter }}>
            <h2 id="assignment" className="flex items-center gap-2 font-semibold">
              <PenLine className="h-4 w-4 text-primary" aria-hidden /> Your assignment: {lesson.assignment.title}
            </h2>
            <p className="mt-1 text-sm">{lesson.assignment.prompt}</p>
            <label className="mt-3 block">
              <span className="sr-only">Your answer</span>
              <textarea
                value={note}
                maxLength={5000}
                rows={5}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteSaved(false);
                }}
                onBlur={() => {
                  writeNote(userId, noteKey, note);
                  setNoteSaved(true);
                }}
                placeholder="Write your answer here. It stays on this device."
                className="w-full rounded-xl border border-border bg-card p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
            <p className="text-xs text-muted-foreground" role="status">
              {noteSaved ? "Saved on this device." : "Your answer is kept on this device only."}
            </p>
          </section>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            {prev ? (
              <Link href={`/income-academy/${slug}/${prev.slug}`} className="inline-flex items-center gap-1 font-semibold text-primary">
                <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
              </Link>
            ) : (
              <span />
            )}
            <button type="button" onClick={finish} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
              {done && <Check className="h-4 w-4" aria-hidden />}
              {next ? (done ? "Next lesson" : "Mark done and continue") : "Go to the final assessment"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </article>
      </Layout>
    </>
  );
}

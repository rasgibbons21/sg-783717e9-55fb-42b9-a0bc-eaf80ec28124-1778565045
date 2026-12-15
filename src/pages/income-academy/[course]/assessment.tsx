import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Award, Check, X } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansyPose } from "@/components/brand/PansyPose";
import { PansySays } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { PASS_MARK, finalAssessment, getCourse } from "@/data/income-academy";
import { isCourseComplete, lessonsDone, recordAssessment } from "@/lib/income-academy/progress";
import { useIncomeAcademy } from "@/lib/income-academy/useIncomeAcademy";
import { courseStaticPaths, courseStaticProps } from "@/lib/income-academy/paths";

export const getStaticPaths = courseStaticPaths;
export const getStaticProps = courseStaticProps;

export default function AssessmentPage({ slug }: { slug: string }) {
  const course = getCourse(slug)!;
  const questions = useMemo(() => finalAssessment(course), [course]);
  const { userId } = useSubscription();
  const { state, update } = useIncomeAcademy(userId);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answered = Object.keys(answers).length;
  const score = questions.reduce((n, q, i) => n + (answers[i] === q.correct ? 1 : 0), 0);
  const passed = score / questions.length >= PASS_MARK;
  const needed = Math.ceil(questions.length * PASS_MARK);
  const lessonsLeft = course.lessons.length - lessonsDone(state.courses[slug], slug);
  const complete = isCourseComplete(state, slug);

  function submit() {
    setSubmitted(true);
    update((s) => recordAssessment(s, slug, score, questions.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function retake() {
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <SEO title={`${course.title} final assessment`} description={`Check what you've learned in ${course.title}.`} />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <Link href={`/income-academy/${slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> {course.title}
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold">Final assessment</h1>

          {complete && (!submitted || passed) && <Celebration slug={slug} />}

          {submitted && !(passed && complete) && (
            <section role="status" className="mt-4 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
              <p className="font-serif text-2xl font-semibold">
                {score} of {questions.length}
              </p>
              {passed ? (
                <p className="mt-1">
                  You passed. Finish the {lessonsLeft} lesson{lessonsLeft === 1 ? "" : "s"} you haven&apos;t marked done to complete the course and get your certificate.
                </p>
              ) : (
                <p className="mt-1">You need {needed} to pass. Look over the explanations below, revisit those lessons, and try again whenever you&apos;re ready.</p>
              )}
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" onClick={retake} className="rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground">
                  Try again
                </button>
                <Link href={`/income-academy/${slug}`} className="rounded-full border border-primary px-4 py-2 font-semibold text-primary">
                  Back to the lessons
                </Link>
              </div>
            </section>
          )}

          {!submitted && !complete && (
            <div className="mt-3">
              <PansySays pose="thinking">
                {questions.length} questions, one from each lesson. You need {needed} right to pass, and you can retake it as often as you like.
                {lessonsLeft > 0 ? ` You still have ${lessonsLeft} lesson${lessonsLeft === 1 ? "" : "s"} to mark done, which you'll also need for your certificate.` : ""}
              </PansySays>
            </div>
          )}

          <ol className="mt-6 space-y-4">
            {questions.map((q, i) => (
              <li key={`${q.lesson}-${i}`} className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                <fieldset>
                  <legend className="font-semibold">
                    <span className="mr-1 text-muted-foreground">{i + 1}.</span>
                    {q.q}
                  </legend>
                  <p className="text-xs text-muted-foreground">From: {q.lesson}</p>
                  <div className="mt-3 space-y-2">
                    {q.options.map((o, j) => {
                      const chosen = answers[i] === j;
                      const right = submitted && j === q.correct;
                      const wrong = submitted && chosen && j !== q.correct;
                      return (
                        <label
                          key={j}
                          className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                            right ? "border-emerald-500 bg-emerald-50" : wrong ? "border-rose-400 bg-rose-50" : chosen ? "border-primary bg-secondary" : "border-border"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q${i}`}
                            className="accent-[hsl(var(--primary))]"
                            checked={chosen}
                            disabled={submitted}
                            onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                          />
                          <span className="flex-1">{o}</span>
                          {right && <Check className="h-4 w-4 text-emerald-700" aria-label="Right answer" />}
                          {wrong && <X className="h-4 w-4 text-rose-700" aria-label="Your answer" />}
                        </label>
                      );
                    })}
                  </div>
                  {submitted && <p className="mt-2 text-sm">{q.explanation}</p>}
                </fieldset>
              </li>
            ))}
          </ol>

          {!submitted && (
            <div className="sticky bottom-20 mt-6 flex items-center justify-between gap-3 rounded-full bg-card p-2 pl-5 shadow-[var(--bloom-shadow)] sm:bottom-4">
              <span className="text-sm">
                {answered} of {questions.length} answered
              </span>
              <button type="button" onClick={submit} disabled={answered < questions.length} className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-40">
                Submit answers
              </button>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}

function Celebration({ slug }: { slug: string }) {
  const course = getCourse(slug)!;
  return (
    <section role="status" className="mt-4 overflow-hidden rounded-3xl bg-card p-6 text-center shadow-[var(--bloom-shadow)]">
      <div className="mx-auto w-fit motion-safe:animate-[bloom-pop_600ms_ease-out]">
        <PansyPose pose="celebrating" width={180} priority />
      </div>
      {course.flagship ? (
        <>
          <h2 className="mt-3 font-serif text-2xl font-semibold">Congratulations! You&apos;ve planted the seed for your digital business.</h2>
          <p className="mt-1">Now let&apos;s discover your first product opportunity.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/lab" className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
              Launch Bloom Product Lab
            </Link>
            <Link href={`/income-academy/${slug}/certificate`} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-5 py-3 font-semibold text-primary">
              <Award className="h-4 w-4" aria-hidden /> View My Certificate
            </Link>
          </div>
        </>
      ) : (
        <>
          <h2 className="mt-3 font-serif text-2xl font-semibold">You finished {course.title}. Well done!</h2>
          <p className="mt-1">You&apos;ve built real skills here. Your next step is ready when you are.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href={course.nextStep.href} className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
              {course.nextStep.label}
            </Link>
            <Link href={`/income-academy/${slug}/certificate`} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-5 py-3 font-semibold text-primary">
              <Award className="h-4 w-4" aria-hidden /> View my certificate
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

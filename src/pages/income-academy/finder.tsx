import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Check } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { TINT_BG } from "@/config/homeBlocks";
import { formatCost } from "@/data/income-academy";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { FINDER_QUESTIONS, findPathways, type FinderAnswers, type FinderMatch } from "@/lib/income-academy/finder";
import { useIncomeAcademy } from "@/lib/income-academy/useIncomeAcademy";

export default function SideHustleFinder() {
  const router = useRouter();
  const { userId } = useSubscription();
  const { state, loaded, update } = useIncomeAcademy(userId);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<FinderAnswers>({});
  const [results, setResults] = useState<FinderMatch[] | null>(null);
  const [seeded, setSeeded] = useState(false);

  // Start from her last answers, so taking it again is quick.
  // Answers picked on the Bloom Income front page (?skills=writing,design) count as question 1.
  useEffect(() => {
    if (loaded && !seeded && router.isReady) {
      const base = (state.finder?.answers ?? {}) as FinderAnswers;
      const valid = new Set(FINDER_QUESTIONS[0].options.map((o) => o.id));
      const fromHome = typeof router.query.skills === "string" ? router.query.skills.split(",").filter((id) => valid.has(id)) : [];
      if (fromHome.length) {
        setAnswers({ ...base, [FINDER_QUESTIONS[0].id]: fromHome });
        setStep(1);
      } else if (state.finder) {
        setAnswers(base);
      }
      setSeeded(true);
    }
  }, [loaded, seeded, state.finder, router.isReady, router.query.skills]);

  const q = FINDER_QUESTIONS[step];
  const value = answers[q?.id];
  const picked = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id);
  const canNext = q ? (q.multi ? true : typeof value === "string") : false;

  function choose(id: string) {
    setAnswers((a) => {
      if (!q.multi) return { ...a, [q.id]: id };
      const cur = Array.isArray(a[q.id]) ? (a[q.id] as string[]) : [];
      return { ...a, [q.id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
    });
  }

  function finish() {
    const found = findPathways(answers);
    setResults(found);
    update((s) => ({
      ...s,
      finder: { answers: answers as Record<string, string | string[]>, results: found.map((m) => m.course.slug), at: new Date().toISOString() },
    }));
  }

  return (
    <>
      <SEO title="Side Hustle Finder" description="Answer 8 quick questions and find side hustle pathways that fit your skills, time and budget." />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <Link href="/income-academy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Income Academy
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold">Side Hustle Finder</h1>

          {!results && q && (
            <>
              <div className="mt-4">
                <ProgressBar value={step / FINDER_QUESTIONS.length} label={`Question ${step + 1} of ${FINDER_QUESTIONS.length}`} />
              </div>
              <fieldset className="mt-6">
                <legend className="font-serif text-xl font-semibold">{q.title}</legend>
                {q.hint && <p className="text-sm text-muted-foreground">{q.hint}</p>}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      role={q.multi ? "checkbox" : "radio"}
                      aria-checked={picked(o.id)}
                      onClick={() => choose(o.id)}
                      className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-left ${picked(o.id) ? "border-primary bg-secondary font-semibold" : "border-border bg-card"}`}
                    >
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${picked(o.id) ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                        {picked(o.id) && <Check className="h-3 w-3" aria-hidden />}
                      </span>
                      {o.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6 flex justify-between gap-3">
                <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="rounded-full px-4 py-2.5 font-semibold text-primary disabled:opacity-40">
                  Back
                </button>
                {step < FINDER_QUESTIONS.length - 1 ? (
                  <button type="button" disabled={!canNext} onClick={() => setStep((s) => s + 1)} className="rounded-full bg-primary px-6 py-2.5 font-semibold text-primary-foreground disabled:opacity-40">
                    {q.multi && !(Array.isArray(value) && value.length) ? "Skip" : "Next"}
                  </button>
                ) : (
                  <button type="button" disabled={!canNext} onClick={finish} className="rounded-full bg-primary px-6 py-2.5 font-semibold text-primary-foreground disabled:opacity-40">
                    See my pathways
                  </button>
                )}
              </div>
            </>
          )}

          {results && (
            <section aria-live="polite" className="mt-6">
              <PansySays pose="celebrating">
                Here are {results.length} pathways that fit what you told me. They&apos;re starting points, not promises: what you earn depends on your effort, your market and time.
              </PansySays>
              <ol className="mt-4 space-y-3">
                {results.map((m, i) => (
                  <li key={m.course.slug} className="rounded-3xl p-5" style={{ background: TINT_BG[m.course.tint] }}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Match {i + 1}</p>
                    <h2 className="font-serif text-xl font-semibold">{m.course.title}</h2>
                    <p className="text-sm">{m.course.blurb}</p>
                    {m.reasons.length > 0 && (
                      <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm">
                        {m.reasons.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    )}
                    {m.watchOut && <p className="mt-2 text-sm"><strong>Worth knowing:</strong> {m.watchOut}</p>}
                    <p className="mt-2 text-xs text-muted-foreground">
                      Rough startup cost {formatCost(m.course)} · {m.course.difficulty} · about {m.course.hours} hours of lessons
                    </p>
                    <Link href={`/income-academy/${m.course.slug}`} className="mt-3 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                      Open this course
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResults(null);
                    setStep(0);
                  }}
                  className="rounded-full border border-primary px-4 py-2 font-semibold text-primary"
                >
                  Change my answers
                </button>
                <Link href="/income-academy#explore" className="rounded-full px-4 py-2 font-semibold text-primary">
                  Explore all 18 pathways
                </Link>
              </div>
            </section>
          )}
        </div>
      </Layout>
    </>
  );
}

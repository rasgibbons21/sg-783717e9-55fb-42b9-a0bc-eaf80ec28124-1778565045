import { PansyPose } from "@/components/brand/PansyPose";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Check } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { ALL_COURSES, FLAGSHIP_SLUG, formatCost, getCourse, type OpportunityTag } from "@/data/income-academy";
import { FINDER_QUESTIONS } from "@/lib/income-academy/finder";
import { cn } from "@/lib/utils";

const FIRST_QUESTION = FINDER_QUESTIONS[0];

const PATHWAY_FILTERS: { id: "all" | OpportunityTag; label: string }[] = [
  { id: "all", label: "All 18" },
  { id: "beginner", label: "Beginner friendly" },
  { id: "low-cost", label: "Low startup cost" },
  { id: "creative", label: "Creative" },
  { id: "service", label: "Services" },
];

const FAQ = [
  {
    q: "Is Bloom Income free?",
    a: "Yes. The finder, every pathway, the workbooks and the planning tools are free to use.",
  },
  {
    q: "Do I need money to start?",
    a: "Most pathways can start from $0 with free tools. Each pathway shows its own startup cost range and what that range assumes.",
  },
  {
    q: "I already use She Blooms Wealth. Do I need a new account?",
    a: "No. Sign in with the same email and password. One account works in every Bloom app.",
  },
  {
    q: "Will I definitely make money?",
    a: "No one can promise that. The pathways show you each step to a finished product or service. What you earn depends on your work, your market and your time.",
  },
];

/** The Bloom Income front page, shown at the root of income.shebloomswealth.app. */
export default function BloomIncomeHome() {
  const router = useRouter();
  const [skills, setSkills] = useState<string[]>([]);
  const [filter, setFilter] = useState<(typeof PATHWAY_FILTERS)[number]["id"]>("all");

  const flagship = getCourse(FLAGSHIP_SLUG)!;
  const pathways = useMemo(() => (filter === "all" ? ALL_COURSES : ALL_COURSES.filter((c) => c.tags.includes(filter))), [filter]);

  function toggle(id: string) {
    setSkills((cur) => (cur.includes(id) ? cur.filter((s) => s !== id) : [...cur, id]));
  }

  function findMatches() {
    const query = skills.length ? `?skills=${skills.join(",")}` : "";
    router.push(`/income-academy/finder${query}`);
  }

  return (
    <>
      <SEO
        title="Bloom Income: find your side hustle and make your first sale"
        description="Answer a few questions, get the side hustle pathways that fit your skills, time and budget, and follow step-by-step lessons to your first sale. Free."
        url="https://income.shebloomswealth.app"
        image="https://income.shebloomswealth.app/apps/income/og-image.jpg"
      />
      <Layout>
        {/* Hero: the finder's first question, ready to answer. */}
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-[1120px] gap-10 px-4 pb-16 pt-10 sm:px-6 md:pt-16 lg:grid-cols-[1fr_minmax(0,500px)] lg:items-start lg:gap-14 lg:pb-24">
          <div className="max-w-[560px]">
            <h1 id="hero-title" className="text-[34px] leading-[38px] sm:text-[44px] sm:leading-[48px] text-[var(--bloom-ink)] lg:text-[60px] lg:leading-[62px]">
              Find a side hustle that fits your week, then make your first sale.
            </h1>
            <p className="mt-5 text-[17px] leading-[26px] sm:text-[20px] sm:leading-[30px] text-[var(--bloom-quiet)]">
              Eighteen step-by-step pathways, a two-minute finder, and Pansy to answer your questions along the way. Free to join.
            </p>
            <p className="mt-6">
              <a href="#pathways" className="text-[17px] font-semibold text-[var(--bloom-plum)] underline-offset-4 hover:underline">
                Or browse all 18 pathways
              </a>
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              findMatches();
            }}
            className="rounded-[24px] bg-[var(--bloom-lilac)] p-5 sm:p-7"
          >
            <fieldset>
              <legend className="text-[15px] font-semibold text-[var(--bloom-quiet)]">Question 1 of {FINDER_QUESTIONS.length}</legend>
              <p className="mt-1 font-serif text-[22px] leading-[28px] text-[var(--bloom-ink)] sm:text-[26px] sm:leading-[32px]">{FIRST_QUESTION.title}</p>
              <p className="mt-1 text-[15px] text-[var(--bloom-quiet)]">Pick any that fit.</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {FIRST_QUESTION.options.map((o) => {
                  const on = skills.includes(o.id);
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => toggle(o.id)}
                        className={cn(
                          "flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 text-left text-[15px] font-semibold transition-colors",
                          on
                            ? "border-[var(--bloom-plum)] bg-white text-[var(--bloom-plum)]"
                            : "border-[var(--bloom-line)] bg-white text-[var(--bloom-ink)] hover:border-[var(--bloom-plum)]",
                        )}
                      >
                        {on && <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />}
                        {o.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
            <button
              type="submit"
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bloom-cta px-6 text-[17px] font-bold sm:w-auto"
            >
              {skills.length ? "Next question" : "Skip and start the finder"}
            </button>
            <p className="mt-3 text-[13px] leading-[18px] text-[var(--bloom-quiet)]">
              {FINDER_QUESTIONS.length} questions in all. Your matches come from your answers, and each one shows why it fits.
            </p>
          </form>
        </section>

        {/* The flagship pathway: its lessons really are a sequence, so they are numbered. */}
        <section aria-labelledby="flagship-title" className="border-y border-[var(--bloom-line)] bg-white">
          <div className="mx-auto grid max-w-[1120px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16 lg:py-24">
            <div>
              <h2 id="flagship-title" className="text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">
                New here? Start with “{flagship.title}”.
              </h2>
              <p className="mt-4 text-[var(--bloom-quiet)]">{flagship.description}</p>
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--bloom-line)] pt-5">
                <div>
                  <dt className="text-[13px] text-[var(--bloom-quiet)]">Lessons</dt>
                  <dd className="font-serif text-[19px] leading-[24px] sm:text-[24px] sm:leading-[30px]">{flagship.lessons.length}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-[var(--bloom-quiet)]">Time</dt>
                  <dd className="font-serif text-[19px] leading-[24px] sm:text-[24px] sm:leading-[30px]">About {flagship.hours} h</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-[var(--bloom-quiet)]">Startup cost</dt>
                  <dd className="font-serif text-[19px] leading-[24px] sm:text-[24px] sm:leading-[30px]">{formatCost(flagship)}</dd>
                </div>
              </dl>
              <Link
                href={`/income-academy/${flagship.slug}/${flagship.lessons[0].slug}`}
                className="mt-8 inline-flex h-12 items-center rounded-full bloom-cta px-6 text-[17px] font-bold"
              >
                Start lesson 1
              </Link>
            </div>
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {flagship.lessons.map((l, i) => (
                <li key={l.slug} className="flex gap-4 border-b border-[var(--bloom-line)] py-3.5">
                  <span className="w-6 shrink-0 font-serif text-[17px] text-[var(--bloom-plum)]" aria-hidden>
                    {i + 1}
                  </span>
                  <Link href={`/income-academy/${flagship.slug}/${l.slug}`} className="text-[16px] leading-[24px] hover:text-[var(--bloom-plum)] hover:underline">
                    {l.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* All pathways as rows: what you'll make, how hard, what it costs to start. */}
        <section id="pathways" aria-labelledby="pathways-title" className="mx-auto max-w-[1120px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
          <h2 id="pathways-title" className="max-w-[640px] text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">
            Eighteen ways to earn. Each one ends with something real you have made.
          </h2>
          <div role="group" aria-label="Show pathways" className="mt-6 flex flex-wrap gap-2">
            {PATHWAY_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "min-h-[40px] rounded-lg border px-3.5 text-[15px] font-semibold",
                  filter === f.id
                    ? "border-[var(--bloom-plum)] bg-[var(--bloom-lilac)] text-[var(--bloom-plum)]"
                    : "border-[var(--bloom-line)] bg-white text-[var(--bloom-ink)] hover:border-[var(--bloom-plum)]",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {pathways.length} pathways shown
          </p>
          <ul className="mt-6 grid gap-3">
            {pathways.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/income-academy/${c.slug}`}
                  className="group grid gap-3 rounded-[14px] border border-[var(--bloom-line)] bg-white p-5 hover:border-[var(--bloom-plum)] md:grid-cols-[1fr_auto] md:items-center md:gap-8"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-[20px] leading-[26px] text-[var(--bloom-ink)] group-hover:text-[var(--bloom-plum)]">{c.title}</p>
                    <p className="mt-1 text-[15px] leading-[22px] text-[var(--bloom-quiet)]">{c.blurb}</p>
                    <p className="mt-2 text-[15px] leading-[22px] text-[var(--bloom-ink)]">
                      <span className="text-[var(--bloom-earned)]">You finish with:</span> {c.project.title.charAt(0).toLowerCase() + c.project.title.slice(1)}
                    </p>
                  </div>
                  <dl className="flex gap-6 text-[15px] md:text-right">
                    <div>
                      <dt className="text-[13px] text-[var(--bloom-quiet)]">Level</dt>
                      <dd className="font-semibold">{c.difficulty}</dd>
                    </div>
                    <div>
                      <dt className="text-[13px] text-[var(--bloom-quiet)]">To start</dt>
                      <dd className="font-semibold">{formatCost(c)}</dd>
                    </div>
                    <div>
                      <dt className="text-[13px] text-[var(--bloom-quiet)]">Time</dt>
                      <dd className="font-semibold">{c.hours} h</dd>
                    </div>
                  </dl>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works: three real steps, in order. */}
        <section aria-labelledby="how-title" className="border-t border-[var(--bloom-line)]">
          <div className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:py-24">
            <h2 id="how-title" className="text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">From idea to first sale</h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {[
                { t: "Answer the finder", d: `${FINDER_QUESTIONS.length} short questions about your skills, time and budget. You get the pathways that fit, with the reasons.` },
                { t: "Follow one pathway", d: "Short lessons with a worked example, a workbook task and a quick check at the end of each one." },
                { t: "Finish and launch", d: "Use the planning tools and the checklist to finish your project. Pass the final check to get your certificate." },
              ].map((s, i) => (
                <li key={s.t} className="border-t-2 border-[var(--bloom-plum)] pt-4">
                  <p className="font-serif text-[17px] text-[var(--bloom-plum)]">Step {i + 1}</p>
                  <h3 className="mt-1 text-[24px] leading-[30px]">{s.t}</h3>
                  <p className="mt-2 text-[var(--bloom-quiet)]">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pansy, the guide. */}
        <section aria-labelledby="pansy-title" className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="grid items-center gap-6 rounded-[24px] border border-[var(--bloom-line)] bg-white p-6 sm:grid-cols-[160px_1fr] sm:p-8">
            <PansyPose pose="presenting" width={150} className="mx-auto sm:mx-0" />
            <div>
              <h2 id="pansy-title" className="text-[23px] leading-[29px] sm:text-[28px] sm:leading-[34px]">Stuck on a step? Ask Pansy.</h2>
              <p className="mt-2 max-w-[560px] text-[var(--bloom-quiet)]">
                Ask how to price your first product, where to sell it, or what to post the week you launch. She answers in plain words, any time.
              </p>
              <Link
                href="/ask-pansy"
                className="mt-5 inline-flex h-11 items-center rounded-lg border border-[var(--bloom-ink)] bg-white px-4 text-[15px] font-semibold text-[var(--bloom-ink)] hover:bg-[var(--bloom-lilac)]"
              >
                Ask Pansy a question
              </Link>
            </div>
          </div>
        </section>

        {/* Questions. */}
        <section aria-labelledby="faq-title" className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:py-24">
          <h2 id="faq-title" className="text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">Questions</h2>
          <div className="mt-6 max-w-[720px] divide-y divide-[var(--bloom-line)] border-y border-[var(--bloom-line)]">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none text-[18px] font-semibold marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {f.q}
                    <span className="text-[24px] leading-none text-[var(--bloom-plum)] group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2 text-[var(--bloom-quiet)]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </Layout>
    </>
  );
}

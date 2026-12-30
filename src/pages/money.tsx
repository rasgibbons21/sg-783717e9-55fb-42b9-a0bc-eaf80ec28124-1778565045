import { PansyPose } from "@/components/brand/PansyPose";
import Link from "next/link";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";

/** The hero is the app's first question: each answer opens the planner that fixes it. */
const FIRST_FIX = [
  { label: "I don't know where my money goes", href: "/budget" },
  { label: "Bills keep catching me out", href: "/tools/bills" },
  { label: "I'm paying off debt", href: "/tools/debt-payoff" },
  { label: "I have nothing saved for emergencies", href: "/tools/emergency-fund" },
  { label: "I'm saving for something", href: "/tools/goals" },
];

const TOOLS = [
  { href: "/budget", name: "Budget planner", what: "Pay yourself first, then see what is left to spend each day." },
  { href: "/tools/bills", name: "Bill tracker", what: "Every due date in one list, so nothing surprises you." },
  { href: "/tools/debt-payoff", name: "Debt payoff planner", what: "Compare the snowball and avalanche methods and see your debt-free date." },
  { href: "/tools/emergency-fund", name: "Emergency fund", what: "Work out your target and a steady amount to put aside." },
  { href: "/tools/goals", name: "Goals", what: "Name what you're saving for and track each deposit toward it." },
  { href: "/tools/calculators", name: "Calculators", what: "Quick sums for loans, savings growth and more." },
];

const FAQ = [
  { q: "Is Bloom Money free?", a: "Yes. Every planner and calculator is free to use." },
  { q: "Do I have to connect my bank?", a: "No. You type in your own numbers. Bloom Money never asks for a bank login." },
  { q: "I already use She Blooms Wealth. Do I need a new account?", a: "No. Sign in with the same email and password. One account works in every Bloom app." },
  { q: "Is this financial advice?", a: "No. The planners show you the maths so you can decide. For advice on your situation, speak to a licensed adviser." },
];

/** The Bloom Money front page, shown at the root of money.shebloomswealth.app. */
export default function BloomMoneyHome() {
  return (
    <>
      <SEO
        title="Bloom Money: get your bills, debt and savings in order"
        description="Simple planners for your budget, bills, debt and emergency fund, with Pansy beside you. No bank login. Free."
        url="https://money.shebloomswealth.app"
        image="https://money.shebloomswealth.app/apps/money/og-image.jpg"
      />
      <Layout>
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-[1120px] gap-10 px-4 pb-16 pt-10 sm:px-6 md:pt-16 lg:grid-cols-[1fr_minmax(0,500px)] lg:items-start lg:gap-14 lg:pb-24">
          <div className="max-w-[560px]">
            <h1 id="hero-title" className="text-[34px] leading-[38px] sm:text-[44px] sm:leading-[48px] lg:text-[60px] lg:leading-[62px]">
              Get your bills, debt and savings in order, one plan at a time.
            </h1>
            <p className="mt-5 text-[17px] leading-[26px] sm:text-[20px] sm:leading-[30px] text-[var(--bloom-quiet)]">
              Five simple planners with Pansy beside you. No bank login needed: you type in your own numbers. Free to join.
            </p>
          </div>

          <nav aria-labelledby="first-fix" className="rounded-[24px] bg-[var(--bloom-lilac)] p-5 sm:p-7">
            <h2 id="first-fix" className="text-[22px] leading-[28px] sm:text-[26px] sm:leading-[32px]">What do you want to sort out first?</h2>
            <ul className="mt-5 grid gap-2">
              {FIRST_FIX.map((f) => (
                <li key={f.href}>
                  <Link
                    href={f.href}
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-lg border border-[var(--bloom-line)] bg-white px-4 py-2 text-[15px] leading-[21px] sm:text-[16px] font-semibold hover:border-[var(--bloom-plum)] hover:text-[var(--bloom-plum)]"
                  >
                    {f.label}
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
                      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section aria-labelledby="tools-title" className="border-y border-[var(--bloom-line)] bg-white">
          <div className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:py-24">
            <h2 id="tools-title" className="max-w-[640px] text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">Every planner, in one place</h2>
            <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
              {TOOLS.map((t) => (
                <li key={t.href} className="border-b border-[var(--bloom-line)]">
                  <Link href={t.href} className="group block py-5">
                    <p className="font-serif text-[20px] leading-[26px] group-hover:text-[var(--bloom-plum)]">{t.name}</p>
                    <p className="mt-1 text-[15px] leading-[22px] text-[var(--bloom-quiet)]">{t.what}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="pansy-title" className="mx-auto mt-16 max-w-[1120px] px-4 sm:px-6 lg:mt-24">
          <div className="grid items-center gap-6 rounded-[24px] border border-[var(--bloom-line)] bg-white p-6 sm:grid-cols-[160px_1fr] sm:p-8">
            <PansyPose pose="welcome" width={150} className="mx-auto sm:mx-0" />
            <div>
              <h2 id="pansy-title" className="text-[23px] leading-[29px] sm:text-[28px] sm:leading-[34px]">Not sure where to start? Ask Pansy.</h2>
              <p className="mt-2 max-w-[560px] text-[var(--bloom-quiet)]">
                Ask which debt to pay first, how much to keep for emergencies, or how to plan a tight month. She answers in plain words, any time.
              </p>
              <Link
                href="/ask-pansy"
                className="mt-5 inline-flex h-11 items-center rounded-lg border border-[var(--bloom-ink)] bg-white px-4 text-[15px] font-semibold hover:bg-[var(--bloom-lilac)]"
              >
                Ask Pansy a question
              </Link>
            </div>
          </div>
        </section>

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

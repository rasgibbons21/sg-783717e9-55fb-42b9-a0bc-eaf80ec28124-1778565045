import Link from "next/link";
import { PansyPose } from "@/components/brand/PansyPose";
import { INVEST_LESSONS, INVEST_MINUTES, InvestLessons, lessonHref } from "@/components/bloom/InvestLessons";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";

/** The hero is the app's first question: each worry opens the lesson that answers it. */
const FIRST_WORRY = [
  { label: "I don't know where to start", slug: "what-is-investing" },
  { label: "I'm scared of losing money", slug: "market-risk" },
  { label: "I only have a little to put in", slug: "compound-growth" },
  { label: "I don't know what to buy", slug: "stocks-and-etfs" },
  { label: "The fees confuse me", slug: "investment-fees" },
  { label: "I want to practise first", slug: "simulated-portfolios" },
];

const EXTRAS = [
  { href: "/practice", name: "Practice with pretend money", what: "Practise on real US stock and ETF prices, such as SPY, with pretend money. Nothing real is ever spent." },
  { href: "/tools/calculators/compound-growth", name: "Growth calculator", what: "See how a monthly amount could add up over the years, at a rate you choose." },
  { href: "/tools/calculators/retirement", name: "Retirement calculator", what: "Work out roughly what a steady monthly amount could build by the time you stop working." },
  { href: "/brokers", name: "Choosing a broker", what: "What to check before you open a real account, and which brokers serve your country. Some links earn us a commission, and each one is labelled." },
];

const FAQ = [
  { q: "Is Bloom Invest free?", a: "Yes. Every lesson, the practice account, the calculators and the certificate are free." },
  { q: "Do I need money to start?", a: "No. The lessons don't ask you to open an account or invest anything, and practice uses pretend money only." },
  { q: "I already use She Blooms Wealth. Do I need a new account?", a: "No. Sign in with the same email and password. One account works in every Bloom app, and lessons you've already finished count here." },
  { q: "Will I make money?", a: "No one can promise that. Investments can fall as well as rise, and you can get back less than you put in. The lessons show how it works so you can decide for yourself." },
  { q: "Is this financial advice?", a: "No. Bloom Invest is education. For advice on your own situation, speak to a licensed adviser." },
];

/** The Bloom Invest front page, shown at the root of invest.shebloomswealth.app. */
export default function BloomInvestHome() {
  return (
    <>
      <SEO
        title="Bloom Invest: learn to invest, one small lesson at a time"
        description="Twelve short, free lessons on how investing works, practice with pretend money and a certificate at the end. No account to open and nothing to buy."
        url="https://invest.shebloomswealth.app"
        image="https://invest.shebloomswealth.app/apps/invest/og-image.jpg"
      />
      <Layout>
        <section aria-labelledby="hero-title" className="mx-auto grid max-w-[1120px] gap-10 px-4 pb-16 pt-10 sm:px-6 md:pt-16 lg:grid-cols-[1fr_minmax(0,500px)] lg:items-start lg:gap-14 lg:pb-24">
          <div className="max-w-[560px]">
            <h1 id="hero-title" className="text-[34px] leading-[38px] sm:text-[44px] sm:leading-[48px] lg:text-[60px] lg:leading-[62px]">
              Learn to invest before you put in a single dollar.
            </h1>
            <p className="mt-5 text-[17px] leading-[26px] sm:text-[20px] sm:leading-[30px] text-[var(--bloom-quiet)]">
              {INVEST_LESSONS.length} short lessons, about {INVEST_MINUTES} minutes in all, then practice with pretend money. Free to join, with
              nothing to buy.
            </p>
            <Link href={lessonHref(INVEST_LESSONS[0].slug)} className="mt-8 inline-flex h-12 items-center rounded-full bloom-cta px-6 text-[16px] font-bold">
              Start lesson 1
            </Link>
          </div>

          <nav aria-labelledby="first-worry" className="rounded-[24px] bg-[var(--bloom-lilac)] p-5 sm:p-7">
            <h2 id="first-worry" className="text-[22px] leading-[28px] sm:text-[26px] sm:leading-[32px]">What holds you back from investing?</h2>
            <ul className="mt-5 grid gap-2">
              {FIRST_WORRY.map((w) => (
                <li key={w.slug}>
                  <Link
                    href={lessonHref(w.slug)}
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-lg border border-[var(--bloom-line)] bg-white px-4 py-2 text-[15px] leading-[21px] sm:text-[16px] font-semibold hover:border-[var(--bloom-plum)] hover:text-[var(--bloom-plum)]"
                  >
                    {w.label}
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
                      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section aria-labelledby="lessons-title" className="border-y border-[var(--bloom-line)] bg-white">
          <div className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 lg:py-24">
            <h2 id="lessons-title" className="max-w-[640px] text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">The {INVEST_LESSONS.length} lessons</h2>
            <p className="mt-3 max-w-[640px] text-[var(--bloom-quiet)]">
              From what investing is to fees, risk and retirement. Each lesson ends with a short quiz, and finishing all of them earns you a free
              certificate of completion.
            </p>
            <div className="mt-8">
              <InvestLessons />
            </div>
          </div>
        </section>

        <section aria-labelledby="extras-title" className="mx-auto max-w-[1120px] px-4 pt-16 sm:px-6 lg:pt-24">
          <h2 id="extras-title" className="max-w-[640px] text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px]">Try it safely</h2>
          <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
            {EXTRAS.map((t) => (
              <li key={t.href} className="border-b border-[var(--bloom-line)]">
                <Link href={t.href} className="group block py-5">
                  <p className="font-serif text-[20px] leading-[26px] group-hover:text-[var(--bloom-plum)]">{t.name}</p>
                  <p className="mt-1 text-[15px] leading-[22px] text-[var(--bloom-quiet)]">{t.what}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pansy-title" className="mx-auto mt-16 max-w-[1120px] px-4 sm:px-6 lg:mt-24">
          <div className="grid items-center gap-6 rounded-[24px] border border-[var(--bloom-line)] bg-white p-6 sm:grid-cols-[160px_1fr] sm:p-8">
            <PansyPose pose="explaining" width={150} className="mx-auto sm:mx-0" />
            <div>
              <h2 id="pansy-title" className="text-[23px] leading-[29px] sm:text-[28px] sm:leading-[34px]">Stuck on a word? Ask Pansy.</h2>
              <p className="mt-2 max-w-[560px] text-[var(--bloom-quiet)]">
                Ask what an ETF is, why fees matter or how a bond works. She explains in plain words, any time, and never tells you what to buy.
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

import { useState } from "react";
import { PansyPose } from "@/components/brand/PansyPose";
import type { PansyPoseName } from "@/config/pansyPoses";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, LineChart, PiggyBank, Receipt, ShieldCheck, Target, Trophy } from "lucide-react";
import { Botanical } from "@/components/brand/Botanical";
import { BloomFlower } from "@/components/journey/JourneyBits";
import { StageIcon, type IllustrationName } from "@/components/journey/StageIcon";
import { rememberGoalPick, type GoalPick } from "@/lib/journey/goalPick";
import { STAGES } from "@/lib/journey/stages";
import { BudgetDemo } from "./BudgetDemo";
import { HeroPreview } from "./HeroPreview";
import { IncomeAcademyPromo } from "@/components/income-academy/IncomeAcademyPromo";
import { T } from "@/i18n";

const GOALS: { id: GoalPick; icon: IllustrationName; title: string; bg: string; preview: string[] }[] = [
  {
    id: "manage",
    icon: "budget",
    title: "Manage My Money",
    bg: "var(--tile-pink)",
    preview: ["See where your money goes each month", "Build a budget that fits your life", "Never miss a bill with a simple calendar"],
  },
  {
    id: "debt",
    icon: "debt-payoff",
    title: "Become Debt-Free",
    bg: "var(--tile-mint)",
    preview: ["List every debt in one calm place", "Compare the snowball and avalanche methods", "Follow a payoff plan you can stick to"],
  },
  {
    id: "save",
    icon: "savings",
    title: "Grow My Savings",
    bg: "var(--tile-butter)",
    preview: [
      "Start an emergency fund, even a small one",
      "Try a savings challenge that suits you",
      "Watch your progress grow week by week",
    ],
  },
  {
    id: "invest",
    icon: "investing",
    title: "Learn to Invest",
    bg: "var(--tile-lavender)",
    preview: [
      "Learn how stocks, bonds and funds work",
      "Choose long-term investing or trading education",
      "Practise with pretend money, never real money",
    ],
  },
];

const TOOLS = [
  { icon: Receipt, title: "Bill tracker", body: "Every due date in one place.", href: "/tools/bills" },
  { icon: Target, title: "Budget planner", body: "Pay yourself first, then plan the rest.", href: "/budget" },
  { icon: PiggyBank, title: "Emergency fund", body: "Work out your target and a steady plan.", href: "/tools/emergency-fund" },
  { icon: ShieldCheck, title: "Debt payoff planner", body: "See how long each method takes.", href: "/tools/debt-payoff" },
];

const FAQ = [
  {
    q: "Is She Blooms Wealth really free?",
    a: "Yes. Every lesson, tool and stage of the journey is free. There is no credit card to enter and nothing to pay.",
  },
  {
    q: "Who is Pansy?",
    a: "Pansy is an AI companion who explains things in plain words and suggests your next small step. She is not a licensed financial adviser, and she never guarantees returns or asks you to deposit money.",
  },
  {
    q: "Do I need to know anything about money first?",
    a: "No. Many people start at Stage 1 with a simple money snapshot. You answer a few questions and Pansy suggests where to begin.",
  },
  {
    q: "Do I have to invest or trade with real money?",
    a: "Never. Investing and trading lessons are for learning, and the practice simulator uses pretend money.",
  },
  {
    q: "Can I skip stages or go at my own pace?",
    a: "Yes. Every stage stays open. You can skip what doesn't apply to you, like the debt stage if you have no debt, and come back any time.",
  },
  {
    q: "What do you ask me for?",
    a: "Just your first name, email and the answers you choose to give. We never ask for bank passwords, card numbers or brokerage logins.",
  },
];

// Content is always visible; it only drifts up a little as it scrolls in, so screenshots, crawlers and slow phones still see everything.
const fade = { initial: { y: 14 }, whileInView: { y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.45 } };

function SectionTitle({ eyebrow, title, body, pose }: { eyebrow?: string; title: string; body?: string; pose?: PansyPoseName }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {pose && <PansyPose pose={pose} width={110} decorative className="mx-auto mb-2" />}
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground"><T>{eyebrow}</T></p>}
      <h2 className="mt-2 text-3xl leading-tight text-foreground md:text-4xl"><T>{title}</T></h2>
      {body && <p className="mt-3 text-base leading-relaxed text-muted-foreground"><T>{body}</T></p>}
    </div>
  );
}

export function SignedOutHero() {
  const [openGoal, setOpenGoal] = useState<GoalPick | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-14 pt-10 md:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(70% 50% at 70% 20%, rgba(250,221,225,0.7), transparent 72%)" }}
        />
        <Botanical variant="corner" className="pointer-events-none absolute -left-14 top-40 h-64 w-52 rotate-180 opacity-40" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-2">
          <div className="text-center md:text-left">
            <p className="bloom-rise text-xs font-semibold uppercase tracking-[0.22em] text-[var(--bloom-soft-plum)]">
              <T>Your money. Your confidence. Your future.</T>
            </p>
            <h1 className="bloom-rise-soft mt-4 text-5xl leading-[1.05] text-foreground md:text-6xl" style={{ animationDelay: "120ms" }}>
              <T>It&apos;s Your Time to Bloom.</T>
            </h1>
            <p className="bloom-rise mt-5 text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "240ms" }}>
              <T>From managing your first budget to understanding the stock market, Pansy will guide you through every stage of your financial journey.</T>
            </p>
            <p className="bloom-rise mt-3 text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "300ms" }}>
              <T>Learn at your own pace, celebrate small victories and build financial confidence one step at a time.</T>
            </p>
            <div
              className="bloom-rise mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start"
              style={{ animationDelay: "420ms" }}
            >
              <motion.span whileTap={{ scale: 0.97 }} className="inline-block">
                <Link
                  href="/onboarding"
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-8 text-lg font-semibold text-primary-foreground sm:w-auto"
                >
                  <T>Start My Free Journey</T> <ArrowRight className="h-5 w-5" />
                </Link>
              </motion.span>
              <a
                href="#how-it-works"
                className="inline-flex h-14 items-center justify-center rounded-full border-2 border-primary px-7 text-lg font-semibold text-primary"
              >
                <T>Explore How It Works</T>
              </a>
            </div>
            <p className="mt-4 text-sm font-medium text-muted-foreground"><T>100% Free • No Credit Card Required • Beginner Friendly</T></p>
            <p className="mt-2 text-sm text-muted-foreground">
              <T>Already a member?</T><T>{" "}</T>
              <Link href="/onboarding?mode=login" className="font-semibold text-foreground underline underline-offset-2">
                <T>Sign in</T>
              </Link>
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div aria-hidden className="absolute inset-x-6 bottom-0 top-10 rounded-[40%_40%_2rem_2rem] bg-[var(--tile-pink)]" />
            <Botanical variant="corner" className="pointer-events-none absolute -right-8 -top-2 h-48 w-40 opacity-70" />
            <Botanical variant="bloom" className="pointer-events-none absolute -left-2 bottom-10 h-24 w-20 opacity-80" />
            <PansyPose pose="welcome" width={300} priority className="relative mx-auto max-w-[80%]" />
          </div>
        </div>
      </section>

      {/* Goal cards */}
      <section className="px-4 py-12">
        <SectionTitle
          eyebrow="Start where you are"
          title="What would you like to work on?"
          body="Pick a goal to see what it includes. You can choose it when you sign up."
        />
        <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-2">
          {GOALS.map((g) => {
            const open = openGoal === g.id;
            return (
              <motion.div key={g.id} {...fade} className="rounded-3xl p-4 shadow-[var(--bloom-shadow)]" style={{ background: g.bg }}>
                <button
                  type="button"
                  onClick={() => setOpenGoal(open ? null : g.id)}
                  className="flex w-full items-center gap-3 text-left"
                  aria-expanded={open}
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-card">
                    <StageIcon name={g.icon} size={42} />
                  </span>
                  <span className="flex-1 font-serif text-xl font-semibold text-foreground"><T>{g.title}</T></span>
                  <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="mt-3 rounded-2xl bg-card/85 p-4">
                    <ul className="space-y-1.5 text-sm text-foreground">
                      {g.preview.map((p) => (
                        <li key={p} className="flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <T>{p}</T>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/onboarding?goal=${g.id}`}
                      onClick={() => rememberGoalPick(g.id)}
                      className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                    >
                      <T>Choose this goal</T> <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Meet Pansy */}
      <section className="px-4 py-12">
        <motion.div
          {...fade}
          className="mx-auto grid max-w-4xl items-center gap-6 rounded-[2rem] bg-card p-6 shadow-[var(--bloom-shadow)] md:grid-cols-[1fr_1.2fr] md:p-8"
        >
          <div className="flex justify-center rounded-3xl bg-[var(--tile-lavender)] px-4 pt-6">
            <PansyPose pose="presenting" width={280} className="max-w-full" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground"><T>Meet Pansy</T></p>
            <h2 className="mt-2 text-3xl leading-tight text-foreground"><T>Your AI money companion</T></h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              <T>Pansy explains money in plain words, suggests your next small step and cheers you on. Ask her anything, from &quot;how do I start a budget?&quot; to &quot;what is an ETF?&quot;</T>
            </p>
            <p className="mt-3 rounded-2xl bg-[var(--tile-lavender)] px-4 py-3 text-sm text-foreground">
              <T>Pansy is an AI companion, not a licensed financial adviser. She never guarantees returns or asks you to deposit money.</T>
            </p>
          </div>
        </motion.div>
      </section>

      {/* Seven stages */}
      <section id="how-it-works" className="scroll-mt-20 px-4 py-12">
        <SectionTitle
          pose="explaining"
          eyebrow="How it works"
          title="Seven stages, one small step at a time"
          body="Answer seven quick questions and Pansy suggests where to start. Every stage stays open, so you can explore any of them."
        />
        <ol className="relative mx-auto mt-8 max-w-xl space-y-3 pl-7">
          <span aria-hidden className="absolute bottom-6 left-[10px] top-6 w-[3px] rounded-full bg-[#B9D8B0]" />
          {STAGES.map((s) => (
            <motion.li key={s.id} {...fade} className="relative">
              <span aria-hidden className="absolute -left-7 top-6 h-6 w-6 rounded-full border-[3px] border-[#B9D8B0] bg-card" />
              <div
                className={`flex items-center gap-3 rounded-3xl p-3 ${s.dark ? "text-white" : "text-foreground"}`}
                style={{ background: s.bg }}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card">
                  <StageIcon name={s.icon} size={36} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-75"><T>Stage</T> <T>{s.number}</T></p>
                  <p className="font-serif text-lg font-semibold leading-tight"><T>{s.title}</T></p>
                  <p className="text-sm opacity-80"><T>{s.theme}</T></p>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* Interactive demos */}
      <section className="px-4 py-12">
        <SectionTitle eyebrow="Try it now" title="Learn by doing" body="Two quick examples of how lessons and tools feel inside the app." />
        <div className="mx-auto mt-8 grid max-w-5xl gap-8 lg:grid-cols-2">
          <BudgetDemo />
          <HeroPreview />
        </div>
      </section>

      {/* Budget and savings tools */}
      <section className="px-4 py-12">
        <SectionTitle eyebrow="Budget and savings" title="Simple tools for everyday money" />
        <div className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-2">
          {TOOLS.map(({ icon: Icon, title, body, href }) => (
            <Link
              key={title}
              href={href}
              className="flex items-start gap-3 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] transition hover:-translate-y-0.5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--tile-mint)]">
                <Icon className="h-5 w-5 text-primary" />
              </span>
              <span>
                <span className="block text-lg font-semibold text-foreground"><T>{title}</T></span>
                <span className="block text-sm text-muted-foreground"><T>{body}</T></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Income Academy */}
      <section className="px-4 py-12">
        <IncomeAcademyPromo />
      </section>

      {/* Investing, trading and practice */}
      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
          <motion.div {...fade} className="rounded-3xl bg-[var(--tile-lavender)] p-6">
            <LineChart className="h-6 w-6 text-primary" />
            <h2 className="mt-3 text-2xl text-foreground"><T>Investing and trading education</T></h2>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              <T>Choose long-term investing (stocks, bonds, funds and compound growth) or trading education (candlesticks, structure, liquidity and risk). Lessons are interactive, with charts you tap and mark yourself.</T>
            </p>
          </motion.div>
          <motion.div {...fade} className="rounded-3xl bg-[var(--tile-sky)] p-6">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <h2 className="mt-3 text-2xl text-foreground"><T>Practise without risk</T></h2>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              <T>The practice simulator uses pretend money, so you can try ideas, make mistakes and learn from them. Practice results don&apos;t predict real results.</T>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Garden and achievements */}
      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
          <motion.div {...fade} className="flex items-center gap-4 rounded-3xl bg-[var(--tile-peach)] p-6">
            <BloomFlower fraction={0.55} size={96} />
            <div>
              <h2 className="text-2xl text-foreground"><T>Watch your flower bloom</T></h2>
              <p className="mt-2 text-base text-muted-foreground"><T>Every step you finish adds a petal. Small wins are worth celebrating.</T></p>
            </div>
          </motion.div>
          <motion.div {...fade} className="rounded-3xl bg-[var(--tile-butter)] p-6">
            <div className="flex items-end gap-3">
              <div className="min-w-0 flex-1">
                <Trophy className="h-6 w-6 text-primary" />
                <h2 className="mt-3 text-2xl text-foreground"><T>Badges and friendly leaderboards</T></h2>
              </div>
              <PansyPose pose="celebrating" width={92} decorative className="shrink-0" />
            </div>
            <p className="mt-2 text-base text-muted-foreground">
              <T>Earn a badge for each stage and weekly challenge. Leaderboards celebrate steady learning, not lucky wins.</T>
            </p>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-12">
        <SectionTitle eyebrow="Questions" title="Good to know" pose="thinking" />
        <div className="mx-auto mt-6 max-w-2xl space-y-2">
          {FAQ.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.q} className="rounded-2xl bg-card shadow-[var(--bloom-shadow)]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex min-h-[56px] w-full items-center gap-3 px-4 text-left"
                  aria-expanded={open}
                >
                  <span className="flex-1 font-semibold text-foreground"><T>{f.q}</T></span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && <p className="px-4 pb-4 text-base leading-relaxed text-muted-foreground"><T>{f.a}</T></p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-4 py-14">
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-primary px-6 py-10 text-center text-primary-foreground">
          <Botanical variant="corner" className="pointer-events-none absolute -right-8 -top-4 h-48 w-40 opacity-30" />
          <PansyPose pose="encouraging" width={120} className="mx-auto" />
          <h2 className="mt-3 text-3xl leading-tight md:text-4xl"><T>Your first small step takes five minutes</T></h2>
          <p className="mx-auto mt-3 max-w-md text-base opacity-85">
            <T>Create a free account, answer a few questions, and Pansy will show you where to begin.</T>
          </p>
          <Link
            href="/onboarding"
            className="mt-6 inline-flex h-14 items-center gap-2 rounded-full bg-card px-8 text-lg font-semibold text-foreground"
          >
            <T>Start My Free Journey</T> <ArrowRight className="h-5 w-5" />
          </Link>
          <p className="mt-3 text-sm opacity-80"><T>100% Free • No Credit Card Required • Beginner Friendly</T></p>
        </div>
      </section>

      {/* Educational disclosures (the footer below adds the risk note and legal links) */}
      <section className="px-4">
        <p className="mx-auto max-w-3xl text-center text-xs leading-relaxed text-muted-foreground">
          <T>All examples on this page use made-up numbers. Pansy is an AI companion and her suggestions are for learning and planning. Some pages include affiliate links, which are always labelled, and She Blooms Wealth may earn a commission from them.</T>
        </p>
      </section>
    </>
  );
}

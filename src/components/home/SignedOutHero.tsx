import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, LineChart, MessageCircleHeart, Trophy, Wallet, Lightbulb, Sparkles } from "lucide-react";
import { BloomMark } from "@/components/brand/BloomMark";
import { Botanical } from "@/components/brand/Botanical";
import { RiskNote } from "@/components/RiskNote";
import { sampleAllocation, SAMPLE_PLAN } from "@/data/budget/sample";
import { formatMoney } from "@/lib/budget/money";
import { HeroPreview } from "./HeroPreview";

const PROMISES = [
  { icon: BookOpen, title: "Interactive lessons", body: "Mark zones, tap candles and drag your entry, stop and target, from fair value gaps to order blocks." },
  { icon: LineChart, title: "Practise on real stocks", body: "Use the same chart tools on SPY, Apple and more, with simulated money and a process score for every trade." },
  { icon: Trophy, title: "A community of progress", body: "Learning and practice leaderboards that celebrate steady skill, not lucky wins." },
  { icon: Wallet, title: "Budget & savings with Pansy", body: "Pay yourself first, see the maths clearly, and log your daily spending in seconds." },
  { icon: MessageCircleHeart, title: "Pansy, your companion", body: "Ask about any concept, in your own words, whenever you need it." },
  { icon: Lightbulb, title: "Build income your way", body: "Explore beginner-friendly paths like digital downloads, print on demand and self-publishing." },
  { icon: Sparkles, title: "Options, explained simply", body: "Learn what calls and puts mean, how they work, and why their risks deserve care." },
];

const PATH = ["Lesson: what it is", "Strategy: how to trade it", "Test: your turn", "Practice: try it with pretend money"];

function SavingsPreview() {
  const split = sampleAllocation();
  const money = (cents: number) => formatMoney(cents, SAMPLE_PLAN.currency, "en-US");
  const parts = [
    { label: "Savings first", value: split.save, colour: "var(--bloom-sage)" },
    { label: "Bills", value: split.bills, colour: "var(--bloom-muted)" },
    { label: "Left to spend", value: split.spend, colour: "var(--bloom-blush)" },
  ];
  return (
    <div className="mx-auto mt-6 max-w-md rounded-3xl bg-card p-6 text-left shadow-[var(--bloom-shadow)]">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Example</p>
      <p className="mt-2 text-base text-foreground">Pay of {money(split.pay)}, saving 10% first:</p>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
        {parts.map((part) => (
          <span key={part.label} style={{ width: `${(part.value / split.pay) * 100}%`, background: part.colour }} />
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        {parts.map((part) => (
          <div key={part.label}>
            <dt className="text-muted-foreground">{part.label}</dt>
            <dd className="font-medium text-foreground">{money(part.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function SignedOutHero() {
  return (
    <>
      <section className="relative overflow-hidden px-4 pb-16 pt-12 md:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(56% 42% at 50% 10%, rgba(215,101,131,0.28), transparent 74%), radial-gradient(36% 28% at 84% 34%, rgba(88,132,104,0.13), transparent 78%)" }}
        />
        <Botanical variant="corner" className="pointer-events-none absolute -right-10 -top-4 h-64 w-52 opacity-60" />
        <Botanical variant="corner" className="pointer-events-none absolute -left-14 top-48 h-64 w-52 rotate-180 opacity-40" />
        <Botanical variant="bloom" className="pointer-events-none absolute right-6 top-60 hidden h-24 w-20 opacity-50 md:block" />
        <div className="relative mx-auto max-w-2xl text-center">
          <div className="bloom-grow mx-auto w-fit rounded-full bg-white p-4 shadow-[0_12px_40px_-12px_rgba(171,73,105,0.3)] ring-1 ring-[var(--bloom-blush-soft)]">
            <BloomMark size={84} />
          </div>
          <p className="bloom-rise mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground" style={{ animationDelay: "80ms" }}>
            She Blooms Wealth
          </p>
          <h1 className="bloom-rise-soft mt-4 text-5xl leading-[1.05] text-foreground md:text-7xl" style={{ animationDelay: "140ms" }}>
            Your money journey starts where you are.
          </h1>
          <p className="bloom-rise mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "300ms" }}>
            Learn a side hustle, make a plan for the money you earn, and build stock-market skills with Pansy—one small, understandable step at a time.
          </p>
          <div className="bloom-rise mt-8" style={{ animationDelay: "450ms" }}>
            <motion.span whileTap={{ scale: 0.97 }} whileHover={{ y: -1 }} className="inline-block">
              <Link href="/onboarding" className="group inline-flex h-14 items-center gap-2 rounded-full bg-primary px-9 text-lg font-semibold text-primary-foreground">
                Start Blooming
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </motion.span>
            <p className="mt-3 text-sm text-muted-foreground">No card. Nothing to pay.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Already with us?{" "}
              <Link href="/onboarding?mode=login" className="underline underline-offset-2">Sign in</Link>
            </p>
          </div>
        </div>

        <div className="bloom-rise relative" style={{ animationDelay: "650ms" }}>
          <HeroPreview />
          <SavingsPreview />
        </div>
      </section>

      <section className="border-y border-[var(--bloom-rule)] bg-card/70 px-4 py-14">
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">Wherever you are today</p>
          <h2 className="mt-3 text-center text-4xl text-foreground">There&apos;s a next step that fits your life</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-base leading-relaxed text-muted-foreground">No one starts in the same place. Choose what feels closest, and Pansy will help you find a practical place to begin.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { href: "/side-hustles", eyebrow: "I need more breathing room", title: "I want to earn a little extra", body: "Explore digital products, print on demand and a Kindle publishing path—without promises of quick money.", icon: Lightbulb },
              { href: "/budget", eyebrow: "I want to feel more in control", title: "I want a plan for my money", body: "Start with what comes in, what needs to go out, and a savings goal that feels possible.", icon: Wallet },
              { href: "/lessons", eyebrow: "I’m ready to learn investing", title: "Teach me how stocks work", body: "Start from the beginning with real chart skills, interactive practice and plain English.", icon: LineChart },
              { href: "/options", eyebrow: "I keep hearing about options", title: "Explain calls and puts", body: "Get the basics and understand the risks before deciding whether options belong in your learning journey.", icon: BookOpen },
            ].map(({ href, eyebrow, title, body, icon: Icon }, index) => (
              <Link key={href} href={href} className={`group rounded-3xl border p-6 shadow-[var(--bloom-shadow)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${[
                "border-[#E9B8C7] bg-[#FBEAF0]",
                "border-[#B7D0BD] bg-[#EDF5EE]",
                "border-[#E5CBA6] bg-[#FBF1E3]",
                "border-[#CDBBDD] bg-[#F3EDF8]",
              ][index]}`}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/75 shadow-sm"><Icon className="h-6 w-6 text-primary" aria-hidden="true" /></span>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
                <h3 className="mt-2 font-serif text-2xl text-foreground">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{body}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Take this step <ArrowUpRight className="h-4 w-4" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--bloom-rule)] px-4 py-14">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-4xl text-foreground">A precise way to learn</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {PROMISES.map(({ icon: Icon, title, body }, index) => (
              <div key={title} className={`rounded-3xl border p-6 ${index % 3 === 0 ? "border-[#E9B8C7] bg-[#FBEAF0]" : index % 3 === 1 ? "border-[#B7D0BD] bg-[#EDF5EE]" : "border-[#E5CBA6] bg-[#FBF1E3]"}`}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-primary shadow-sm"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-4 text-2xl text-foreground">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14">
        <div className="mx-auto max-w-xl">
          <h2 className="text-center text-4xl text-foreground">Every lesson, four calm stages</h2>
          <ol className="mt-8">
            {PATH.map((step, index) => (
              <li key={step} className="flex items-baseline gap-5 border-b border-[var(--bloom-rule)] py-4 last:border-b-0">
                <span className="font-serif text-2xl text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                <span className="text-lg text-foreground">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <Link href="/onboarding" className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground transition-transform active:scale-95">
              Start my first lesson
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-xl px-4 pt-4">
        <RiskNote />
      </div>
    </>
  );
}

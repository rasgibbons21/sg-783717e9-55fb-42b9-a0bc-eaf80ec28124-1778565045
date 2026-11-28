import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, CircleHelp, Clock3, ShieldAlert, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { RiskNote } from "@/components/RiskNote";

const TERMS = [
  { name: "Premium", short: "The price", detail: "The amount paid to buy an option. A buyer can lose the entire premium." },
  { name: "Strike", short: "The contract price", detail: "The price at which the holder may buy or sell, subject to the contract terms." },
  { name: "Expiration", short: "The deadline", detail: "The date after which the option contract ends." },
  { name: "Contract size", short: "The amount covered", detail: "A standard US equity option usually represents 100 shares, though adjusted contracts can differ. Check the contract details." },
];

const DRILLS = [
  { answer: "call", prompt: "A contract that may give its buyer the right to buy shares at a set price is a…" },
  { answer: "put", prompt: "A contract that may give its buyer the right to sell shares at a set price is a…" },
];

export default function OptionsPage() {
  const [selected, setSelected] = useState<"call" | "put">("call");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const correctCount = DRILLS.filter((drill, index) => answers[index] === drill.answer).length;

  return (
    <>
      <SEO title="Options Basics - She Blooms Wealth" description="Learn calls, puts, key options terms and risks through a clear beginner lesson with Pansy." />
      <Layout>
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:pt-10">
          <section className="relative isolate overflow-hidden rounded-[2rem] bg-[var(--bloom-ink)] px-6 py-8 text-[var(--bloom-paper)] shadow-[var(--bloom-shadow-lift)] sm:px-10 sm:py-11">
            <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-80 w-80 rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(circle, rgba(196,165,116,.42), transparent 68%)" }} />
            <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(circle, rgba(127,146,119,.65), transparent 68%)" }} />
            <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_.8fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#E7D4B4]"><Sparkles className="h-3.5 w-3.5" />Options, from the beginning</span>
                <h1 className="mt-5 max-w-xl font-serif text-4xl leading-[1.08] sm:text-6xl">A call. A put. <span className="text-[#D8C19A]">Let’s make it make sense.</span></h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">Start with what each contract means, what it costs, and what you could lose. No jargon test. No pressure to place a trade.</p>
                <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/70"><span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" />5 minute read</span><span aria-hidden="true">·</span><span>2 quick drills</span><span aria-hidden="true">·</span><span>Free</span></div>
              </div>

              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm sm:p-5">
                <p className="px-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/55">Choose a contract</p>
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-black/20 p-1.5" role="tablist" aria-label="Option contract type">
                  {(["call", "put"] as const).map((type) => <button key={type} id={`tab-${type}`} type="button" role="tab" aria-selected={selected === type} aria-controls="contract-card" onClick={() => setSelected(type)} className={`min-h-11 rounded-xl text-sm font-semibold capitalize transition-all ${selected === type ? "bg-[var(--bloom-paper)] text-[var(--bloom-ink)] shadow-md" : "text-white/70 hover:text-white"}`}>{type}</button>)}
                </div>
                <div id="contract-card" role="tabpanel" aria-labelledby={`tab-${selected}`} className="mt-4 rounded-2xl bg-[var(--bloom-paper)] p-5 text-[var(--bloom-ink)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--bloom-muted)]">A buyer’s right</p>
                  <p className="mt-2 font-serif text-3xl">{selected === "call" ? "Buy shares" : "Sell shares"}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--bloom-muted)]">A {selected} buyer pays a premium for the right, not the obligation, to {selected === "call" ? "buy" : "sell"} shares at the strike price under the contract terms.</p>
                  <div className="mt-4 flex items-center gap-2 border-t border-[var(--bloom-rule)] pt-4 text-xs font-medium text-[var(--bloom-sage-text)]"><Check className="h-4 w-4" />You can learn the words before deciding what to do.</div>
                </div>
              </div>
            </div>
          </section>

          <nav className="mt-5 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Lesson sections">
            {["01 · Understand", "02 · Learn the words", "03 · Try a drill"].map((item, index) => <a key={item} href={`#options-step-${index + 1}`} className="rounded-2xl border border-[var(--bloom-rule)] bg-card px-3 py-3 text-center text-xs font-semibold text-foreground transition-colors hover:bg-secondary sm:text-sm">{item}</a>)}
          </nav>

          <section id="options-step-1" className="mt-10 scroll-mt-6">
            <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bloom-sage-text)]">01 · The building blocks</p><h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Two contracts, two rights</h2></div><span className="hidden text-sm text-muted-foreground sm:inline">Tap a call or put in the panel above</span></div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <article className={`relative overflow-hidden rounded-[1.75rem] border bg-card p-6 shadow-[var(--bloom-shadow)] transition-all ${selected === "call" ? "border-[var(--bloom-sage)] ring-1 ring-[var(--bloom-sage)]" : "border-[var(--bloom-rule)]"}`}>
                <div className="flex items-center justify-between"><span className="rounded-full bg-[var(--bloom-sage-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--bloom-sage-text)]">Call</span><span className="font-serif text-3xl text-[var(--bloom-sage-text)]">01</span></div>
                <h3 className="mt-5 font-serif text-3xl text-foreground">The right to buy</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">A call buyer pays a premium for the right—but not the obligation—to buy the underlying shares at the strike price, subject to the contract terms.</p>
                <button type="button" onClick={() => setSelected("call")} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--bloom-rule)] px-4 text-sm font-semibold text-foreground hover:bg-secondary">Explore calls <ArrowUpRight className="h-4 w-4" /></button>
              </article>
              <article className={`relative overflow-hidden rounded-[1.75rem] border bg-card p-6 shadow-[var(--bloom-shadow)] transition-all ${selected === "put" ? "border-[var(--bloom-blush)] ring-1 ring-[var(--bloom-blush)]" : "border-[var(--bloom-rule)]"}`}>
                <div className="flex items-center justify-between"><span className="rounded-full bg-[var(--bloom-blush-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--bloom-alert)]">Put</span><span className="font-serif text-3xl text-[var(--bloom-alert)]">02</span></div>
                <h3 className="mt-5 font-serif text-3xl text-foreground">The right to sell</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">A put buyer pays a premium for the right—but not the obligation—to sell the underlying shares at the strike price, subject to the contract terms.</p>
                <button type="button" onClick={() => setSelected("put")} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--bloom-rule)] px-4 text-sm font-semibold text-foreground hover:bg-secondary">Explore puts <ArrowUpRight className="h-4 w-4" /></button>
              </article>
            </div>
            <p className="mt-4 rounded-2xl bg-[var(--bloom-paper)] px-4 py-3 text-sm leading-relaxed text-muted-foreground">The right itself does not predict what a stock will do. Option prices can move for many reasons, including the stock price, time and volatility.</p>
          </section>

          <section id="options-step-2" className="mt-10 scroll-mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bloom-sage-text)]">02 · Learn the words</p>
            <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">The small print, in plain English</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TERMS.map((term, index) => <article key={term.name} className="rounded-2xl border border-[var(--bloom-rule)] bg-card p-4 shadow-[var(--bloom-shadow)]"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary font-serif text-lg text-foreground">0{index + 1}</span><h3 className="mt-4 text-base font-semibold text-foreground">{term.name}</h3><p className="mt-1 text-xs font-medium uppercase tracking-wide text-[var(--bloom-muted)]">{term.short}</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{term.detail}</p></article>)}
            </div>
          </section>

          <section className="mt-10 grid gap-5 md:grid-cols-[.85fr_1.15fr]">
            <aside className="rounded-[1.75rem] border border-[var(--bloom-blush)] bg-[var(--bloom-blush-soft)] p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card text-[var(--bloom-alert)]"><ShieldAlert className="h-5 w-5" /></span>
              <h2 className="mt-4 font-serif text-3xl text-foreground">Risk comes first</h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground">Options are complex and can move quickly. An option buyer can lose the full premium. Some options seller positions can have very large or theoretically unlimited losses.</p>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-foreground">They are not a shortcut for investing with less money. It is okay to stop at learning the basics.</p>
            </aside>

            <section id="options-step-3" className="scroll-mt-6 rounded-[1.75rem] border border-[var(--bloom-rule)] bg-card p-5 shadow-[var(--bloom-shadow)] sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bloom-sage-text)]">03 · Your practice drill</p><h2 className="mt-2 font-serif text-3xl text-foreground">Match the right</h2><p className="mt-1 text-sm text-muted-foreground">Two quick reps. Try again as often as you like.</p></div><span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{correctCount} / {DRILLS.length} right</span></div>
              <div className="mt-5 space-y-3">
                {DRILLS.map((drill, index) => <fieldset key={drill.answer} className="rounded-2xl bg-[var(--bloom-paper)] p-4"><legend className="font-medium leading-relaxed text-foreground">{drill.prompt}</legend><div className="mt-3 grid grid-cols-2 gap-2">{(["call", "put"] as const).map((choice) => { const active = answers[index] === choice; const isRight = active && choice === drill.answer; return <button key={choice} type="button" aria-pressed={active} onClick={() => setAnswers((current) => ({ ...current, [index]: choice }))} className={`min-h-11 rounded-xl border text-sm font-semibold capitalize transition-colors ${active ? isRight ? "border-[var(--bloom-sage)] bg-[var(--bloom-sage-soft)] text-[var(--bloom-sage-text)]" : "border-[var(--bloom-alert)] bg-[var(--bloom-alert-soft)] text-[var(--bloom-alert)]" : "border-[var(--bloom-rule)] bg-card text-foreground hover:bg-secondary"}`}>{choice}</button>; })}</div>{answers[index] && <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground" role="status"><Check className="h-4 w-4 text-[var(--bloom-sage-text)]" />{answers[index] === drill.answer ? "You’ve got it." : `A ${drill.answer} gives the buyer that right. Try once more if you like.`}</p>}</fieldset>)}
              </div>
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-secondary p-4"><CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-[var(--bloom-sage-text)]" /><p className="text-sm leading-relaxed text-foreground"><strong>A note from Pansy:</strong> “Getting the words right is a real first step. You don’t need to place a trade to keep learning.”</p></div>
            </section>
          </section>

          <section className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link href="/lessons" className="group flex items-center justify-between rounded-2xl bg-[var(--bloom-ink)] p-5 text-[var(--bloom-paper)] transition-transform hover:-translate-y-0.5"><span><span className="block text-xs font-semibold uppercase tracking-wide text-[#D8C19A]">Start with stock skills</span><span className="mt-1 block font-serif text-xl">Learn charts step by step</span></span><ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
            <Link href="/brokers" className="group flex items-center justify-between rounded-2xl border border-[var(--bloom-rule)] bg-card p-5 transition-transform hover:-translate-y-0.5"><span><span className="block text-xs font-semibold uppercase tracking-wide text-[var(--bloom-sage-text)]">Just exploring?</span><span className="mt-1 block font-serif text-xl text-foreground">Compare platforms</span><span className="mt-1 block text-xs text-muted-foreground">Terms and availability vary by location.</span></span><ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1" /></Link>
          </section>

          <section className="mt-6 rounded-2xl bg-[var(--bloom-paper)] p-4 text-sm leading-relaxed text-muted-foreground">
            <p>Learn more from the <a className="font-medium text-foreground underline underline-offset-2" href="https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-63" target="_blank" rel="noreferrer">SEC Investor Bulletin on options</a> and the <a className="font-medium text-foreground underline underline-offset-2" href="https://www.optionseducation.org/optionsoverview/options-basics" target="_blank" rel="noreferrer">Options Industry Council basics guide</a>. Some broker or platform links may earn She Blooms Wealth a commission; the disclosure is shown on the broker page.</p>
          </section>
          <div className="mt-6"><RiskNote /></div>
        </main>
      </Layout>
    </>
  );
}

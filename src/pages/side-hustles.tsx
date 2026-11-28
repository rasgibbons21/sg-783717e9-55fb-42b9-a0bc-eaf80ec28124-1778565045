import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, CircleDollarSign, Palette, Printer, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { RiskNote } from "@/components/RiskNote";

const PATHS = [
  {
    id: "digital",
    title: "Make a digital product",
    subtitle: "Turn something you know into a useful download.",
    icon: Palette,
    steps: [
      ["Notice a real need", "Write down a small problem you understand: planning meals, tracking a habit, organising a budget, or learning a skill."],
      ["Sketch the simplest helpful version", "Choose one person and one job for your product. A checklist, worksheet, template or short guide can be enough to begin."],
      ["Make and review it", "Create a draft with tools you can access. Check spelling, accessibility, permissions and whether every page is genuinely useful."],
      ["Choose a place to share it", "Compare platform fees, payout rules, taxes and audience fit before listing. Keep a record of costs and sales."],
    ],
  },
  {
    id: "print",
    title: "Try print on demand",
    subtitle: "Create a design and learn how made-to-order products work.",
    icon: Printer,
    steps: [
      ["Pick a specific audience", "Think about a community or interest you know well. Avoid copying protected names, characters, logos or artwork."],
      ["Create an original design", "Start with one product and a simple design. Check the provider's print area, file rules and sample options."],
      ["Understand the numbers", "Compare the base cost, platform fees, shipping, taxes and refunds. A sale does not automatically mean a profit."],
      ["Test before you promote", "Review a sample when possible, write an accurate listing and set expectations for delivery and returns."],
    ],
  },
  {
    id: "kindle",
    title: "Begin your Kindle journey",
    subtitle: "Explore writing and publishing a book at a pace that works for you.",
    icon: BookOpen,
    steps: [
      ["Choose the reader first", "Who do you hope to help or entertain? Read books in the category and notice what readers value."],
      ["Plan a small, finishable book", "Draft a one-page outline and a realistic writing schedule. A clear short guide can be a better first project than a huge manuscript."],
      ["Edit and prepare carefully", "Revise for clarity, check facts and rights, then review the platform's current formatting and cover requirements."],
      ["Publish with honest expectations", "Read current royalty, pricing, tax and exclusivity terms before publishing. Sales and earnings are never guaranteed."],
    ],
  },
  {
    id: "services",
    title: "Start with a simple service",
    subtitle: "Use a skill you already have to solve a small, clear problem.",
    icon: CircleDollarSign,
    steps: [
      ["List skills people already ask you for", "Examples might include proofreading, tutoring, organising, design support or admin help."],
      ["Shape one small offer", "Describe the task, what the client receives, the timeline and what is outside the scope."],
      ["Set a sustainable price", "Include preparation, delivery time, platform costs and taxes. Keep agreements and invoices in writing."],
      ["Ask for thoughtful feedback", "Start with a manageable project and use feedback to improve the service before taking on more."],
    ],
  },
];

export default function SideHustlesPage() {
  const [selected, setSelected] = useState(PATHS[0].id);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sbw-side-hustle-progress-v1");
      if (saved) setChecked(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // Progress remains usable for this visit when local storage is unavailable.
    }
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem("sbw-side-hustle-progress-v1", JSON.stringify(checked));
    } catch {
      // Storage can be disabled by the browser.
    }
  }, [checked]);
  const path = useMemo(() => PATHS.find((item) => item.id === selected) ?? PATHS[0], [selected]);
  const complete = path.steps.filter((_, index) => checked[`${path.id}-${index}`]).length;

  return (
    <>
      <SEO title="Side Hustle Learning - She Blooms Wealth" description="Explore beginner-friendly lessons on digital products, print on demand, Kindle publishing and small services with Pansy." />
      <Layout>
        <main className="mx-auto max-w-3xl px-4 py-8 pb-28">
          <section className="rounded-[2rem] bg-secondary p-6 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Your first step can be small</p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl leading-tight text-foreground sm:text-5xl">Build a little more room to grow.</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">Maybe investing feels far away because money is already spoken for. That is a real place to start. Learn practical ways to explore extra income, understand the costs, and decide what fits your time and life.</p>
            <div className="mt-5 rounded-2xl border border-[var(--bloom-rule)] bg-card/80 p-4">
              <p className="font-serif text-lg text-foreground">A note from Pansy</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">“You do not need to have it all figured out today. Let’s pick one idea, learn the real steps, and see whether it feels right for you.”</p>
            </div>
          </section>

          <section className="mt-8" aria-labelledby="choose-path">
            <div className="flex items-end justify-between gap-3">
              <div><p className="text-sm text-muted-foreground">Choose a path to explore</p><h2 id="choose-path" className="mt-1 font-serif text-3xl text-foreground">What sounds like you?</h2></div>
              <span className="hidden text-sm text-muted-foreground sm:inline">Free, self-paced lessons</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PATHS.map(({ id, title, subtitle, icon: Icon }) => (
                <button key={id} type="button" onClick={() => setSelected(id)} aria-pressed={selected === id} className={`min-h-28 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected === id ? "border-primary bg-accent/60" : "border-[var(--bloom-rule)] bg-card hover:bg-secondary"}`}>
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="mt-3 block font-semibold text-foreground">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{subtitle}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-3xl border border-[var(--bloom-rule)] bg-card p-5 shadow-[var(--bloom-shadow)] sm:p-7" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Your learning sheet</p><h2 className="mt-2 font-serif text-3xl text-foreground">{path.title}</h2><p className="mt-1 text-muted-foreground">{path.subtitle}</p></div>
              <span className="rounded-full bg-secondary px-3 py-1.5 text-sm text-foreground">{complete} of {path.steps.length} explored</span>
            </div>
            <ol className="mt-6 space-y-3">
              {path.steps.map(([title, body], index) => {
                const key = `${path.id}-${index}`;
                return <li key={key} className="rounded-2xl bg-[var(--bloom-paper)] p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" checked={Boolean(checked[key])} onChange={(event) => setChecked((current) => ({ ...current, [key]: event.target.checked }))} className="mt-1 h-5 w-5 accent-[var(--bloom-sage)]" />
                    <span className="min-w-0 flex-1"><span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Step {index + 1}</span><span className="mt-1 block font-semibold text-foreground">{title}</span><span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{body}</span></span>
                    {checked[key] && <Check className="mt-1 h-5 w-5 shrink-0 text-primary" aria-label="Explored" />}
                  </label>
                </li>;
              })}
            </ol>
            <p className="mt-5 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Your checkmarks are saved on this device. Every business has costs and uncertainty; these lessons cannot promise earnings.</p>
          </section>

          <section className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href="/budget" className="flex items-center justify-between rounded-2xl bg-accent/50 p-5"><span><span className="block font-semibold text-foreground">Plan what you earn</span><span className="mt-1 block text-sm text-muted-foreground">Make a calm budget with Pansy.</span></span><ArrowRight className="h-5 w-5 text-primary" /></Link>
            <Link href="/lessons" className="flex items-center justify-between rounded-2xl bg-accent/50 p-5"><span><span className="block font-semibold text-foreground">Learn stocks from zero</span><span className="mt-1 block text-sm text-muted-foreground">Build investing skills at your pace.</span></span><ArrowRight className="h-5 w-5 text-primary" /></Link>
          </section>
          <div className="mt-6 rounded-3xl bg-primary p-5 text-primary-foreground sm:flex sm:items-center sm:justify-between sm:gap-4">
            <div><h2 className="font-serif text-2xl">Want Pansy to keep your progress?</h2><p className="mt-1 text-sm opacity-85">Join free and save your learning journey.</p></div>
            <Link href="/onboarding?returnTo=%2Fside-hustles" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-5 font-semibold text-foreground sm:mt-0">Start free <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-6"><RiskNote /></div>
        </main>
      </Layout>
    </>
  );
}

import Link from "next/link";
import { BookOpen, LineChart, MessageCircleHeart, Trophy, Wallet, Lightbulb, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { RiskNote } from "@/components/RiskNote";
import { BloomMark } from "@/components/brand/BloomMark";

const OFFERS = [
  { icon: BookOpen, title: "Interactive lessons", body: "26 lessons from reading a chart to fair value gaps, order blocks and the full execution checklist." },
  { icon: LineChart, title: "Practice with structure", body: "Plan trades on real US stocks with simulated money, and get a process score for every one." },
  { icon: Trophy, title: "Leaderboards", body: "One for learning and one for practice gains, so progress is visible and shared." },
  { icon: Wallet, title: "Budget & savings with Pansy", body: "Pay yourself first, see the maths of your plan, log daily spending, and celebrate savings milestones." },
  { icon: MessageCircleHeart, title: "Pansy", body: "Your AI learning companion, who explains any concept precisely, whenever you ask." },
  { icon: Lightbulb, title: "Side-hustle learning", body: "Explore digital products, print on demand, Kindle publishing and small services, with costs and expectations explained." },
  { icon: Sparkles, title: "Options basics", body: "Learn calls, puts and key risks in plain language before you decide what you want to study next." },
];

const FAQS = [
  { q: "What is She Blooms Wealth?", a: "A free learning space for women at different money stages: side-hustle basics, budgeting, stock analysis and options education." },
  { q: "Is it really free?", a: "Yes. There's no card, no paywall and nothing to pay. We may earn a commission if you sign up through some broker or platform links, at no extra cost to you." },
  { q: "Who is Pansy?", a: "Pansy is the AI learning companion. She explains money and market concepts in plain language, but doesn't give personal advice or trade calls." },
  { q: "Does the app tell me what to trade or what business to start?", a: "No. The lessons teach concepts and ways to evaluate choices. They don't provide personal investment or business advice, or promise results." },
  { q: "Is practice money real?", a: "No. Practice and its leaderboard use simulated money, and practice results don't predict real results." },
  { q: "Can I use it anywhere?", a: "Learning is available broadly. Broker and platform availability depends on where you live." },
];

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About She Blooms Wealth"
        description="A free learning journey for women: side-hustle skills, budgeting, stock analysis and options basics with Pansy."
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />
      <Layout>
        <div className="mx-auto max-w-2xl space-y-12 px-4 py-12">
          <header className="text-center">
            <div className="mx-auto w-fit">
              <BloomMark size={52} />
            </div>
            <h1 className="mt-5 text-5xl leading-tight text-foreground">Start from where you are</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              She Blooms Wealth is for the woman figuring out her next step. Maybe she wants extra income, a steadier money plan, or a clear way to learn investing. Pansy meets her there and helps her move forward without pressure.
            </p>
          </header>

          <section className="grid gap-4 sm:grid-cols-2" aria-label="What Bloom offers">
            {OFFERS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-3xl border border-[var(--bloom-rule)] bg-card p-6">
                <Icon className="h-5 w-5 text-[var(--bloom-gold)]" />
                <h2 className="mt-3 text-2xl text-foreground">{title}</h2>
                <p className="mt-1 text-base text-muted-foreground">{body}</p>
              </div>
            ))}
          </section>

          <section aria-labelledby="questions">
            <h2 id="questions" className="text-4xl text-foreground">Common questions</h2>
            <dl className="mt-6 divide-y divide-[var(--bloom-rule)]">
              {FAQS.map(({ q, a }) => (
                <div key={q} className="py-4">
                  <dt className="text-lg font-medium text-foreground">{q}</dt>
                  <dd className="mt-1 text-base leading-relaxed text-muted-foreground">{a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="text-center">
            <Link href="/onboarding" className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground transition-transform active:scale-95">
              Start free
            </Link>
          </div>

          <RiskNote />
          <p className="text-center text-sm text-muted-foreground">She Blooms Wealth is operated by Cinder Vault Enterprises LLC.</p>
        </div>
      </Layout>
    </>
  );
}

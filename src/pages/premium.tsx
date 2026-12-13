import { Check } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { RiskNote } from "@/components/RiskNote";
import { FREE_PLAN, PREMIUM_ENABLED, PREMIUM_PLAN, PREMIUM_PRICES } from "@/config/premium";

export default function PremiumPage() {
  const price = [PREMIUM_PRICES.monthly && `${PREMIUM_PRICES.monthly} a month`, PREMIUM_PRICES.yearly && `${PREMIUM_PRICES.yearly} a year`].filter(Boolean).join(" or ");

  return (
    <>
      <SEO title="Free and Premium - She Blooms Wealth" description="What's free in She Blooms Wealth and what Premium adds." />
      <Layout>
        <div className="mx-auto max-w-2xl space-y-6 px-4 py-6">
          <header className="rounded-3xl border border-[var(--bloom-rule)] bg-card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Plans</p>
            <h1 className="mt-2 text-4xl leading-tight text-foreground">Free and Premium</h1>
            <p className="mt-3 text-base text-muted-foreground">
              {PREMIUM_ENABLED ? (price ? `Premium is ${price}.` : "Premium pricing is coming soon.") : "Everything in She Blooms Wealth is free for now, including the Premium tools below."}
            </p>
          </header>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-[var(--bloom-rule)] p-5">
              <h2 className="text-2xl text-foreground">Free</h2>
              <ul className="mt-3 space-y-2">
                {FREE_PLAN.map((item) => (
                  <li key={item} className="flex gap-2 text-base text-foreground"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-primary bg-card p-5">
              <h2 className="text-2xl text-foreground">Premium</h2>
              <p className="mt-1 text-sm text-muted-foreground">Everything in Free, plus:</p>
              <ul className="mt-3 space-y-2">
                {PREMIUM_PLAN.map((item) => (
                  <li key={item.feature} className="flex gap-2 text-base text-foreground"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{item.label}</li>
                ))}
              </ul>
            </div>
          </section>

          <p className="text-sm text-muted-foreground">Premium tools help you learn and plan. They don&apos;t predict the market or promise any result.</p>
          <RiskNote />
        </div>
      </Layout>
    </>
  );
}

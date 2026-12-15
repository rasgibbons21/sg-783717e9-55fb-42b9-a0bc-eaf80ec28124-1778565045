import Link from "next/link";
import { Lightbulb, Search, Sprout, Wrench } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansyPose } from "@/components/brand/PansyPose";
import { TINT_BG } from "@/config/homeBlocks";

const STEPS = [
  { icon: Search, title: "Find a real problem", body: "Start from what people actually struggle with, not from a product you want to make.", tint: "mint" as const },
  { icon: Lightbulb, title: "Shape the idea", body: "Turn the problem into a clear product idea with a buyer, a format and a price.", tint: "butter" as const },
  { icon: Wrench, title: "Build and check", body: "Plan the product, work out the numbers and get it ready to launch.", tint: "lavender" as const },
];

export default function BloomProductLab() {
  return (
    <>
      <SEO title="Bloom Product Lab" description="Discover ideas. Create products. Grow your income. Find a real problem and shape it into your next digital product." />
      <Layout>
        <div className="mx-auto max-w-4xl px-4 py-6">
          <section className="overflow-hidden rounded-3xl bg-card p-6 shadow-[var(--bloom-shadow)] sm:p-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="flex-1">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-primary">
                  <Sprout className="h-4 w-4" aria-hidden /> Bloom Product Lab
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold leading-tight sm:text-4xl">Your Next Digital Product Starts With a Real Problem.</h1>
                <p className="mt-3 text-muted-foreground">Discover ideas. Create products. Grow your income.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/income-academy/tools/printable-ideas" className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
                    Plan a product idea
                  </Link>
                  <Link href="/income-academy/digital-products" className="rounded-full border border-primary px-5 py-3 font-semibold text-primary">
                    Take the Digital Products course
                  </Link>
                </div>
              </div>
              <PansyPose pose="laptop" width={200} />
            </div>
          </section>

          <section className="mt-8 grid gap-3 sm:grid-cols-3" aria-label="How the Lab works">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-2xl p-4" style={{ background: TINT_BG[s.tint] }}>
                <s.icon className="h-6 w-6 text-primary" aria-hidden />
                <p className="mt-2 font-semibold">
                  {i + 1}. {s.title}
                </p>
                <p className="text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </section>

          <section className="mt-8 rounded-2xl bg-secondary p-5">
            <h2 className="font-serif text-xl font-semibold">The full Lab is being built</h2>
            <p className="mt-1 text-sm">
              Niche discovery, a problem finder, idea scoring and a product workspace are on the way. Until then, these tools already work:
            </p>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/calculators/product-revenue">Digital product revenue calculator</Link></li>
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/calculators/pricing">Pricing calculator</Link></li>
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/calculators/startup-cost">Startup cost calculator</Link></li>
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/launch-planner">Business launch planner</Link></li>
            </ul>
          </section>
        </div>
      </Layout>
    </>
  );
}

import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { Lightbulb, Search, Sprout, Trash2, Wrench } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansyPose } from "@/components/brand/PansyPose";
import { PansySays } from "@/components/journey/JourneyBits";
import { MilestoneTrail, SeedLoader } from "@/components/lab/LabBits";
import { TINT_BG } from "@/config/homeBlocks";
import { NICHES } from "@/data/lab/niches";
import { newProject } from "@/lib/lab/model";
import { useLab } from "@/lib/lab/useLab";
import { useLabPlan } from "@/lib/lab/useLabPlan";

const STEPS = [
  { icon: Search, title: "Find a real problem", body: "Start from what people actually struggle with, and write down where you saw it.", tint: "mint" as const },
  { icon: Lightbulb, title: "Shape the idea", body: "Check the problem, score it from your own notes and pick a product format.", tint: "butter" as const },
  { icon: Wrench, title: "Build and launch", body: "Outline the product, work out the price and tick off your launch checks.", tint: "lavender" as const },
];

export default function BloomProductLab() {
  const router = useRouter();
  const { state, ready, save, signedIn, mode } = useLab();
  const [name, setName] = useState("");
  const { plan, limits } = useLabPlan();
  const atLimit = state.projects.length >= limits.projects;

  const start = () => {
    if (atLimit) return;
    const p = newProject(name || "My first product", null);
    save((s) => ({ projects: [p, ...s.projects] }));
    void router.push(`/lab/project?id=${p.id}`);
  };
  const remove = (id: string, label: string) => {
    if (window.confirm(`Delete "${label}"? This can't be undone.`)) save((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
  };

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
                  <a href="#start" className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">Start a project</a>
                  <Link href="/lab/niches" className="rounded-full border border-primary px-5 py-3 font-semibold text-primary">Explore niches</Link>
                </div>
              </div>
              <PansyPose pose="laptop" width={200} />
            </div>
          </section>

          <section className="mt-8 grid gap-3 sm:grid-cols-3" aria-label="How the Lab works">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-2xl p-4" style={{ background: TINT_BG[s.tint] }}>
                <s.icon className="h-6 w-6 text-primary" aria-hidden />
                <p className="mt-2 font-semibold">{i + 1}. {s.title}</p>
                <p className="text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </section>

          <section id="start" className="mt-8">
            <h2 className="font-serif text-2xl font-semibold">Your projects</h2>
            {!ready ? (
              <SeedLoader />
            ) : (
              <>
                {atLimit ? (
                  <div className="mt-3 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                    <p className="text-sm">You have {state.projects.length} projects, the most on the {limits.name} plan. Delete one to start another{plan === "free" ? ", or see the plans for room for more." : "."}</p>
                    {plan === "free" && <Link href="/lab/plans" className="mt-3 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">See Lab plans</Link>}
                  </div>
                ) : (
                <form
                  className="mt-3 flex flex-col gap-2 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    start();
                  }}
                >
                  <label className="sr-only" htmlFor="lab-name">Project name</label>
                  <input id="lab-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Name your project, like Toddler routine planner" className="flex-1 rounded-xl border border-border bg-background px-3 py-2" />
                  <button type="submit" className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Start a project</button>
                </form>
                )}
                {state.projects.length === 0 ? (
                  <div className="mt-4">
                    <PansySays pose="encouraging">No projects yet. Start one above, or explore niches if you're not sure where to begin.</PansySays>
                  </div>
                ) : (
                  <ul className="mt-4 grid gap-3">
                    {state.projects.map((p) => (
                      <li key={p.id} className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link href={`/lab/project?id=${p.id}`} className="font-semibold text-primary hover:underline">{p.name}</Link>
                            <p className="text-xs text-muted-foreground">
                              {NICHES.find((n) => n.id === p.nicheId)?.title ?? "No niche picked"} · {p.problems.length} problem{p.problems.length === 1 ? "" : "s"}
                            </p>
                          </div>
                          <button type="button" onClick={() => remove(p.id, p.name)} className="rounded-full p-2 text-muted-foreground hover:bg-secondary" aria-label={`Delete ${p.name}`}>
                            <Trash2 className="h-4 w-4" aria-hidden />
                          </button>
                        </div>
                        <div className="mt-3"><MilestoneTrail project={p} compact /></div>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  {limits.name} plan · {state.projects.length} of {limits.projects} projects ·{" "}
                  <Link href="/lab/plans" className="font-semibold text-primary hover:underline">Plans</Link>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {mode === "account" ? "Your projects are saved to your account, so they follow you to any device." : signedIn ? "Your projects are saved on this device for your account." : "Your projects are saved on this device. Sign in to keep them with your account."}
                </p>
              </>
            )}
          </section>

          <section className="mt-8 rounded-2xl bg-secondary p-5">
            <h2 className="font-serif text-xl font-semibold">Helpful tools</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <li><Link className="font-semibold text-primary hover:underline" href="/income-academy/digital-products">Create Your First Digital Product course</Link></li>
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/calculators/product-revenue">Digital product revenue calculator</Link></li>
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/calculators/pricing">Pricing calculator</Link></li>
              <li><Link className="font-semibold text-primary hover:underline" href="/tools/launch-planner">Business launch planner</Link></li>
            </ul>
          </section>
        </div>
      </Layout>
    </>
  );
}

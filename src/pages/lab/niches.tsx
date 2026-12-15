import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays } from "@/components/journey/JourneyBits";
import { NICHES } from "@/data/lab/niches";
import { newProject } from "@/lib/lab/model";
import { useLab } from "@/lib/lab/useLab";
import { useLabPlan } from "@/lib/lab/useLabPlan";

export default function LabNiches() {
  const router = useRouter();
  const { save, state } = useLab();
  const { limits } = useLabPlan();
  const [q, setQ] = useState("");
  const shown = NICHES.filter((n) => `${n.title} ${n.who} ${n.examples.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()));

  const startWith = (id: string, title: string) => {
    // At the plan's project limit, send her to the Lab home, which explains the limit.
    if (state.projects.length >= limits.projects) {
      void router.push("/lab#start");
      return;
    }
    const p = newProject(`${title} product`, id);
    save((s) => ({ projects: [p, ...s.projects] }));
    void router.push(`/lab/project?id=${p.id}`);
  };

  return (
    <>
      <SEO title="Explore niches | Bloom Product Lab" description="Pick a group of people to help and find the problems they talk about." />
      <Layout>
        <div className="mx-auto max-w-4xl px-4 py-6">
          <Link href="/lab" className="text-sm font-semibold text-primary hover:underline">← Bloom Product Lab</Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold">Explore niches</h1>
          <PansySays pose="thinking">
            A niche is a group of people you want to help. These are starting points, not proven markets. You'll check real demand yourself by listening to what people say.
          </PansySays>
          <label className="mt-4 block text-sm font-semibold" htmlFor="niche-q">Search niches</label>
          <input id="niche-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try teachers or budgeting" className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2" />
          {shown.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No niche matches that. You can still start a project of your own from the Lab page.</p>}
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {shown.map((n) => (
              <li key={n.id} className="flex flex-col rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                <h2 className="font-semibold">{n.title}</h2>
                <p className="text-sm text-muted-foreground">{n.who}</p>
                <p className="mt-2 text-sm"><span className="font-semibold">Product ideas people make:</span> {n.examples.join(", ")}</p>
                <p className="mt-1 text-sm"><span className="font-semibold">Where to listen:</span> {n.whereToListen.join(", ")}</p>
                <button type="button" onClick={() => startWith(n.id, n.title)} className="mt-3 self-start rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                  Start a project here
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Layout>
    </>
  );
}

import Link from "next/link";
import { useRouter } from "next/router";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { SeedLoader } from "@/components/lab/LabBits";
import { NICHES, PRODUCT_FORMATS } from "@/data/lab/niches";
import { LAUNCH_CHECKS, MILESTONES, reachedMilestones, scoreProblem } from "@/lib/lab/model";
import { listingDraft } from "@/lib/lab/listing";
import { useLab } from "@/lib/lab/useLab";

export default function LabPlan() {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : "";
  const { state, ready } = useLab();
  const p = state.projects.find((x) => x.id === id);

  if (!router.isReady || !ready) return <Layout><SeedLoader /></Layout>;
  if (!p) {
    return (
      <Layout>
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <h1 className="font-serif text-2xl font-semibold">Plan not found</h1>
          <Link href="/lab" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Back to the Lab</Link>
        </div>
      </Layout>
    );
  }

  const idea = p.ideas.find((i) => i.id === p.chosenIdeaId);
  const got = reachedMilestones(p);
  const outline = p.builder.outline.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <>
      <SEO title={`${p.name} plan | Bloom Product Lab`} description="Your product plan from the Bloom Product Lab." />
      <Layout>
        <article className="mx-auto max-w-3xl px-4 py-6 print:p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link href={`/lab/project?id=${p.id}`} className="text-sm font-semibold text-primary hover:underline">← Back to the workspace</Link>
            <button type="button" onClick={() => window.print()} className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Print or save as PDF</button>
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-primary">Bloom Product Lab · Product plan</p>
          <h1 className="font-serif text-3xl font-semibold">{p.builder.title || p.name}</h1>
          <p className="text-sm text-muted-foreground">
            {NICHES.find((n) => n.id === p.nicheId)?.title ?? "No niche picked"}
            {idea ? ` · ${PRODUCT_FORMATS.find((f) => f.id === idea.format)?.label}` : ""}
            {p.builder.price ? ` · Price idea: ${p.builder.price}` : ""}
          </p>

          <h2 className="mt-6 font-serif text-xl font-semibold">Milestones</h2>
          <p className="text-sm">{MILESTONES.filter((m) => got.has(m.id)).map((m) => m.name).join(", ")}</p>

          <h2 className="mt-6 font-serif text-xl font-semibold">Problems and evidence</h2>
          {p.problems.length === 0 && <p className="text-sm text-muted-foreground">None recorded yet.</p>}
          {p.problems.map((pb) => {
            const sc = scoreProblem(pb);
            return (
              <section key={pb.id} className="mt-3 break-inside-avoid">
                <h3 className="font-semibold">{pb.text}</h3>
                {pb.who && <p className="text-sm text-muted-foreground">{pb.who}</p>}
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {pb.evidence.map((e) => <li key={e.id}>{e.where ? `${e.where}: ` : ""}{e.note}</li>)}
                </ul>
                <p className="mt-1 text-sm">
                  <span className="font-semibold">Opportunity score:</span> {sc.status === "scored" ? `${sc.total} out of 100, from your own notes and ratings` : "Insufficient Data"}
                </p>
              </section>
            );
          })}

          <h2 className="mt-6 font-serif text-xl font-semibold">The product</h2>
          <dl className="grid gap-2 text-sm">
            <div><dt className="font-semibold">Who it's for</dt><dd>{p.builder.buyer || "Not written yet"}</dd></div>
            <div><dt className="font-semibold">What it helps them do</dt><dd>{p.builder.promise || "Not written yet"}</dd></div>
            <div>
              <dt className="font-semibold">Outline</dt>
              <dd>{outline.length ? <ol className="list-decimal pl-5">{outline.map((l, i) => <li key={i}>{l}</li>)}</ol> : "Not written yet"}</dd>
            </div>
            {p.builder.notes && <div><dt className="font-semibold">Notes</dt><dd className="whitespace-pre-wrap">{p.builder.notes}</dd></div>}
          </dl>

          <h2 className="mt-6 font-serif text-xl font-semibold">Listing draft</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm">{listingDraft(p)}</pre>

          <h2 className="mt-6 font-serif text-xl font-semibold">Launch checks</h2>
          <ul className="text-sm">
            {LAUNCH_CHECKS.map((c) => <li key={c.id}>{p.launch[c.id] ? "☑" : "☐"} {c.text}</li>)}
          </ul>
          <p className="mt-6 text-xs text-muted-foreground">Made with the Bloom Product Lab at She Blooms Wealth. Scores come from your own research and don't predict sales.</p>
        </article>
      </Layout>
    </>
  );
}

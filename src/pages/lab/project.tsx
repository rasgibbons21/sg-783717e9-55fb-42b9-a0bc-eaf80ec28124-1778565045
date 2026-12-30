import { cheerPansy } from "@/lib/mascot/engine";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays } from "@/components/journey/JourneyBits";
import { MilestoneTrail, RatingPicker, SeedLoader } from "@/components/lab/LabBits";
import { NICHES, PRODUCT_FORMATS, type ProductFormat } from "@/data/lab/niches";
import {
  LAUNCH_CHECKS,
  MIN_EVIDENCE,
  newProblem,
  scoreProblem,
  suggestIdeas,
  uid,
  type Builder,
  type LabProject,
  type Problem,
  type SourceKind,
} from "@/lib/lab/model";
import { useLab } from "@/lib/lab/useLab";
import { practiceFetch } from "@/lib/practice/api";
import type { AiIdea } from "@/lib/lab/aiIdeas";
import { listingDraft } from "@/lib/lab/listing";
import { scoreScan, type ScanAsker, type ScanResult } from "@/lib/lab/webScan";

const TABS = [
  { id: "problems", label: "1. Problems" },
  { id: "ideas", label: "2. Ideas" },
  { id: "build", label: "3. Build" },
  { id: "launch", label: "4. Launch" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const SOURCES: { id: SourceKind; label: string }[] = [
  { id: "forum", label: "Forum or group" },
  { id: "social", label: "Social media comments" },
  { id: "review", label: "Product or book reviews" },
  { id: "conversation", label: "A conversation" },
  { id: "search", label: "Search suggestions" },
  { id: "other", label: "Somewhere else" },
];

const input = "w-full rounded-xl border border-border bg-background px-3 py-2";

export default function LabProjectPage() {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : "";
  const { state, ready, updateProject } = useLab();
  const project = state.projects.find((p) => p.id === id);
  const [tab, setTab] = useState<Tab>("problems");

  useEffect(() => {
    const t = router.query.tab;
    if (typeof t === "string" && TABS.some((x) => x.id === t)) setTab(t as Tab);
  }, [router.query.tab]);

  if (!router.isReady || !ready) {
    return (
      <Layout>
        <SeedLoader />
      </Layout>
    );
  }
  if (!project) {
    return (
      <Layout>
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <h1 className="font-serif text-2xl font-semibold">Project not found</h1>
          <p className="mt-2 text-muted-foreground">It may have been deleted, or it was saved on another device.</p>
          <Link href="/lab" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Back to the Lab</Link>
        </div>
      </Layout>
    );
  }

  const update = (fn: (p: LabProject) => LabProject) => updateProject(project.id, fn);

  return (
    <>
      <SEO title={`${project.name} | Bloom Product Lab`} description="Your Bloom Product Lab workspace." />
      <Layout>
        <div className="mx-auto max-w-4xl px-4 py-6">
          <Link href="/lab" className="text-sm font-semibold text-primary hover:underline">← All projects</Link>
          <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label htmlFor="proj-name" className="sr-only">Project name</label>
              <input id="proj-name" value={project.name} maxLength={80} onChange={(e) => update((p) => ({ ...p, name: e.target.value }))} className="w-full bg-transparent font-serif text-3xl font-semibold outline-none focus:underline" />
            </div>
            <div>
              <label htmlFor="proj-niche" className="sr-only">Niche</label>
              <select id="proj-niche" value={project.nicheId ?? ""} onChange={(e) => update((p) => ({ ...p, nicheId: e.target.value || null }))} className={input}>
                <option value="">No niche picked</option>
                {NICHES.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3"><MilestoneTrail project={project} /></div>

          <nav className="mt-6 flex gap-1 overflow-x-auto rounded-full bg-secondary p-1" aria-label="Workspace steps">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-current={tab === t.id ? "step" : undefined}
                onClick={() => setTab(t.id)}
                className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${tab === t.id ? "bg-card text-primary shadow" : "text-muted-foreground"}`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="mt-5">
            {tab === "problems" && <ProblemsTab project={project} update={update} onNext={() => setTab("ideas")} />}
            {tab === "ideas" && <IdeasTab project={project} update={update} onNext={() => setTab("build")} />}
            {tab === "build" && <BuildTab project={project} update={update} onNext={() => setTab("launch")} />}
            {tab === "launch" && <LaunchTab project={project} update={update} />}
          </div>
        </div>
      </Layout>
    </>
  );
}

type TabProps = { project: LabProject; update: (fn: (p: LabProject) => LabProject) => void; onNext?: () => void };

/* ---------------- Problems ---------------- */

function ProblemsTab({ project, update, onNext }: TabProps) {
  const niche = NICHES.find((n) => n.id === project.nicheId);
  const [text, setText] = useState("");
  const [who, setWho] = useState(niche?.who ?? "");

  const add = () => {
    if (!text.trim()) return;
    update((p) => ({ ...p, problems: [...p.problems, newProblem(text, who)] }));
    setText("");
  };
  const setProblem = (pid: string, fn: (x: Problem) => Problem) => update((p) => ({ ...p, problems: p.problems.map((x) => (x.id === pid ? fn(x) : x)) }));
  const removeProblem = (pid: string) => {
    if (window.confirm("Delete this problem and its notes?")) update((p) => ({ ...p, problems: p.problems.filter((x) => x.id !== pid), ideas: p.ideas.filter((i) => i.problemId !== pid) }));
  };

  return (
    <div className="grid gap-4">
      <PansySays pose="thinking">
        Write down problems you've seen real people talk about. {niche ? `For ${niche.title.toLowerCase()}, try ${niche.whereToListen.join(", ").toLowerCase()}.` : "Try forums, comments under videos, product reviews and conversations with friends."} Then note where you saw each one.
      </PansySays>
      <form className="grid gap-2 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label className="text-sm font-semibold" htmlFor="pb-text">The problem, in their words</label>
        <input id="pb-text" className={input} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="I never know what to cook on weeknights" />
        <label className="text-sm font-semibold" htmlFor="pb-who">Who has it</label>
        <input id="pb-who" className={input} value={who} maxLength={120} onChange={(e) => setWho(e.target.value)} placeholder="Working parents with young kids" />
        <button type="submit" disabled={!text.trim()} className="mt-1 self-start rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:opacity-50">Add problem</button>
      </form>

      {project.problems.map((pb) => <ProblemCard key={pb.id} niche={NICHES.find((n) => n.id === project.nicheId)?.title ?? ""} problem={pb} set={(fn) => setProblem(pb.id, fn)} remove={() => removeProblem(pb.id)} />)}

      {project.problems.length > 0 && (
        <button type="button" onClick={onNext} className="self-start rounded-full border border-primary px-5 py-2 font-semibold text-primary">Next: turn a problem into ideas</button>
      )}
    </div>
  );
}

function ProblemCard({ niche, problem, set, remove }: { niche: string; problem: Problem; set: (fn: (x: Problem) => Problem) => void; remove: () => void }) {
  const [kind, setKind] = useState<SourceKind>("forum");
  const [where, setWhere] = useState("");
  const [note, setNote] = useState("");
  const score = scoreProblem(problem);

  const addEvidence = () => {
    if (!note.trim()) return;
    set((x) => ({ ...x, evidence: [...x.evidence, { id: uid(), kind, where: where.trim().slice(0, 200), note: note.trim().slice(0, 500) }] }));
    setWhere("");
    setNote("");
  };

  return (
    <article className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{problem.text}</h3>
          {problem.who && <p className="text-sm text-muted-foreground">{problem.who}</p>}
        </div>
        <button type="button" onClick={remove} className="text-sm text-muted-foreground hover:underline">Delete</button>
      </div>

      <section className="mt-4">
        <h4 className="text-sm font-semibold">Evidence ({problem.evidence.length} of {MIN_EVIDENCE} needed)</h4>
        {problem.evidence.length === 0 && <p className="text-sm text-muted-foreground">No evidence yet. Add a note each time you see someone talk about this.</p>}
        <ul className="mt-2 grid gap-1.5">
          {problem.evidence.map((e) => (
            <li key={e.id} className="flex items-start justify-between gap-2 rounded-xl bg-secondary px-3 py-2 text-sm">
              <span>
                <span className="font-semibold">{SOURCES.find((s) => s.id === e.kind)?.label}{e.where ? `, ${e.where}` : ""}:</span> {e.note}
              </span>
              <button type="button" aria-label="Remove this note" onClick={() => set((x) => ({ ...x, evidence: x.evidence.filter((y) => y.id !== e.id) }))} className="text-muted-foreground">×</button>
            </li>
          ))}
        </ul>
        <div className="mt-2 grid gap-2 sm:grid-cols-[auto_1fr]">
          <select aria-label="Where you saw it" value={kind} onChange={(e) => setKind(e.target.value as SourceKind)} className={input}>
            {SOURCES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <input aria-label="Which group, page or person" value={where} maxLength={200} onChange={(e) => setWhere(e.target.value)} placeholder="Which group, page or person (optional)" className={input} />
          <textarea aria-label="What they said" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="What they said, in your own words" rows={2} className={`${input} sm:col-span-2`} />
        </div>
        <button type="button" onClick={addEvidence} disabled={!note.trim()} className="mt-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">Add evidence</button>
      </section>

      <section className="mt-5 grid gap-4 sm:grid-cols-2">
        <RatingPicker label="How painful is it for them?" low="Mild" high="Urgent" value={problem.pain} onChange={(v) => set((x) => ({ ...x, pain: v }))} />
        <RatingPicker label="How well does it fit your skills?" low="Poorly" high="Perfectly" value={problem.fit} onChange={(v) => set((x) => ({ ...x, fit: v }))} />
        <div>
          <label className="text-sm font-semibold" htmlFor={`sim-${problem.id}`}>Similar products you found</label>
          <p className="text-xs text-muted-foreground">Search a marketplace like Etsy or Amazon and count what you see on the first page or two.</p>
          <input
            id={`sim-${problem.id}`}
            type="number"
            min={0}
            inputMode="numeric"
            value={problem.similarFound ?? ""}
            onChange={(e) => set((x) => ({ ...x, similarFound: e.target.value === "" ? null : Math.max(0, Math.floor(Number(e.target.value) || 0)) }))}
            className={`${input} mt-1 max-w-[10rem]`}
          />
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={problem.gapNoted} onChange={(e) => set((x) => ({ ...x, gapNoted: e.target.checked }))} />
          <span><span className="font-semibold">I found a gap.</span> Reviews or comments show something the existing products miss.</span>
        </label>
      </section>

      <section className="mt-5 rounded-xl border border-border p-3" aria-live="polite">
        <h4 className="text-sm font-semibold">Opportunity score</h4>
        {score.status === "insufficient" ? (
          <p className="text-sm"><span className="font-semibold">Insufficient Data.</span> Add {score.missing.join(", ")}.</p>
        ) : (
          <>
            <p className="font-serif text-2xl font-semibold text-primary">{score.total} <span className="text-base text-muted-foreground">out of 100</span></p>
            <ul className="mt-1 grid gap-0.5 text-sm">
              {score.parts.map((p) => <li key={p.label}><span className="font-semibold">{p.label} {p.points}/{p.max}:</span> {p.why}</li>)}
            </ul>
            <p className="mt-2 text-xs text-muted-foreground">This score comes only from your own notes and ratings. It's a way to compare your ideas, not a prediction of sales.</p>
          </>
        )}
      </section>

      <WebScan niche={niche} problem={problem} set={set} />
    </article>
  );
}

function WebScan({ niche, problem, set }: { niche: string; problem: Problem; set: (fn: (x: Problem) => Problem) => void }) {
  const { signedIn } = useLab();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [scan, setScan] = useState<{ result: ScanResult; fromCache: boolean } | null>(null);
  const score = scan ? scoreScan(scan.result) : null;

  const run = async () => {
    setBusy(true);
    setError("");
    const { ok, data } = await practiceFetch<{ result: ScanResult; fromCache: boolean }>("/api/lab/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problem: problem.text, who: problem.who, niche }),
    });
    setBusy(false);
    if (ok && data.result) setScan({ result: data.result, fromCache: !!data.fromCache });
    else setError(data.error || "Pansy couldn't finish the scan. Please try again in a moment.");
  };

  const saved = (url: string) => problem.evidence.some((e) => e.where === url);
  const keep = (a: ScanAsker) =>
    set((x) => (x.evidence.some((e) => e.where === a.url) ? x : { ...x, evidence: [...x.evidence, { id: uid(), kind: "forum", where: a.url.slice(0, 200), note: a.said.slice(0, 500) }] }));

  return (
    <section className="mt-5 rounded-xl bg-secondary p-3">
      <h4 className="text-sm font-semibold">Scan the web with Pansy</h4>
      <p className="text-sm text-muted-foreground">Pansy runs a few web searches for people asking about this problem and for products already selling for it, then scores what she found. Every page she uses is listed so you can check it.</p>
      {!signedIn ? (
        <Link href="/onboarding?mode=login" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Sign in to scan the web</Link>
      ) : (
        <button type="button" onClick={run} disabled={busy} className="mt-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {busy ? "Pansy is searching (up to a minute)..." : scan ? "Scan again" : "Scan the web"}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
          {error.includes("Lab plans") && <> <Link href="/lab/plans" className="font-semibold underline">See plans</Link></>}
        </p>
      )}
      {scan && score && (
        <div className="mt-3 grid gap-3" aria-live="polite">
          <div className="rounded-xl bg-card p-3">
            <h5 className="text-sm font-semibold">Web scan score</h5>
            {score.status === "insufficient" ? (
              <p className="text-sm"><span className="font-semibold">Insufficient Data.</span> {score.reason}</p>
            ) : (
              <>
                <p className="font-serif text-2xl font-semibold text-primary">{score.total} <span className="text-base text-muted-foreground">out of 100</span></p>
                <ul className="mt-1 grid gap-0.5 text-sm">
                  {score.parts.map((p) => <li key={p.label}><span className="font-semibold">{p.label} {p.points}/{p.max}:</span> {p.why}</li>)}
                </ul>
              </>
            )}
            {scan.result.summary && <p className="mt-2 text-sm">{scan.result.summary}</p>}
            {scan.result.gap && <p className="mt-1 text-sm"><span className="font-semibold">Possible gap:</span> {scan.result.gap}</p>}
            <p className="mt-2 text-xs text-muted-foreground">
              Scanned {new Date(scan.result.scannedAt).toLocaleDateString()}{scan.fromCache ? ", saved from an earlier scan of this topic, so it didn't use a scan" : ""}.
            </p>
          </div>

          <div>
            <h5 className="text-sm font-semibold">People asking ({scan.result.askers.length})</h5>
            {scan.result.askers.length === 0 && <p className="text-sm text-muted-foreground">Pansy didn't find any. Try describing the problem in other words.</p>}
            <ul className="mt-1 grid gap-1.5">
              {scan.result.askers.map((a) => (
                <li key={a.url} className="rounded-xl bg-card px-3 py-2 text-sm">
                  <a href={a.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-primary hover:underline">{a.title || a.site}</a>
                  <span className="text-muted-foreground"> · {a.site}{a.pageAge ? ` · ${a.pageAge}` : ""}</span>
                  <p className="mt-0.5">{a.said}</p>
                  <button type="button" onClick={() => keep(a)} disabled={saved(a.url)} className="mt-1 rounded-full border border-primary px-3 py-0.5 text-xs font-semibold text-primary disabled:opacity-50">
                    {saved(a.url) ? "In your evidence" : "Add to my evidence"}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="text-sm font-semibold">Products already selling ({scan.result.products.length})</h5>
            {scan.result.products.length === 0 && <p className="text-sm text-muted-foreground">Pansy didn't find any for sale.</p>}
            <ul className="mt-1 grid gap-1.5">
              {scan.result.products.map((p) => (
                <li key={p.url} className="rounded-xl bg-card px-3 py-2 text-sm">
                  <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-primary hover:underline">{p.name}</a>
                  <span className="text-muted-foreground"> · {p.site}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Pansy is an AI and can miss things or misread a page, so open the links before you rely on them. This score counts the pages she found. It isn't a search volume or a sales prediction, and nothing here is a promise of income.</p>
    </section>
  );
}

/* ---------------- Ideas ---------------- */

function PansyIdeas({ project, problem, onSave }: { project: LabProject; problem: Problem; onSave: (title: string, f: ProductFormat) => void }) {
  const { signedIn } = useLab();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ideas, setIdeas] = useState<AiIdea[]>([]);

  const ask = async () => {
    setBusy(true);
    setError("");
    const { ok, data } = await practiceFetch<{ ideas: AiIdea[] }>("/api/lab/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        problem: problem.text,
        who: problem.who,
        niche: NICHES.find((n) => n.id === project.nicheId)?.title ?? "",
        notes: problem.evidence.map((e) => e.note),
      }),
    });
    setBusy(false);
    if (ok && Array.isArray(data.ideas)) setIdeas(data.ideas);
    else setError(data.error || "Pansy couldn't come up with ideas just now. Please try again.");
  };

  return (
    <section className="rounded-2xl bg-secondary p-4">
      <h3 className="font-semibold">Ask Pansy for ideas</h3>
      <p className="text-sm text-muted-foreground">Pansy reads your problem and notes and suggests products you could make. She never adds made-up numbers.</p>
      {!signedIn ? (
        <Link href="/onboarding?mode=login" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Sign in to ask Pansy</Link>
      ) : (
        <button type="button" onClick={ask} disabled={busy} className="mt-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {busy ? "Pansy is thinking..." : ideas.length ? "Ask again" : "Ask Pansy"}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
          {error.includes("Lab plans") && <> <Link href="/lab/plans" className="font-semibold underline">See plans</Link></>}
        </p>
      )}
      {ideas.length > 0 && (
        <ul className="mt-3 grid gap-2">
          {ideas.map((i) => (
            <li key={i.title} className="rounded-xl bg-card px-3 py-2 text-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold">{i.title} <span className="font-normal text-muted-foreground">({PRODUCT_FORMATS.find((f) => f.id === i.format)?.label})</span></span>
                <button type="button" onClick={() => onSave(i.title, i.format)} className="whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Save idea</button>
              </div>
              <p className="mt-1">{i.why}</p>
              <p className="mt-1 text-muted-foreground"><span className="font-semibold">First step:</span> {i.firstStep}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Pansy is an AI and can be wrong. Check every idea against what real people told you.</p>
    </section>
  );
}

function IdeasTab({ project, update, onNext }: TabProps) {
  const [problemId, setProblemId] = useState(project.problems[0]?.id ?? "");
  const [own, setOwn] = useState("");
  const [format, setFormat] = useState<ProductFormat>("planner");
  const problem = project.problems.find((p) => p.id === problemId);

  if (project.problems.length === 0) {
    return <PansySays pose="encouraging">Add a problem in step 1 first. Good product ideas grow from real problems.</PansySays>;
  }

  const addIdea = (title: string, f: ProductFormat) =>
    update((p) => (p.ideas.some((i) => i.title === title) ? p : { ...p, ideas: [...p.ideas, { id: uid(), problemId, format: f, title: title.slice(0, 200) }] }));

  return (
    <div className="grid gap-4">
      <PansySays pose="explaining">Pick a problem, then choose the format that suits it best. These are starting points to think with. Edit them into your own words.</PansySays>
      <div>
        <label className="text-sm font-semibold" htmlFor="idea-problem">Problem</label>
        <select id="idea-problem" className={`${input} mt-1`} value={problemId} onChange={(e) => setProblemId(e.target.value)}>
          {project.problems.map((p) => <option key={p.id} value={p.id}>{p.text}</option>)}
        </select>
      </div>

      {problem && (
        <section className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
          <h3 className="font-semibold">Starting points</h3>
          <ul className="mt-2 grid gap-2">
            {suggestIdeas(problem).map((s) => (
              <li key={s.format} className="flex items-center justify-between gap-2 rounded-xl bg-secondary px-3 py-2 text-sm">
                <span>
                  {s.title}
                  <span className="block text-xs text-muted-foreground">Works when it's {PRODUCT_FORMATS.find((f) => f.id === s.format)?.fits}.</span>
                </span>
                <button type="button" onClick={() => addIdea(s.title, s.format)} className="whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Save idea</button>
              </li>
            ))}
          </ul>
          <form className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]" onSubmit={(e) => { e.preventDefault(); if (own.trim()) { addIdea(own.trim(), format); setOwn(""); } }}>
            <input aria-label="Your own idea" value={own} onChange={(e) => setOwn(e.target.value)} maxLength={200} placeholder="Or write your own idea" className={input} />
            <select aria-label="Format" value={format} onChange={(e) => setFormat(e.target.value as ProductFormat)} className={input}>
              {PRODUCT_FORMATS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
            <button type="submit" disabled={!own.trim()} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">Save</button>
          </form>
        </section>
      )}

      {problem && <PansyIdeas project={project} problem={problem} onSave={addIdea} />}

      <section>
        <h3 className="font-semibold">Saved ideas</h3>
        {project.ideas.length === 0 ? (
          <p className="text-sm text-muted-foreground">None yet. Save one or two above, then choose the one to build.</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {project.ideas.map((i) => {
              const chosen = project.chosenIdeaId === i.id;
              return (
                <li key={i.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm ${chosen ? "border-primary bg-card" : "border-border"}`}>
                  <span>{i.title}</span>
                  <span className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => update((p) => ({ ...p, chosenIdeaId: i.id, builder: p.builder.title ? p.builder : { ...p.builder, title: i.title.split(":")[0] } }))}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${chosen ? "bg-primary text-primary-foreground" : "border border-primary text-primary"}`}
                    >
                      {chosen ? "Chosen" : "Build this one"}
                    </button>
                    <button type="button" onClick={() => update((p) => ({ ...p, ideas: p.ideas.filter((x) => x.id !== i.id), chosenIdeaId: p.chosenIdeaId === i.id ? null : p.chosenIdeaId }))} className="text-xs text-muted-foreground hover:underline">Remove</button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {project.chosenIdeaId && <button type="button" onClick={onNext} className="self-start rounded-full border border-primary px-5 py-2 font-semibold text-primary">Next: build the product</button>}
    </div>
  );
}

/* ---------------- Build ---------------- */

function BuildTab({ project, update, onNext }: TabProps) {
  const idea = project.ideas.find((i) => i.id === project.chosenIdeaId);
  const set = (k: keyof Builder, v: string) => update((p) => ({ ...p, builder: { ...p.builder, [k]: v } }));
  const b = project.builder;
  if (!idea) return <PansySays pose="encouraging">Choose an idea in step 2 first, then plan it here.</PansySays>;

  const field = (k: keyof Builder, label: string, hint: string, rows = 1, max = 300) => (
    <div>
      <label htmlFor={`b-${k}`} className="text-sm font-semibold">{label}</label>
      <p className="text-xs text-muted-foreground">{hint}</p>
      {rows > 1 ? (
        <textarea id={`b-${k}`} rows={rows} maxLength={max} value={b[k]} onChange={(e) => set(k, e.target.value)} className={`${input} mt-1`} />
      ) : (
        <input id={`b-${k}`} maxLength={max} value={b[k]} onChange={(e) => set(k, e.target.value)} className={`${input} mt-1`} />
      )}
    </div>
  );

  return (
    <div className="grid gap-4">
      <p className="text-sm"><span className="font-semibold">Building:</span> {idea.title}</p>
      <div className="grid gap-4 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
        {field("title", "Product name", "Clear beats clever. Say what it is and who it's for.", 1, 120)}
        {field("buyer", "Who it's for", "Describe one person who would buy it.", 1, 200)}
        {field("promise", "What it helps them do", "One sentence on the result they get. Don't promise money or guaranteed results.", 2, 300)}
        {field("outline", "Outline", "One section or page per line. Aim for at least three.", 6, 3000)}
        <div>
          <label htmlFor="b-price" className="text-sm font-semibold">Price you're thinking of</label>
          <p className="text-xs text-muted-foreground">
            Check it with the <Link href="/tools/calculators/pricing" className="font-semibold text-primary hover:underline">pricing calculator</Link> and the{" "}
            <Link href="/tools/calculators/product-revenue" className="font-semibold text-primary hover:underline">revenue calculator</Link>.
          </p>
          <input id="b-price" inputMode="decimal" maxLength={20} value={b.price} onChange={(e) => set("price", e.target.value)} className={`${input} mt-1 max-w-[10rem]`} placeholder="$" />
        </div>
        {field("notes", "Notes", "Tools, design ideas, anything you want to remember.", 4, 3000)}
      </div>
      <ListingDraft project={project} />
      <PansySays pose="presenting">Make it yourself, in your own words. Look at other products to learn what's missing, never to copy them.</PansySays>
      <div className="flex flex-wrap gap-3">
        <Link href={`/lab/plan?id=${project.id}`} className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Print or save my plan</Link>
      <button type="button" onClick={onNext} className="rounded-full border border-primary px-5 py-2 font-semibold text-primary">Next: get ready to launch</button>
      </div>
    </div>
  );
}

function ListingDraft({ project }: { project: LabProject }) {
  const [copied, setCopied] = useState(false);
  const draft = listingDraft(project);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <section className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
      <h3 className="font-semibold">Listing draft</h3>
      <p className="text-xs text-muted-foreground">Built from what you wrote above. Copy it into your store and polish it there.</p>
      <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-secondary p-3 font-sans text-sm">{draft}</pre>
      <button type="button" onClick={copy} className="mt-2 rounded-full border border-primary px-4 py-1.5 text-sm font-semibold text-primary">{copied ? "Copied" : "Copy listing"}</button>
    </section>
  );
}

/* ---------------- Launch ---------------- */

function LaunchTab({ project, update }: TabProps) {
  const done = LAUNCH_CHECKS.filter((c) => project.launch[c.id]).length;
  const allDone = done === LAUNCH_CHECKS.length;
  return (
    <div className="grid gap-4">
      <div className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
        <h3 className="font-semibold">Launch checks ({done} of {LAUNCH_CHECKS.length})</h3>
        <ul className="mt-2 grid gap-2">
          {LAUNCH_CHECKS.map((c) => (
            <li key={c.id}>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={!!project.launch[c.id]} onChange={(e) => update((p) => ({ ...p, launch: { ...p.launch, [c.id]: e.target.checked } }))} />
                {c.text}
              </label>
            </li>
          ))}
        </ul>
      </div>
      <label className={`flex items-start gap-2 rounded-2xl p-4 text-sm ${allDone ? "bg-secondary" : "bg-secondary opacity-60"}`}>
        <input type="checkbox" className="mt-1" disabled={!allDone} checked={project.launched} onChange={(e) => {
            update((p) => ({ ...p, launched: e.target.checked }));
            if (e.target.checked) cheerPansy();
          }} />
        <span><span className="font-semibold">My product is live.</span> {allDone ? "Tick this once people can buy it." : "Finish the launch checks first."}</span>
      </label>
      {project.launched ? (
        <PansySays pose="celebrating">You did it! Your product is out in the world. Keep listening to buyers and improve it as you learn.</PansySays>
      ) : (
        <PansySays pose="encouraging">
          Plan your launch with the <Link href="/tools/launch-planner" className="font-semibold text-primary hover:underline">launch planner</Link> and your first posts with the{" "}
          <Link href="/tools/content-calendar" className="font-semibold text-primary hover:underline">content calendar</Link>.
        </PansySays>
      )}
    </div>
  );
}

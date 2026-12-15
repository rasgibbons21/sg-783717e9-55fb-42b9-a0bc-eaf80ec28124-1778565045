import { PRODUCT_FORMATS, type ProductFormat } from "@/data/lab/niches";

export type SourceKind = "forum" | "social" | "review" | "conversation" | "search" | "other";

export interface Evidence {
  id: string;
  kind: SourceKind;
  where: string; // where she saw it, in her words
  note: string; // what people said, in her own words
}

export interface Problem {
  id: string;
  text: string;
  who: string;
  evidence: Evidence[];
  /** Her own 1 to 5 ratings. Null until she sets them. */
  pain: number | null;
  fit: number | null;
  /** Similar products she found and counted herself. Null until she looks. */
  similarFound: number | null;
  gapNoted: boolean;
}

export interface Idea {
  id: string;
  problemId: string;
  format: ProductFormat;
  title: string;
}

export interface Builder {
  title: string;
  promise: string;
  buyer: string;
  outline: string; // one section per line
  price: string;
  notes: string;
}

export interface LabProject {
  id: string;
  name: string;
  nicheId: string | null;
  createdAt: string;
  problems: Problem[];
  ideas: Idea[];
  chosenIdeaId: string | null;
  builder: Builder;
  launch: Record<string, boolean>;
  launched: boolean;
}

export interface LabState {
  projects: LabProject[];
}

export const EMPTY_LAB: LabState = { projects: [] };

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function newProject(name: string, nicheId: string | null, now = new Date().toISOString()): LabProject {
  return {
    id: uid(),
    name: name.trim().slice(0, 80) || "My product idea",
    nicheId,
    createdAt: now,
    problems: [],
    ideas: [],
    chosenIdeaId: null,
    builder: { title: "", promise: "", buyer: "", outline: "", price: "", notes: "" },
    launch: {},
    launched: false,
  };
}

export function newProblem(text: string, who: string): Problem {
  return { id: uid(), text: text.trim().slice(0, 300), who: who.trim().slice(0, 120), evidence: [], pain: null, fit: null, similarFound: null, gapNoted: false };
}

/* ---------- Opportunity score ---------- */

export interface ScorePart {
  label: string;
  points: number;
  max: number;
  why: string;
}

export type OpportunityScore = { status: "insufficient"; missing: string[] } | { status: "scored"; total: number; parts: ScorePart[] };

export const MIN_EVIDENCE = 3;

/**
 * A transparent score built only from what she recorded. Nothing is estimated or invented.
 * It needs 3 pieces of evidence, both ratings and a count of similar products before it shows a number.
 */
export function scoreProblem(p: Problem): OpportunityScore {
  const missing: string[] = [];
  if (p.evidence.length < MIN_EVIDENCE) missing.push(`${MIN_EVIDENCE - p.evidence.length} more piece${MIN_EVIDENCE - p.evidence.length === 1 ? "" : "s"} of evidence`);
  if (p.pain === null) missing.push("how painful the problem is");
  if (p.fit === null) missing.push("how well it fits your skills");
  if (p.similarFound === null) missing.push("how many similar products you found");
  if (missing.length) return { status: "insufficient", missing };

  const places = new Set(p.evidence.map((e) => e.kind)).size;
  const evidencePts = Math.min(p.evidence.length, 6) * 4 + Math.min(places, 3) * 2; // max 30
  const painPts = (p.pain as number) * 6; // max 30
  const fitPts = (p.fit as number) * 4; // max 20
  const similar = p.similarFound as number;
  // Some similar products show people buy this; none may mean no demand; very many means a crowded space.
  let marketPts = similar === 0 ? 4 : similar <= 10 ? 12 : similar <= 50 ? 10 : 6;
  if (p.gapNoted) marketPts += 8; // max 20
  const parts: ScorePart[] = [
    { label: "Evidence", points: evidencePts, max: 30, why: `${p.evidence.length} notes from ${places} kind${places === 1 ? "" : "s"} of place` },
    { label: "Pain", points: painPts, max: 30, why: `You rated it ${p.pain} of 5` },
    { label: "Fit", points: fitPts, max: 20, why: `You rated your fit ${p.fit} of 5` },
    {
      label: "Market",
      points: marketPts,
      max: 20,
      why: `${similar} similar product${similar === 1 ? "" : "s"} found${p.gapNoted ? ", and you noted a gap they leave" : ""}`,
    },
  ];
  return { status: "scored", total: parts.reduce((n, x) => n + x.points, 0), parts };
}

/* ---------- Idea starting points ---------- */

/** Simple starting points from her problem and buyer. They're prompts to think with, not research. */
export function suggestIdeas(p: Problem, formats: ProductFormat[] = PRODUCT_FORMATS.map((f) => f.id)): Omit<Idea, "id">[] {
  const who = p.who || "people";
  const problem = p.text.replace(/[.!?]+$/, "");
  return formats.map((format) => {
    const label = PRODUCT_FORMATS.find((f) => f.id === format)?.label ?? format;
    return { problemId: p.id, format, title: `${label} for ${who}: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}` };
  });
}

/* ---------- Milestones ---------- */

export const LAUNCH_CHECKS = [
  { id: "file", text: "The product file is finished and proofread" },
  { id: "test", text: "Someone from your audience tried it and gave feedback" },
  { id: "page", text: "Your sales page explains who it's for and what's inside" },
  { id: "price", text: "Your price covers fees and your time" },
  { id: "checkout", text: "You tested the checkout and the download yourself" },
  { id: "posts", text: "You've planned your first week of posts" },
] as const;

export const MILESTONES = [
  { id: "seed", name: "Seed Planted", hint: "Start a project" },
  { id: "sprout", name: "First Sprout", hint: "Write down a real problem" },
  { id: "roots", name: "Growing Roots", hint: `Collect ${MIN_EVIDENCE} pieces of evidence for one problem` },
  { id: "budding", name: "Budding Creator", hint: "Choose a product idea" },
  { id: "bloom", name: "Product in Bloom", hint: "Finish your product outline" },
  { id: "ready", name: "Ready to Launch", hint: "Tick every launch check" },
  { id: "blooming", name: "Blooming Entrepreneur", hint: "Mark your product as launched" },
] as const;

export type MilestoneId = (typeof MILESTONES)[number]["id"];

export function reachedMilestones(p: LabProject): Set<MilestoneId> {
  const got = new Set<MilestoneId>(["seed"]);
  if (p.problems.length > 0) got.add("sprout");
  if (p.problems.some((x) => x.evidence.length >= MIN_EVIDENCE)) got.add("roots");
  if (p.chosenIdeaId && p.ideas.some((i) => i.id === p.chosenIdeaId)) got.add("budding");
  const outline = p.builder.outline.split("\n").filter((l) => l.trim()).length;
  if (got.has("budding") && p.builder.title.trim() && p.builder.buyer.trim() && outline >= 3) got.add("bloom");
  if (got.has("bloom") && LAUNCH_CHECKS.every((c) => p.launch[c.id])) got.add("ready");
  if (got.has("ready") && p.launched) got.add("blooming");
  return got;
}

/* ---------- Storage cleaning ---------- */

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");
const rating = (v: unknown) => (typeof v === "number" && v >= 1 && v <= 5 ? Math.round(v) : null);

export function normalizeLab(raw: unknown): LabState {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as LabState).projects)) return { projects: [] };
  const formats = PRODUCT_FORMATS.map((f) => f.id) as string[];
  const projects = (raw as { projects: unknown[] }).projects
    .filter((p): p is Record<string, unknown> => !!p && typeof p === "object" && typeof (p as { id?: unknown }).id === "string")
    .map((p) => {
      const problems = (Array.isArray(p.problems) ? p.problems : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object").map((x) => ({
        id: str(x.id, 40) || uid(),
        text: str(x.text, 300),
        who: str(x.who, 120),
        evidence: (Array.isArray(x.evidence) ? x.evidence : []).filter((e): e is Record<string, unknown> => !!e && typeof e === "object").map((e) => ({
          id: str(e.id, 40) || uid(),
          kind: (["forum", "social", "review", "conversation", "search", "other"].includes(e.kind as string) ? e.kind : "other") as SourceKind,
          where: str(e.where, 200),
          note: str(e.note, 500),
        })),
        pain: rating(x.pain),
        fit: rating(x.fit),
        similarFound: typeof x.similarFound === "number" && x.similarFound >= 0 ? Math.floor(x.similarFound) : null,
        gapNoted: x.gapNoted === true,
      }));
      const ideas = (Array.isArray(p.ideas) ? p.ideas : [])
        .filter((i): i is Record<string, unknown> => !!i && typeof i === "object" && formats.includes(i.format as string))
        .map((i) => ({ id: str(i.id, 40) || uid(), problemId: str(i.problemId, 40), format: i.format as ProductFormat, title: str(i.title, 200) }));
      const b = (p.builder && typeof p.builder === "object" ? p.builder : {}) as Record<string, unknown>;
      const launch: Record<string, boolean> = {};
      if (p.launch && typeof p.launch === "object") for (const c of LAUNCH_CHECKS) launch[c.id] = (p.launch as Record<string, unknown>)[c.id] === true;
      return {
        id: str(p.id, 40),
        name: str(p.name, 80) || "My product idea",
        nicheId: typeof p.nicheId === "string" ? p.nicheId : null,
        createdAt: str(p.createdAt, 40) || new Date().toISOString(),
        problems,
        ideas,
        chosenIdeaId: typeof p.chosenIdeaId === "string" ? p.chosenIdeaId : null,
        builder: { title: str(b.title, 120), promise: str(b.promise, 300), buyer: str(b.buyer, 200), outline: str(b.outline, 3000), price: str(b.price, 20), notes: str(b.notes, 3000) },
        launch,
        launched: p.launched === true,
      };
    });
  return { projects };
}

/** Projects from both places, keeping every project once. The account copy wins where both have the same project. */
export function mergeLab(account: LabState, device: LabState): LabState {
  const ids = new Set(account.projects.map((p) => p.id));
  return { projects: [...account.projects, ...device.projects.filter((p) => !ids.has(p.id))] };
}


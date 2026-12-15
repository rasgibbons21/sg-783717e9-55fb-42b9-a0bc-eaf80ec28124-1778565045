import { ALL_COURSES, getCourse, type IncomeCourse } from "@/data/income-academy";

/**
 * Side Hustle Finder. A transparent, rules-based match: every point a pathway earns comes from
 * one of her answers, and the reasons shown are built from those same points. No AI, no income claims.
 */

export type FinderQuestionId = "skills" | "interests" | "time" | "budget" | "tech" | "kind" | "people" | "goal";

export interface FinderOption {
  id: string;
  label: string;
}

export interface FinderQuestion {
  id: FinderQuestionId;
  title: string;
  hint?: string;
  multi: boolean;
  options: FinderOption[];
}

export const FINDER_QUESTIONS: FinderQuestion[] = [
  {
    id: "skills",
    title: "What are you already good at?",
    hint: "Pick any that fit.",
    multi: true,
    options: [
      { id: "writing", label: "Writing" },
      { id: "organising", label: "Organising and admin" },
      { id: "design", label: "Design and making things look nice" },
      { id: "teaching", label: "Explaining and teaching" },
      { id: "speaking", label: "Speaking on camera or voice" },
      { id: "tech", label: "Tech and computers" },
      { id: "handson", label: "Hands-on work (baking, cleaning, beauty)" },
      { id: "social", label: "Social media" },
    ],
  },
  {
    id: "interests",
    title: "What do you enjoy?",
    hint: "Pick any that fit.",
    multi: true,
    options: [
      { id: "creating", label: "Creating and designing" },
      { id: "helping", label: "Helping people one to one" },
      { id: "selling", label: "Recommending and selling" },
      { id: "learning", label: "Learning new tools" },
      { id: "community", label: "My local community" },
      { id: "storytelling", label: "Storytelling and content" },
    ],
  },
  {
    id: "time",
    title: "How much time could you give each week?",
    multi: false,
    options: [
      { id: "lt5", label: "Under 5 hours" },
      { id: "5to10", label: "5 to 10 hours" },
      { id: "10to20", label: "10 to 20 hours" },
      { id: "gt20", label: "More than 20 hours" },
    ],
  },
  {
    id: "budget",
    title: "How much could you spend to start?",
    multi: false,
    options: [
      { id: "0", label: "Nothing for now" },
      { id: "100", label: "Up to $100" },
      { id: "500", label: "Up to $500" },
      { id: "more", label: "More than $500" },
    ],
  },
  {
    id: "tech",
    title: "How comfortable are you with tech?",
    multi: false,
    options: [
      { id: "low", label: "I keep it simple" },
      { id: "mid", label: "I'm fine with apps and online tools" },
      { id: "high", label: "I enjoy learning new software" },
    ],
  },
  {
    id: "kind",
    title: "What kind of work appeals most?",
    multi: false,
    options: [
      { id: "digital", label: "Making digital products" },
      { id: "service", label: "Offering a service" },
      { id: "physical", label: "Physical products or in-person work" },
      { id: "any", label: "Not sure yet" },
    ],
  },
  {
    id: "people",
    title: "Do you prefer working alone or with customers?",
    multi: false,
    options: [
      { id: "solo", label: "Mostly on my own" },
      { id: "clients", label: "I like working with people" },
      { id: "either", label: "Either is fine" },
    ],
  },
  {
    id: "goal",
    title: "What matters more right now?",
    multi: false,
    options: [
      { id: "short", label: "Earning something sooner" },
      { id: "long", label: "Building something that grows over time" },
    ],
  },
];

type Kind = "digital" | "service" | "physical";
interface Profile {
  skills: string[];
  interests: string[];
  /** Weekly hours that suit it at the low end. */
  minHours: number;
  /** 0 nothing, 1 up to $100, 2 up to $500, 3 more. */
  budget: 0 | 1 | 2 | 3;
  /** 0 simple, 1 apps, 2 software. */
  tech: 0 | 1 | 2;
  kind: Kind;
  clients: boolean;
  /** Service work usually brings first money sooner; products and audiences take longer. */
  sooner: boolean;
}

export const FINDER_PROFILES: Record<string, Profile> = {
  "digital-products": { skills: ["writing", "design", "teaching"], interests: ["creating", "learning"], minHours: 3, budget: 0, tech: 1, kind: "digital", clients: false, sooner: false },
  printables: { skills: ["design", "organising"], interests: ["creating"], minHours: 3, budget: 0, tech: 1, kind: "digital", clients: false, sooner: false },
  "canva-templates": { skills: ["design", "social"], interests: ["creating", "learning"], minHours: 3, budget: 0, tech: 1, kind: "digital", clients: false, sooner: false },
  "amazon-kdp": { skills: ["writing", "design"], interests: ["creating", "storytelling"], minHours: 5, budget: 1, tech: 1, kind: "digital", clients: false, sooner: false },
  "print-on-demand": { skills: ["design", "social"], interests: ["creating", "selling"], minHours: 5, budget: 1, tech: 1, kind: "physical", clients: false, sooner: false },
  "affiliate-marketing": { skills: ["writing", "social"], interests: ["selling", "storytelling"], minHours: 3, budget: 0, tech: 1, kind: "digital", clients: false, sooner: false },
  "freelance-writing": { skills: ["writing"], interests: ["helping", "learning"], minHours: 5, budget: 0, tech: 0, kind: "service", clients: true, sooner: true },
  "virtual-assistance": { skills: ["organising", "tech"], interests: ["helping"], minHours: 5, budget: 0, tech: 1, kind: "service", clients: true, sooner: true },
  "social-media-management": { skills: ["social", "writing", "design"], interests: ["helping", "storytelling"], minHours: 5, budget: 0, tech: 1, kind: "service", clients: true, sooner: true },
  "faceless-youtube": { skills: ["speaking", "writing", "tech"], interests: ["storytelling", "creating"], minHours: 10, budget: 1, tech: 2, kind: "digital", clients: false, sooner: false },
  "online-courses": { skills: ["teaching", "speaking"], interests: ["helping", "creating"], minHours: 5, budget: 0, tech: 1, kind: "digital", clients: false, sooner: false },
  "ai-business-services": { skills: ["tech", "writing", "organising"], interests: ["learning", "helping"], minHours: 5, budget: 0, tech: 2, kind: "service", clients: true, sooner: true },
  "audio-products": { skills: ["speaking", "writing"], interests: ["storytelling", "creating"], minHours: 5, budget: 1, tech: 1, kind: "digital", clients: false, sooner: false },
  "digital-store": { skills: ["design", "organising", "tech"], interests: ["selling", "creating"], minHours: 5, budget: 1, tech: 1, kind: "digital", clients: false, sooner: false },
  "ugc-creation": { skills: ["speaking", "social"], interests: ["creating", "storytelling"], minHours: 3, budget: 0, tech: 1, kind: "service", clients: true, sooner: true },
  "online-tutoring": { skills: ["teaching", "speaking"], interests: ["helping"], minHours: 3, budget: 0, tech: 0, kind: "service", clients: true, sooner: true },
  "local-services": { skills: ["handson", "organising"], interests: ["community", "helping"], minHours: 5, budget: 2, tech: 0, kind: "physical", clients: true, sooner: true },
  "website-services": { skills: ["tech", "design"], interests: ["learning", "helping"], minHours: 10, budget: 0, tech: 2, kind: "service", clients: true, sooner: true },
};

const HOURS: Record<string, number> = { lt5: 4, "5to10": 10, "10to20": 20, gt20: 30 };
const BUDGET: Record<string, number> = { "0": 0, "100": 1, "500": 2, more: 3 };
const TECH: Record<string, number> = { low: 0, mid: 1, high: 2 };

export type FinderAnswers = Partial<Record<FinderQuestionId, string | string[]>>;

export interface FinderMatch {
  course: IncomeCourse;
  score: number;
  reasons: string[];
  watchOut: string | null;
}

const asArr = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);
const label = (q: FinderQuestionId, id: string) =>
  FINDER_QUESTIONS.find((x) => x.id === q)?.options.find((o) => o.id === id)?.label.toLowerCase() ?? id;

export function isFinderComplete(a: FinderAnswers): boolean {
  return FINDER_QUESTIONS.every((q) => (q.multi ? true : typeof a[q.id] === "string" && !!a[q.id]));
}

export function scorePathway(slug: string, a: FinderAnswers): FinderMatch | null {
  const course = getCourse(slug);
  const p = FINDER_PROFILES[slug];
  if (!course || !p) return null;
  let score = 0;
  const reasons: string[] = [];
  let watchOut: string | null = null;

  const skills = asArr(a.skills).filter((s) => p.skills.includes(s));
  if (skills.length) {
    score += skills.length * 3;
    reasons.push(`It uses your ${skills.map((s) => label("skills", s)).join(" and ")} skills.`);
  }
  const interests = asArr(a.interests).filter((s) => p.interests.includes(s));
  if (interests.length) {
    score += interests.length * 2;
    reasons.push(`It fits what you enjoy: ${interests.map((s) => label("interests", s)).join(", ")}.`);
  }

  const kind = a.kind as string | undefined;
  if (kind && kind !== "any") {
    if (kind === p.kind) {
      score += 4;
      reasons.push(p.kind === "digital" ? "It's about making digital products." : p.kind === "service" ? "It's a service you offer." : "It involves physical products or in-person work.");
    } else score -= 2;
  }

  const people = a.people as string | undefined;
  if (people === "solo" && !p.clients) {
    score += 2;
    reasons.push("You can do most of it on your own.");
  } else if (people === "clients" && p.clients) {
    score += 2;
    reasons.push("It involves working with people, which you like.");
  } else if (people === "solo" && p.clients) score -= 2;

  const hours = HOURS[a.time as string];
  if (hours !== undefined) {
    if (hours >= p.minHours) score += 1;
    else {
      score -= 3;
      watchOut = "It usually needs more weekly time than you have right now.";
    }
  }

  const budget = BUDGET[a.budget as string];
  if (budget !== undefined) {
    if (budget >= p.budget) {
      score += 2;
      if (p.budget === 0) reasons.push(`You can start with free tools (rough startup range ${course.startupCost.low === 0 ? "$0" : `$${course.startupCost.low}`} to $${course.startupCost.high}).`);
    } else {
      score -= 3;
      watchOut = watchOut ?? `Startup costs are usually around $${course.startupCost.low} to $${course.startupCost.high}, above what you said you'd spend.`;
    }
  }

  const tech = TECH[a.tech as string];
  if (tech !== undefined) {
    if (tech >= p.tech) score += 1;
    else {
      score -= 2;
      watchOut = watchOut ?? "It asks for more comfort with software, which you can build as you go.";
    }
  }

  const goal = a.goal as string | undefined;
  if (goal === "short" && p.sooner) {
    score += 2;
    reasons.push("Service work like this can bring a first paying client sooner than building an audience.");
  } else if (goal === "long" && !p.sooner) {
    score += 2;
    reasons.push("It can grow over time as you add products or content.");
  }

  return { course, score, reasons: reasons.slice(0, 3), watchOut };
}

/** Top matches, best first. Returns 3 to 5: up to 5 when scores are close. Ties keep course order. */
export function findPathways(a: FinderAnswers): FinderMatch[] {
  const scored = ALL_COURSES.map((c) => scorePathway(c.slug, a)).filter((m): m is FinderMatch => m !== null);
  scored.sort((x, y) => y.score - x.score || x.course.number - y.course.number);
  const top = scored.slice(0, 3);
  for (const m of scored.slice(3, 5)) if (top.length && m.score >= top[2].score - 1) top.push(m);
  return top;
}

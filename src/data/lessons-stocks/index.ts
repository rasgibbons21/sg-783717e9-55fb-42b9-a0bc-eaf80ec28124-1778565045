import { M1_FOUNDATIONS } from "./m1-foundations";
import { M2_STRUCTURE } from "./m2-structure";
import { M3_LIQUIDITY } from "./m3-liquidity";
import { M4_IMBALANCES } from "./m4-imbalances";
import { M5_INSTITUTIONAL } from "./m5-institutional";
import { M6_MODELS } from "./m6-models";
import { M7_EXECUTION } from "./m7-execution";
import { ACTIVE_LESSONS, BEGINNER_LESSONS, OPTIONS_LESSONS } from "./path-lessons";
import { INVESTING_LESSONS, TRADING_LESSONS } from "./path-investing";
import { stageConcept } from "./template";
import type { Lesson, LessonModule, RawLesson } from "./types";

export const MODULES: LessonModule[] = [
  { id: "foundations", number: 1, title: "Foundations", subtitle: "Candles, volume and timeframes." },
  { id: "structure", number: 2, title: "Structure", subtitle: "Trend, breaks of structure and key levels." },
  { id: "liquidity", number: 3, title: "Liquidity", subtitle: "Where stops rest, sweeps, premium and discount." },
  { id: "imbalances", number: 4, title: "Imbalances", subtitle: "Fair value gaps and displacement." },
  { id: "institutional", number: 5, title: "Institutional zones", subtitle: "Order blocks, breakers and optimal entries." },
  { id: "models", number: 6, title: "Models and timing", subtitle: "Power of 3, the Silver Bullet, CRT and breakouts." },
  { id: "execution", number: 7, title: "Execution and risk", subtitle: "The full checklist, sizing and journaling." },
];

/** Setup lessons arrive staged from their template. Concept lessons are staged here. */
const staged = (lesson: RawLesson): Lesson => (lesson.kind === "setup" ? (lesson as Lesson) : stageConcept(lesson));

export const ALL_LESSONS: Lesson[] = [
  ...M1_FOUNDATIONS,
  ...M2_STRUCTURE,
  ...M3_LIQUIDITY,
  ...M4_IMBALANCES,
  ...M5_INSTITUTIONAL,
  ...M6_MODELS,
  ...M7_EXECUTION,
].map(staged);

/** Lessons written for the learning paths. They sit outside the chart course, so they don't change its certificate. */
export const PATH_LESSONS: Lesson[] = [...BEGINNER_LESSONS, ...ACTIVE_LESSONS, ...OPTIONS_LESSONS, ...INVESTING_LESSONS, ...TRADING_LESSONS].map(staged);

export interface LearningPath {
  id: "investing" | "trading" | "beginner" | "active" | "options" | "chart";
  /** Shown on the tab, when it differs from the title. */
  short?: string;
  title: string;
  subtitle: string;
  slugs: string[];
}

/** The Academy's paths. Beginner and Active trading also borrow lessons from the chart course. */
export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "investing",
    title: "Long-term investing",
    short: "Investing",
    subtitle: "Twelve short lessons, from what investing is to retirement and a practice portfolio. Finish them for a certificate.",
    slugs: [
      "what-is-investing",
      "saving-vs-investing",
      "how-the-stock-market-works",
      "understanding-bonds",
      "stocks-and-etfs",
      "compound-growth",
      "diversification",
      "market-risk",
      "investment-fees",
      "long-term-investing",
      "retirement-basics",
      "simulated-portfolios",
    ],
  },
  {
    id: "trading",
    title: "Trading foundations",
    short: "Trading",
    subtitle: "Sixteen lessons from how markets work to reviewing your practice trades, all with pretend money. Finish them for a certificate.",
    slugs: [
      "how-the-stock-market-works",
      "trading-vs-investing",
      "candles-and-volume",
      "timeframes",
      "trend-and-swings",
      "support-and-resistance",
      "break-of-structure",
      "relative-volume",
      "where-liquidity-rests",
      "fair-value-gaps",
      "order-blocks",
      "risk-management-basics",
      "trading-psychology",
      "the-execution-checklist",
      "paper-trading",
      "reviewing-practice-results",
    ],
  },
  {
    id: "beginner",
    title: "Beginner",
    subtitle: "How the market works, orders, charts and protecting your money.",
    slugs: ["how-the-stock-market-works", "stocks-and-etfs", "market-and-limit-orders", "reading-a-stock-chart", "support-and-resistance", "risk-management-basics"],
  },
  {
    id: "active",
    title: "Active trading",
    subtitle: "Momentum, breakouts, VWAP, volume and the mindset to stick to a plan.",
    slugs: ["momentum-trading", "breakout-and-retest", "vwap", "relative-volume", "trading-psychology", "position-sizing-and-skipping"],
  },
  {
    id: "options",
    title: "Options",
    subtitle: "Calls and puts, the Greeks, volatility, covered calls, spreads and risk.",
    slugs: ["calls-and-puts", "option-expiration", "options-greeks", "implied-volatility", "covered-calls", "option-spreads", "options-risk"],
  },
  {
    id: "chart",
    title: "Chart skills",
    subtitle: "The full chart course, from candles to a complete trade plan. Finish it for a certificate.",
    slugs: ALL_LESSONS.map((lesson) => lesson.slug),
  },
];

const EVERY_LESSON: Lesson[] = [...ALL_LESSONS, ...PATH_LESSONS];

export function getLesson(slug: string): Lesson | undefined {
  return EVERY_LESSON.find((lesson) => lesson.slug === slug);
}

/** Which order a lesson's "next" follows when no path is named: the first written path that holds it, or the chart course. */
const OWN_ORDER: LearningPath["id"][] = ["beginner", "active", "options", "investing", "trading"];

export function pathOf(slug: string, preferred?: string): LearningPath | undefined {
  const wanted = LEARNING_PATHS.find((path) => path.id === preferred && path.slugs.includes(slug));
  if (wanted) return wanted;
  const own = PATH_LESSONS.some((lesson) => lesson.slug === slug);
  if (!own) return LEARNING_PATHS.find((path) => path.id === "chart" && path.slugs.includes(slug));
  return OWN_ORDER.map((id) => LEARNING_PATHS.find((path) => path.id === id)).find((path) => path?.slugs.includes(slug));
}

export function pathLessons(path: LearningPath): Lesson[] {
  return path.slugs.map((slug) => getLesson(slug)).filter((lesson): lesson is Lesson => Boolean(lesson));
}

/** The next lesson in the path she is following. With no path named, written lessons follow their own path and chart lessons the course. */
export function nextLesson(slug: string, preferredPath?: string): Lesson | null {
  const path = pathOf(slug, preferredPath);
  const order = path?.slugs ?? [];
  const index = order.indexOf(slug);
  return index >= 0 && order[index + 1] ? getLesson(order[index + 1]) ?? null : null;
}

export function lessonsInModule(moduleId: string): Lesson[] {
  return EVERY_LESSON.filter((lesson) => lesson.moduleId === moduleId);
}

/** Every lesson with a page of its own. */
export function allLessonSlugs(): string[] {
  return EVERY_LESSON.map((lesson) => lesson.slug);
}

/** The first lesson not yet finished, or null when the whole course is complete. */
export function firstIncomplete(completedSlugs: string[]): Lesson | null {
  const completed = new Set(completedSlugs);
  return ALL_LESSONS.find((lesson) => !completed.has(lesson.slug)) ?? null;
}

export function hasFinishedCourse(completedSlugs: string[]): boolean {
  return firstIncomplete(completedSlugs) === null;
}

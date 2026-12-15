import type { Tint } from "@/config/homeBlocks";

/**
 * The Income Academy's content model. Course and lesson slugs are saved in progress records,
 * so never rename one; add new slugs instead.
 */

export type OpportunityTag =
  | "beginner"
  | "low-cost"
  | "digital"
  | "creative"
  | "service"
  | "content"
  | "ecommerce"
  | "flexible"
  | "advanced";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface KnowledgeCheck {
  q: string;
  options: string[];
  /** Index of the right option. */
  correct: number;
  explanation: string;
}

export interface LessonSection {
  heading: string;
  /** Plain paragraphs. A line that starts with "- " is shown as a list item. */
  body: string;
}

export interface IncomeLesson {
  slug: string;
  title: string;
  minutes: number;
  objectives: string[];
  sections: LessonSection[];
  /** A worked example from a real-life style situation. Names are made up. */
  example: { title: string; body: string };
  pansyTip: string;
  mistakes: string[];
  checks: KnowledgeCheck[];
  /** The practical task she does after reading. Her answer is saved on her device. */
  assignment: { title: string; prompt: string };
}

export interface CourseTool {
  name: string;
  use: string;
  /** "Free", "Free plan available" or "Paid". Prices change, so no amounts are given. */
  cost: "Free" | "Free plan available" | "Paid";
}

export interface IncomeCourse {
  slug: string;
  title: string;
  /** Short name used on cards, e.g. "Digital Products". */
  pathway: string;
  number: number;
  blurb: string;
  description: string;
  tags: OpportunityTag[];
  difficulty: Difficulty;
  /** A rough range in US dollars, with what it assumes. */
  startupCost: { low: number; high: number; assumes: string };
  /** Rough learning time in hours. */
  hours: number;
  tint: Tint;
  /** The practical tool that goes with this pathway. */
  tool: { label: string; href: string };
  flagship?: boolean;
  lessons: IncomeLesson[];
  checklist: string[];
  tools: CourseTool[];
  project: { title: string; brief: string; deliverables: string[] };
  /** What to do after finishing. */
  nextStep: { label: string; href: string };
}

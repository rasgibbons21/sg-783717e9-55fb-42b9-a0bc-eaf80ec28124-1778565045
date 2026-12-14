import { ALL_LESSONS, LEARNING_PATHS } from "@/data/lessons-stocks";
import { getStage, STAGES, type StageId } from "@/lib/journey/stages";
import { isStageSkipped, stageProgress, type JourneyState } from "@/lib/journey/logic";

/**
 * The educational certificates of completion. Each one is earned from saved records only:
 * journey tasks she ticked off in My Journey, or lessons she finished in the Academy.
 * They are not professional qualifications, licences or accreditation, and the certificate says so.
 */
export type CertificateCourse =
  | "financial-foundations"
  | "budgeting-money-management"
  | "savings-fundamentals"
  | "debt-management"
  | "income-development"
  | "investment-fundamentals"
  | "trading-fundamentals"
  | "complete-financial-journey"
  | "stock-analysis-foundations";

type Rule = { kind: "stage"; stage: StageId } | { kind: "path"; path: "investing" | "trading" } | { kind: "chart" } | { kind: "journey" };

export interface CertificateType {
  id: CertificateCourse;
  title: string;
  /** What she has to finish, in a line. */
  requirement: string;
  /** Pansy's words on the certificate itself. */
  pansy: string;
  rule: Rule;
}

export const CERTIFICATES: CertificateType[] = [
  {
    id: "financial-foundations",
    title: "Financial Foundations",
    requirement: "Finish stage 1 of My Journey, Plant the Seed.",
    pansy: "You took the first and bravest step: looking at your money with honest, kind eyes. I'm so proud of you.",
    rule: { kind: "stage", stage: "seed" },
  },
  {
    id: "budgeting-money-management",
    title: "Budgeting and Money Management",
    requirement: "Finish stage 2 of My Journey, Grow Your Roots.",
    pansy: "Every dollar now has a job, and you're the one giving the orders. That's real strength.",
    rule: { kind: "stage", stage: "roots" },
  },
  {
    id: "savings-fundamentals",
    title: "Savings Fundamentals",
    requirement: "Finish stage 3 of My Journey, Build Your Safety Net.",
    pansy: "You built a cushion for the unexpected. That's peace of mind you made yourself.",
    rule: { kind: "stage", stage: "safety" },
  },
  {
    id: "debt-management",
    title: "Debt Management Education",
    requirement: "Finish stage 4 of My Journey, Break Free From Debt.",
    pansy: "You faced your debt with a plan instead of fear. That takes courage, and it shows.",
    rule: { kind: "stage", stage: "debt" },
  },
  {
    id: "income-development",
    title: "Income Development",
    requirement: "Finish stage 5 of My Journey, Increase Your Income.",
    pansy: "You learned to see your skills as something valuable. Keep believing that.",
    rule: { kind: "stage", stage: "income" },
  },
  {
    id: "investment-fundamentals",
    title: "Investment Fundamentals",
    requirement: "Finish all 12 lessons in the Long-term investing path.",
    pansy: "You now understand how money can grow over time, and the risks that come with it. Learn on, and go at your own pace.",
    rule: { kind: "path", path: "investing" },
  },
  {
    id: "trading-fundamentals",
    title: "Trading Fundamentals",
    requirement: "Finish all 16 lessons in the Trading foundations path.",
    pansy: "You learned to put risk first and to practise before anything else. That's the most important lesson in trading.",
    rule: { kind: "path", path: "trading" },
  },
  {
    id: "complete-financial-journey",
    title: "Complete Financial Journey",
    requirement: "Finish every stage of My Journey. Stages you chose to skip, such as debt if you have none, still count.",
    pansy: "Look how far you've come, from a seed to full bloom. This is your journey, and you did it.",
    rule: { kind: "journey" },
  },
  {
    id: "stock-analysis-foundations",
    title: "Stock Analysis Foundations",
    requirement: "Finish every lesson in the Chart skills course.",
    pansy: "You learned to read a chart with patience and a plan. That's a skill that stays with you.",
    rule: { kind: "chart" },
  },
];

export function getCertificate(id: unknown): CertificateType | undefined {
  return typeof id === "string" ? CERTIFICATES.find((cert) => cert.id === id) : undefined;
}

/** What a certificate is checked against. */
export interface CompletionRecords {
  lessons: string[];
  journey: JourneyState;
}

/** How far she is towards a certificate, and whether her records already earn it. */
export function certificateProgress(cert: CertificateType, records: CompletionRecords): { done: number; total: number; earned: boolean } {
  const lessonsDone = new Set(records.lessons);
  const countLessons = (slugs: string[]) => {
    const done = slugs.filter((slug) => lessonsDone.has(slug)).length;
    return { done, total: slugs.length, earned: slugs.length > 0 && done === slugs.length };
  };
  switch (cert.rule.kind) {
    case "stage": {
      const stage = getStage(cert.rule.stage);
      const p = stageProgress(records.journey, stage);
      return { done: p.skipped ? 0 : p.done, total: p.total, earned: p.complete };
    }
    case "path": {
      const id = cert.rule.path;
      return countLessons(LEARNING_PATHS.find((path) => path.id === id)?.slugs ?? []);
    }
    case "chart":
      return countLessons(ALL_LESSONS.map((lesson) => lesson.slug));
    case "journey": {
      const finished = STAGES.filter((stage) => stageProgress(records.journey, stage).complete || isStageSkipped(records.journey, stage));
      const anyDone = STAGES.some((stage) => stageProgress(records.journey, stage).complete);
      return { done: finished.length, total: STAGES.length, earned: anyDone && finished.length === STAGES.length };
    }
  }
}

/** A certificate number nobody can guess, such as SBW-2026-7K3QX9MD. Letters that look alike are left out. */
export function newCertificateNumber(randomBytes: Uint8Array, year: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from(randomBytes.slice(0, 8), (byte) => alphabet[byte % alphabet.length]).join("");
  return `SBW-${year}-${code}`;
}

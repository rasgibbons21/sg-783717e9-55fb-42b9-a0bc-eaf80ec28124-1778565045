import type { Tint } from "@/config/homeBlocks";

export type StageId = "know" | "safety" | "debt" | "grow";

export interface JourneyStep {
  id: string;
  label: string;
  /** What Pansy calls this step in a sentence, e.g. "finish your budget". */
  today: string;
  href: string;
  cta: string;
}

export interface JourneyBadge {
  key: string;
  title: string;
  emoji: string;
  description: string;
}

export interface JourneyStage {
  id: StageId;
  number: number;
  emoji: string;
  title: string;
  short: string;
  tint: Tint;
  tip: string;
  skippable: boolean;
  steps: JourneyStep[];
  badge: JourneyBadge;
}

export const STAGES: JourneyStage[] = [
  {
    id: "know",
    number: 1,
    emoji: "🌱",
    title: "Know your money",
    short: "Track what comes in and goes out",
    tint: "pink",
    tip: "Start with what comes in and what goes out.",
    skippable: false,
    steps: [
      { id: "know-income", label: "Add your monthly income", today: "add your income", href: "/budget/setup", cta: "Add my income" },
      { id: "know-bills", label: "List your bills and spending", today: "list your bills", href: "/tools/bills", cta: "List my bills" },
      { id: "know-budget", label: "Build your first budget", today: "finish your budget", href: "/budget", cta: "Build my budget" },
    ],
    badge: { key: "stage-know", title: "Money Aware", emoji: "🌱", description: "Finished Know your money" },
  },
  {
    id: "safety",
    number: 2,
    emoji: "🌿",
    title: "Build a safety net",
    short: "Set an emergency savings goal",
    tint: "mint",
    tip: "Small amounts add up. Let's give your money a soft place to land.",
    skippable: false,
    steps: [
      { id: "safety-goal", label: "Set an emergency savings goal", today: "set your emergency goal", href: "/tools/emergency-fund", cta: "Set my goal" },
      { id: "safety-fund", label: "Start your emergency fund", today: "start your emergency fund", href: "/tools/savings-goal", cta: "Start my fund" },
      { id: "safety-challenge", label: "Complete a savings challenge", today: "finish a savings challenge", href: "/budget#challenges", cta: "Pick a challenge" },
    ],
    badge: { key: "stage-safety", title: "Safety Net", emoji: "🌿", description: "Finished Build a safety net" },
  },
  {
    id: "debt",
    number: 3,
    emoji: "🌷",
    title: "Tackle debt",
    short: "Choose a payoff plan or skip",
    tint: "butter",
    tip: "One debt at a time. Pick the plan that feels doable for you.",
    skippable: true,
    steps: [
      { id: "debt-list", label: "List your debts", today: "list your debts", href: "/tools/debt-payoff", cta: "List my debts" },
      { id: "debt-plan", label: "Choose a repayment plan", today: "choose your payoff plan", href: "/tools/debt-payoff", cta: "Choose my plan" },
      { id: "debt-track", label: "Update your progress after a payment", today: "update your debt progress", href: "/tools/debt-payoff", cta: "Update my progress" },
    ],
    badge: { key: "stage-debt", title: "Debt Tamer", emoji: "🌷", description: "Finished or skipped Tackle debt" },
  },
  {
    id: "grow",
    number: 4,
    emoji: "🌸",
    title: "Grow your wealth",
    short: "Learn the basics of investing",
    tint: "lavender",
    tip: "Now let's help your money grow, one lesson at a time.",
    skippable: false,
    steps: [
      { id: "grow-hustle", label: "Explore a side hustle", today: "explore a side hustle", href: "/work-from-home", cta: "Explore side hustles" },
      { id: "grow-invest", label: "Learn the basics of investing", today: "start an investing lesson", href: "/lessons", cta: "Start learning" },
      { id: "grow-networth", label: "Track your net worth", today: "track your net worth", href: "/tools/net-worth", cta: "Track my net worth" },
    ],
    badge: { key: "stage-grow", title: "Wealth Grower", emoji: "🌸", description: "Finished Grow your wealth" },
  },
];

export const STAGE_IDS = STAGES.map((s) => s.id);
export const STEP_IDS = STAGES.flatMap((s) => s.steps.map((step) => step.id));
export const TOTAL_STEPS = STEP_IDS.length;

export function getStage(id: StageId): JourneyStage {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export const EXTRA_BADGES: JourneyBadge[] = [
  { key: "brave-start", title: "Brave Start", emoji: "💌", description: "Told Pansy about your money" },
  { key: "first-step", title: "First Step", emoji: "👣", description: "Ticked off your first step" },
  { key: "challenge", title: "Challenge Champ", emoji: "⭐", description: "Finished a weekly challenge" },
  { key: "full-bloom", title: "Full Bloom", emoji: "🌺", description: "Finished all four stages" },
];

export const WEEKLY_CHALLENGES = [
  "Have one no-spend day this week.",
  "Move $10 into savings, or any amount that feels right.",
  "Check every bill's due date and write them down.",
  "Cancel one subscription you don't use.",
  "Pack lunch three times this week.",
  "Write down every purchase for three days.",
  "Sell or give away one thing you no longer need.",
  "Read one short investing lesson.",
];

// ---- Assessment ----

export type AnswerKey = "struggle" | "savings" | "debt" | "income" | "invested" | "goal";

export interface Question {
  key: AnswerKey;
  text: string;
  options: { value: string; label: string }[];
}

export const QUESTIONS: Question[] = [
  {
    key: "struggle",
    text: "What is your biggest financial struggle?",
    options: [
      { value: "month", label: "Making money last the month" },
      { value: "saving", label: "Saving anything at all" },
      { value: "debt", label: "Paying off debt" },
      { value: "earning", label: "Not earning enough" },
      { value: "start", label: "Not knowing where to start" },
    ],
  },
  {
    key: "savings",
    text: "Do you currently have savings?",
    options: [
      { value: "none", label: "Not yet" },
      { value: "little", label: "A little" },
      { value: "months", label: "A few months of bills" },
    ],
  },
  {
    key: "debt",
    text: "Are you struggling with debt?",
    options: [
      { value: "stressful", label: "Yes, it's stressful" },
      { value: "manageable", label: "Some, but it's manageable" },
      { value: "none", label: "No, I'm debt-free" },
    ],
  },
  {
    key: "income",
    text: "Do you want to earn additional income?",
    options: [
      { value: "yes", label: "Yes, as soon as I can" },
      { value: "later", label: "Maybe later" },
      { value: "no", label: "Not right now" },
    ],
  },
  {
    key: "invested",
    text: "Have you ever invested?",
    options: [
      { value: "never", label: "Never" },
      { value: "little", label: "A little" },
      { value: "regular", label: "Yes, regularly" },
    ],
  },
  {
    key: "goal",
    text: "What is your biggest financial goal?",
    options: [
      { value: "control", label: "Feel in control of my budget" },
      { value: "emergency", label: "Build an emergency fund" },
      { value: "debtfree", label: "Become debt-free" },
      { value: "earn", label: "Earn more money" },
      { value: "invest", label: "Start investing" },
    ],
  },
];

export type Answers = Record<AnswerKey, string>;

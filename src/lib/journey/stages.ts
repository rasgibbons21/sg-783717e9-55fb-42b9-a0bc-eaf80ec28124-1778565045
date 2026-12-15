/**
 * The seven-stage journey with Pansy. Stage and task ids are stored in journey_progress, so never rename one;
 * add new ids instead. Ids from the first four-stage journey (know-*, safety-*, debt-*, grow-*) are kept here so
 * members who already ticked them keep their progress.
 */

export type StageId = "seed" | "roots" | "safety" | "debt" | "income" | "invest" | "bloom";
export type InvestPath = "investing" | "trading";
export type StageIcon = "seed" | "sprout" | "jar" | "card" | "briefcase" | "chart" | "flower";

export interface JourneyStep {
  id: string;
  label: string;
  /** How Pansy says it in a sentence, e.g. "add your recurring bills". */
  today: string;
  href: string;
  cta: string;
  /** Rough minutes for the step, shown as "about 5 minutes". */
  minutes: number;
}

export interface JourneyBadge {
  key: string;
  title: string;
  description: string;
}

export interface StageExtra {
  name: string;
  body: string;
}

export interface JourneyStage {
  id: StageId;
  number: number;
  icon: StageIcon;
  title: string;
  theme: string;
  /** Card background. */
  bg: string;
  /** Stage 7 uses a plum card with light text. */
  dark?: boolean;
  intro: string;
  outcome: string;
  reward: string;
  skippable: boolean;
  steps: JourneyStep[];
  /** Stage 6 only: modules for each learning path, on top of `steps`. */
  paths?: Record<InvestPath, JourneyStep[]>;
  tools: { label: string; href: string }[];
  extras?: { title: string; items: StageExtra[] };
  badge: JourneyBadge;
}

const ask = (question: string) => `/ask-pansy?q=${encodeURIComponent(question)}`;
const lesson = (slug: string, path?: string) => (path ? `/lessons/${slug}?path=${path}` : `/lessons/${slug}`);

const step = (id: string, label: string, today: string, href: string, cta: string, minutes: number): JourneyStep => ({
  id,
  label,
  today,
  href,
  cta,
  minutes,
});

export const STAGES: JourneyStage[] = [
  {
    id: "seed",
    number: 1,
    icon: "seed",
    title: "Plant the Seed",
    theme: "Understanding your financial situation",
    bg: "var(--tile-pink)",
    intro: "You don't have to have everything figured out today. Let's start by understanding where your money goes.",
    outcome: "You'll know what comes in, what goes out and the one goal you're working towards.",
    reward: "Your seed is planted and begins to germinate.",
    skippable: false,
    steps: [
      step("seed-assessment", "Complete your financial assessment", "finish your assessment", "/journey/start", "Open my assessment", 3),
      step("seed-currency", "Select your preferred currency", "choose your currency", "/journey/start", "Choose my currency", 1),
      step("seed-sources", "Identify your income sources", "list where your money comes from", "/budget/setup", "List my income", 3),
      step("know-income", "Enter your income or use an example", "enter your income", "/budget/setup", "Enter my income", 3),
      step("know-bills", "List essential expenses", "list your essential expenses", "/tools/bills", "List my bills", 5),
      step("seed-flexible", "Identify flexible expenses", "spot your flexible expenses", "/budget", "Open my budget", 4),
      step("seed-goal", "Set your first financial goal", "set your first goal", "/tools/goals", "Set my goal", 3),
      step("seed-snapshot", "Review your financial snapshot", "review your snapshot", "/budget", "See my snapshot", 3),
    ],
    tools: [
      { label: "Income tracker", href: "/budget/setup" },
      { label: "Expense tracker", href: "/budget" },
      { label: "Financial assessment", href: "/journey/start" },
      { label: "Goal creator", href: "/tools/goals" },
    ],
    badge: { key: "stage-seed", title: "My First Step", description: "Finished Plant the Seed" },
  },
  {
    id: "roots",
    number: 2,
    icon: "sprout",
    title: "Grow Your Roots",
    theme: "Budgeting and everyday money management",
    bg: "var(--tile-mint)",
    intro: "Every beautiful garden needs strong roots. Your budget is where we'll begin building yours.",
    outcome: "You'll have a budget that fits your life and a simple way to keep it up to date.",
    reward: "Your plant grows its first leaves.",
    skippable: false,
    steps: [
      step("roots-learn", "Learn how budgeting works", "learn how budgeting works", ask("How does budgeting work, in simple terms?"), "Ask Pansy", 3),
      step("know-budget", "Create your first budget", "create your budget", "/budget", "Build my budget", 8),
      step("roots-method", "Choose a budgeting method", "choose a budgeting method", "/journey?task=roots-method", "See the methods", 4),
      step("roots-recurring", "Add recurring bills", "add your recurring bills", "/tools/bills", "Add my bills", 3),
      step("roots-calendar", "Create a bill payment calendar", "set your bill due dates", "/tools/bills", "Set due dates", 4),
      step("roots-daily", "Record daily expenses", "record today's spending", "/budget", "Log spending", 2),
      step("roots-optional", "Identify optional spending", "spot your optional spending", "/budget", "Review spending", 4),
      step("roots-seven-day", "Complete a seven-day spending challenge", "keep up your seven-day spending check", "/budget#challenges", "See challenges", 5),
      step("roots-review", "Review budget performance", "review how your budget did", "/budget", "Review my budget", 5),
      step("roots-adjust", "Adjust the budget", "adjust your budget", "/budget/setup", "Adjust my budget", 4),
    ],
    tools: [
      { label: "Budget planner", href: "/budget" },
      { label: "Bill tracker", href: "/tools/bills" },
      { label: "Budget setup", href: "/budget/setup" },
      { label: "Budget calculator", href: "/tools/calculators/budget" },
    ],
    extras: {
      title: "Budgeting methods",
      items: [
        { name: "Custom budget", body: "Set your own amount for each category, based on your real bills and spending." },
        { name: "Percentage-based", body: "Split income by percentages you choose, such as needs, wants and savings. Change any percentage to fit you." },
        { name: "Zero-based", body: "Give every unit of income a job until nothing is left unassigned, including savings." },
        { name: "Envelope budgeting", body: "Set a fixed amount for each spending area, and stop when that envelope is empty." },
        { name: "Pay yourself first", body: "Move a savings amount you choose as soon as you're paid, then budget the rest. Any amount counts." },
        { name: "Irregular income", body: "Budget from your lowest typical month, and save the extra from bigger months to smooth the gaps." },
      ],
    },
    badge: { key: "stage-roots", title: "Budget Builder", description: "Finished Grow Your Roots" },
  },
  {
    id: "safety",
    number: 3,
    icon: "jar",
    title: "Build Your Safety Net",
    theme: "Savings and emergency preparedness",
    bg: "var(--tile-butter)",
    intro: "Every little bit counts. Let's create a savings plan that fits your current situation.",
    outcome: "You'll have a savings target, a schedule and a tracker for your emergency fund.",
    reward: "Your plant grows stronger and adds more leaves.",
    skippable: false,
    steps: [
      step("safety-learn", "Learn why emergency savings matter", "learn why a safety net matters", ask("Why does an emergency fund matter, and how big should mine be?"), "Ask Pansy", 3),
      step("safety-goal", "Choose a personal savings target", "choose your savings target", "/tools/emergency-fund", "Set my target", 3),
      step("safety-schedule", "Set a savings schedule", "set your savings schedule", "/tools/savings-goal", "Set my schedule", 3),
      step("safety-fund", "Create an emergency fund tracker", "set up your emergency fund tracker", "/tools/emergency-fund", "Open the tracker", 3),
      step("safety-contribution", "Record a contribution or practise with an example", "record a savings contribution", "/tools/goals", "Record a contribution", 2),
      step("safety-challenge", "Choose a savings challenge", "choose a savings challenge", "/budget#challenges", "Pick a challenge", 3),
      step("safety-review", "Review progress", "review your savings progress", "/tools/emergency-fund", "Review progress", 3),
      step("safety-adjust", "Adjust the target when necessary", "check your savings target still fits", "/tools/emergency-fund", "Adjust my target", 2),
    ],
    tools: [
      { label: "Emergency fund", href: "/tools/emergency-fund" },
      { label: "Savings goal", href: "/tools/savings-goal" },
      { label: "Savings challenges", href: "/budget#challenges" },
      { label: "Goal timeline", href: "/tools/calculators/goal-timeline" },
    ],
    extras: {
      title: "Savings challenges",
      items: [
        { name: "Seven-day challenge", body: "Save any small amount you choose every day for a week." },
        { name: "Thirty-day challenge", body: "One small saving action a day for a month, in your own currency and amounts." },
        { name: "Fifty-two-week challenge", body: "Save a little each week and raise it gently, or keep it flat. You set the amounts." },
        { name: "No-spend weekend", body: "Spend only on essentials for one weekend and move what you didn't spend to savings." },
        { name: "Small-change challenge", body: "Put aside spare change or round-ups whenever you can." },
        { name: "Custom challenge", body: "Pick your own amount, length and reason." },
        { name: "Emergency fund challenge", body: "Work towards a first starter target, such as one week of essential bills." },
      ],
    },
    badge: { key: "stage-safety", title: "Safety Net Starter", description: "Finished Build Your Safety Net" },
  },
  {
    id: "debt",
    number: 4,
    icon: "card",
    title: "Break Free From Debt",
    theme: "Debt education and repayment planning",
    bg: "var(--tile-peach)",
    intro: "Debt can feel overwhelming. We'll take it one step at a time, without judgement.",
    outcome: "You'll understand your debts and have a repayment plan you can follow.",
    reward: "Your plant grows a stronger stem.",
    skippable: true,
    steps: [
      step("debt-types", "Understand different types of debt", "learn the different types of debt", ask("What are the main types of debt and how are they different?"), "Ask Pansy", 4),
      step("debt-list", "Enter outstanding balances", "enter your balances", "/tools/debt-payoff", "Enter my balances", 4),
      step("debt-rates", "Record interest rates", "record your interest rates", "/tools/debt-payoff", "Add interest rates", 3),
      step("debt-minimums", "Record minimum payments", "record your minimum payments", "/tools/debt-payoff", "Add minimum payments", 3),
      step("debt-snowball", "Learn about the debt snowball method", "learn the snowball method", ask("How does the debt snowball method work?"), "Ask Pansy", 3),
      step("debt-avalanche", "Learn about the debt avalanche method", "learn the avalanche method", ask("How does the debt avalanche method work?"), "Ask Pansy", 3),
      step("debt-compare", "Compare repayment scenarios", "compare repayment plans", "/tools/debt-payoff", "Compare plans", 5),
      step("debt-plan", "Create a repayment plan", "create your repayment plan", "/tools/debt-payoff", "Create my plan", 5),
      step("debt-track", "Track payment progress", "update your debt progress", "/tools/debt-payoff", "Update progress", 2),
      step("debt-schedule", "Review the repayment schedule", "review your repayment schedule", "/tools/debt-payoff", "Review schedule", 3),
    ],
    tools: [
      { label: "Debt payoff planner", href: "/tools/debt-payoff" },
      { label: "Debt snowball", href: "/tools/calculators/debt-snowball" },
      { label: "Debt avalanche", href: "/tools/calculators/debt-avalanche" },
    ],
    badge: { key: "stage-debt", title: "Debt Plan Champion", description: "Made a repayment plan, or have no debt" },
  },
  {
    id: "income",
    number: 5,
    icon: "briefcase",
    title: "Increase Your Income",
    theme: "Income development and entrepreneurship",
    bg: "var(--tile-sky)",
    intro: "Let's explore your talents, your available time and opportunities to earn additional income.",
    outcome: "You'll have one income idea researched, a plan to try it and a way to track what it brings in.",
    reward: "Your flower grows its first bud.",
    skippable: false,
    steps: [
      step("income-skills", "Complete a skills assessment", "list your skills", "/income-academy/finder", "Find my side hustle", 5),
      step("income-interests", "Identify interests and available resources", "note your interests and time", ask("Help me work out how much time and what tools I have for a side hustle."), "Ask Pansy", 4),
      step("grow-hustle", "Explore side hustle categories", "explore side hustle ideas", "/work-from-home", "Explore ideas", 5),
      step("income-pick", "Select an opportunity to research", "pick one idea to research", "/income-academy", "Explore pathways", 5),
      step("income-costs", "Learn startup cost considerations", "learn about startup costs", ask("What startup costs should I think about before starting a side hustle?"), "Ask Pansy", 3),
      step("income-plan", "Create an income development plan", "write your income plan", ask("Help me write a simple plan to start a side hustle."), "Ask Pansy", 6),
      step("income-goal", "Set a realistic income goal", "set a realistic income goal", "/tools/savings-goal", "Set my goal", 3),
      step("income-track", "Track income and related expenses", "track your side income", "/budget", "Track income", 3),
      step("income-review", "Review results", "review how it's going", "/budget", "Review results", 3),
    ],
    tools: [
      { label: "Income Academy", href: "/income-academy" },
      { label: "Side Hustle Finder", href: "/income-academy/finder" },
      { label: "Work-from-home tutorials", href: "/work-from-home" },
      { label: "Budget planner", href: "/budget" },
      { label: "Side hustle profit", href: "/tools/calculators/side-hustle" },
      { label: "Startup cost calculator", href: "/tools/calculators/startup-cost" },
    ],
    badge: { key: "stage-income", title: "Income Explorer", description: "Finished Increase Your Income" },
  },
  {
    id: "invest",
    number: 6,
    icon: "chart",
    title: "Learn to Invest and Trade",
    theme: "Financial market education",
    bg: "var(--tile-lavender)",
    intro: "Let's explore how financial markets work and build your understanding through education and practice.",
    outcome: "You'll understand how markets work and finish one learning path, practising only with pretend money.",
    reward: "Your flower begins to open.",
    skippable: false,
    steps: [step("invest-path", "Choose your learning path", "choose investing or trading", "/journey?task=invest-path", "Choose my path", 1)],
    paths: {
      investing: [
        step("grow-invest", "What is investing?", "learn what investing is", lesson("what-is-investing", "investing"), "Start lesson", 4),
        step("inv-saving", "Saving versus investing", "compare saving and investing", lesson("saving-vs-investing", "investing"), "Start lesson", 5),
        step("inv-stocks", "Understanding stocks", "learn how stocks work", lesson("how-the-stock-market-works", "investing"), "Start lesson", 4),
        step("inv-bonds", "Understanding bonds", "learn about bonds", lesson("understanding-bonds", "investing"), "Start lesson", 5),
        step("inv-etfs", "Understanding ETFs", "learn about ETFs", lesson("stocks-and-etfs", "investing"), "Start lesson", 4),
        step("inv-compound", "Compound growth", "learn about compound growth", lesson("compound-growth", "investing"), "Start lesson", 5),
        step("inv-diversify", "Diversification", "learn about diversification", lesson("diversification", "investing"), "Start lesson", 4),
        step("inv-risk", "Understanding market risk", "learn about market risk", lesson("market-risk", "investing"), "Start lesson", 5),
        step("inv-fees", "Investment fees and expenses", "learn about investment fees", lesson("investment-fees", "investing"), "Start lesson", 4),
        step("inv-longterm", "Long-term investing principles", "learn long-term investing principles", lesson("long-term-investing", "investing"), "Start lesson", 5),
        step("inv-retirement", "Retirement planning fundamentals", "learn retirement basics", lesson("retirement-basics", "investing"), "Start lesson", 5),
        step("inv-simulated", "Understanding simulated portfolios", "learn about practice portfolios", lesson("simulated-portfolios", "investing"), "Start lesson", 4),
      ],
      trading: [
        step("trd-markets", "How financial markets work", "learn how markets work", lesson("how-the-stock-market-works", "trading"), "Start lesson", 4),
        step("trd-vs-investing", "Trading versus investing", "compare trading and investing", lesson("trading-vs-investing", "trading"), "Start lesson", 5),
        step("trd-candles", "Understanding candlesticks", "learn to read candlesticks", lesson("candles-and-volume", "trading"), "Start lesson", 8),
        step("trd-timeframes", "Understanding timeframes", "learn about timeframes", lesson("timeframes", "trading"), "Start lesson", 6),
        step("trd-trends", "Trends and market direction", "learn about trends", lesson("trend-and-swings", "trading"), "Start lesson", 8),
        step("trd-sr", "Support and resistance", "learn support and resistance", lesson("support-and-resistance", "trading"), "Start lesson", 8),
        step("trd-structure", "Market structure", "learn market structure", lesson("break-of-structure", "trading"), "Start lesson", 8),
        step("trd-volume", "Volume", "learn about volume", lesson("relative-volume", "trading"), "Start lesson", 6),
        step("trd-liquidity", "Liquidity", "learn about liquidity", lesson("where-liquidity-rests", "trading"), "Start lesson", 8),
        step("trd-fvg", "Fair value gaps", "learn fair value gaps", lesson("fair-value-gaps", "trading"), "Start lesson", 8),
        step("trd-ob", "Order blocks", "learn order blocks", lesson("order-blocks", "trading"), "Start lesson", 8),
        step("trd-risk", "Risk management", "learn risk management", lesson("risk-management-basics", "trading"), "Start lesson", 6),
        step("trd-psychology", "Trading psychology", "learn trading psychology", lesson("trading-psychology", "trading"), "Start lesson", 6),
        step("trd-plan", "Developing a trading plan", "build your trading plan", lesson("the-execution-checklist", "trading"), "Start lesson", 8),
        step("trd-paper", "Paper trading", "learn to paper trade", lesson("paper-trading", "trading"), "Start lesson", 5),
        step("trd-review", "Reviewing simulated performance", "learn to review your practice", lesson("reviewing-practice-results", "trading"), "Start lesson", 5),
      ],
    },
    tools: [
      { label: "Lessons", href: "/lessons" },
      { label: "Practice with pretend money", href: "/practice" },
      { label: "Glossary", href: "/glossary" },
      { label: "Compound growth", href: "/tools/calculators/compound-growth" },
    ],
    badge: { key: "stage-invest", title: "Market Skills Graduate", description: "Finished a learning path" },
  },
  {
    id: "bloom",
    number: 7,
    icon: "flower",
    title: "In Full Bloom",
    theme: "Long-term financial confidence and continued education",
    bg: "var(--bloom-plum)",
    dark: true,
    intro: "Look how far you've come. Let's continue building healthy financial habits and celebrating your progress.",
    outcome: "You'll have a personal plan for the year ahead and habits that keep you growing.",
    reward: "Your flower is in full bloom.",
    skippable: false,
    steps: [
      step("grow-networth", "Create a net worth overview", "create your net worth overview", "/tools/net-worth", "Open net worth", 6),
      step("bloom-goals-review", "Review financial goals", "review your goals", "/tools/goals", "Review goals", 3),
      step("bloom-savings-review", "Review savings progress", "review your savings", "/tools/emergency-fund", "Review savings", 3),
      step("bloom-debt-review", "Review debt progress where applicable", "review your debt progress", "/tools/debt-payoff", "Review debt", 3),
      step("bloom-retirement", "Explore retirement planning education", "explore retirement planning", lesson("retirement-basics"), "Start lesson", 5),
      step("bloom-longterm", "Learn about long-term financial planning", "learn long-term planning", ask("How do I make a long-term financial plan?"), "Ask Pansy", 5),
      step("bloom-monthly", "Complete a monthly financial review", "do your monthly review", "/budget", "Start my review", 10),
      step("bloom-new-goals", "Create new financial goals", "set new goals", "/tools/goals", "Set new goals", 4),
      step("bloom-challenge", "Select an advanced challenge", "pick an advanced challenge", "/budget#challenges", "Pick a challenge", 3),
      step("bloom-plan", "Create a personal financial development plan", "write your development plan", ask("Help me write a personal financial development plan for the next year."), "Ask Pansy", 10),
    ],
    tools: [
      { label: "Net worth tracker", href: "/tools/net-worth" },
      { label: "Retirement projection", href: "/tools/calculators/retirement" },
      { label: "All calculators", href: "/tools/calculators" },
    ],
    badge: { key: "stage-bloom", title: "In Full Bloom", description: "Finished every stage" },
  },
];

export const STAGE_IDS = STAGES.map((s) => s.id);

/** Every step in every stage and path, for checking saved ids. */
export const ALL_STEPS: JourneyStep[] = STAGES.flatMap((s) => [...s.steps, ...(s.paths ? [...s.paths.investing, ...s.paths.trading] : [])]);
export const STEP_IDS = Array.from(new Set(ALL_STEPS.map((s) => s.id)));

export function getStage(id: StageId): JourneyStage {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export function findStep(stepId: string): { stage: JourneyStage; step: JourneyStep } | null {
  for (const stage of STAGES) {
    const all = [...stage.steps, ...(stage.paths ? [...stage.paths.investing, ...stage.paths.trading] : [])];
    const hit = all.find((s) => s.id === stepId);
    if (hit) return { stage, step: hit };
  }
  return null;
}

/** Stage ids from the first four-stage journey, mapped to where those members now start. */
export const LEGACY_STAGE: Record<string, StageId> = { know: "seed", safety: "safety", debt: "debt", grow: "income" };

export const EXTRA_BADGES: JourneyBadge[] = [
  { key: "brave-start", title: "Brave Start", description: "Told Pansy about your money" },
  { key: "first-step", title: "First Task", description: "Finished your first task" },
  { key: "challenge", title: "Challenge Champ", description: "Finished a daily or weekly challenge" },
];

export const WEEKLY_CHALLENGES = [
  "Have one no-spend day this week.",
  "Move a small amount into savings, any amount that feels right.",
  "Check every bill's due date and write them down.",
  "Cancel one subscription you don't use.",
  "Pack lunch three times this week.",
  "Write down every purchase for three days.",
  "Sell or give away one thing you no longer need.",
  "Read one short money lesson.",
];

// ---- Assessment ----

export type HelpTopic =
  | "money"
  | "saving"
  | "debt"
  | "bills"
  | "income"
  | "hustle"
  | "invest"
  | "trade"
  | "retirement"
  | "everything"
  | "unsure";

export interface Answers {
  help: HelpTopic[];
  situation: string | null;
  experience: string | null;
  /** ISO 4217 code, e.g. "JMD". */
  currency: string | null;
  incomeFrequency: string | null;
  time: string | null;
  goal: string | null;
  /** Her own words, when she wrote her goal herself. */
  goalCustom: string | null;
}

export type QuestionKey = "help" | "situation" | "experience" | "currency" | "incomeFrequency" | "time" | "goal";

export interface Question {
  key: QuestionKey;
  text: string;
  multi?: boolean;
  skippable: boolean;
  options: { value: string; label: string }[];
}

export const CURRENCIES = ["USD", "JMD", "CAD", "GBP", "EUR", "AUD", "TTD", "BBD", "NGN", "GHS", "KES", "ZAR", "INR", "NZD"];

export const QUESTIONS: Question[] = [
  {
    key: "help",
    text: "What would you like help with?",
    multi: true,
    skippable: false,
    options: [
      { value: "money", label: "Managing my money" },
      { value: "saving", label: "Saving more money" },
      { value: "debt", label: "Getting out of debt" },
      { value: "bills", label: "Paying my bills on time" },
      { value: "income", label: "Increasing my income" },
      { value: "hustle", label: "Starting a side hustle" },
      { value: "invest", label: "Learning to invest" },
      { value: "trade", label: "Learning to trade" },
      { value: "retirement", label: "Preparing for retirement" },
      { value: "everything", label: "Improving everything" },
      { value: "unsure", label: "I'm unsure where to start" },
    ],
  },
  {
    key: "situation",
    text: "How would you describe your current financial situation?",
    skippable: true,
    options: [
      { value: "paycheque", label: "I live from paycheque to paycheque" },
      { value: "bills", label: "I struggle to manage my bills" },
      { value: "debt", label: "I have outstanding debt" },
      { value: "savings", label: "I have some savings" },
      { value: "comfortable", label: "I am financially comfortable" },
      { value: "ready-invest", label: "I am ready to learn about investing" },
    ],
  },
  {
    key: "experience",
    text: "How much experience do you have with money management?",
    skippable: true,
    options: [
      { value: "beginner", label: "Complete beginner" },
      { value: "basics", label: "I understand the basics" },
      { value: "budget", label: "I already manage a budget" },
      { value: "investing", label: "I have experience with investing" },
      { value: "experienced", label: "I am an experienced learner" },
    ],
  },
  {
    key: "currency",
    text: "What currency do you primarily use?",
    skippable: true,
    options: CURRENCIES.map((c) => ({ value: c, label: c })),
  },
  {
    key: "incomeFrequency",
    text: "How often do you receive income?",
    skippable: true,
    options: [
      { value: "weekly", label: "Weekly" },
      { value: "biweekly", label: "Every two weeks" },
      { value: "semimonthly", label: "Twice monthly" },
      { value: "monthly", label: "Monthly" },
      { value: "irregular", label: "Irregular income" },
      { value: "none", label: "No regular income" },
    ],
  },
  {
    key: "time",
    text: "How much time can you dedicate to your financial journey?",
    skippable: true,
    options: [
      { value: "5", label: "5 minutes daily" },
      { value: "10", label: "10 minutes daily" },
      { value: "15", label: "15 minutes daily" },
      { value: "30", label: "30 minutes daily" },
      { value: "own-pace", label: "At my own pace" },
    ],
  },
  {
    key: "goal",
    text: "What is your biggest financial goal?",
    skippable: true,
    options: [
      { value: "control", label: "Feel in control of my money" },
      { value: "bills", label: "Pay my bills on time, every time" },
      { value: "emergency", label: "Build an emergency fund" },
      { value: "debtfree", label: "Become debt-free" },
      { value: "earn", label: "Earn more money" },
      { value: "invest", label: "Start investing" },
      { value: "home", label: "Save for a home" },
      { value: "retire", label: "Retire comfortably" },
      { value: "own", label: "Something else (I'll write it)" },
    ],
  },
];

export const EMPTY_ANSWERS: Answers = {
  help: [],
  situation: null,
  experience: null,
  currency: null,
  incomeFrequency: null,
  time: null,
  goal: null,
  goalCustom: null,
};

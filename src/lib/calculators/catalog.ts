import type { BloomIconName } from "@/config/icons";
import type { Tint } from "@/config/homeBlocks";

export type CalcGroup = "Everyday money" | "Debt" | "Growing money" | "Quick maths" | "Business";

export interface CalcInfo {
  id: string;
  title: string;
  blurb: string;
  group: CalcGroup;
  icon: BloomIconName;
  tint: Tint;
  /** What the maths takes for granted, shown under every result. */
  assumptions: string[];
  /** A general question for Pansy. It never carries the person's own amounts. */
  askPansy: string;
  /** Growth projections carry the hypothetical, not-guaranteed note. */
  projection?: boolean;
}

export const CALC_INFO: CalcInfo[] = [
  {
    id: "budget",
    title: "Budget",
    blurb: "See what's left each month, even when your pay changes.",
    group: "Everyday money",
    icon: "budget",
    tint: "pink",
    assumptions: ["All amounts are for one month.", "If you give a lowest month, the plan uses it so a slow month is covered."],
    askPansy: "How do I build a budget that works when my income changes from month to month?",
  },
  {
    id: "savings-goal",
    title: "Savings goal",
    blurb: "How long a goal takes, or what to save each month.",
    group: "Everyday money",
    icon: "savings",
    tint: "mint",
    assumptions: [
      "You save the same amount at the end of each month.",
      "Any interest is added monthly at the rate you enter and stays the same.",
    ],
    askPansy: "What are good ways to stay on track with a savings goal?",
  },
  {
    id: "emergency-fund",
    title: "Emergency fund",
    blurb: "Your safety cushion, the gap and when it's full.",
    group: "Everyday money",
    icon: "emergency-fund",
    tint: "butter",
    assumptions: [
      "The target is your monthly must-pay costs times the months you pick.",
      "No interest is counted, so the date is a careful one.",
    ],
    askPansy: "How big should my emergency fund be, and where should I keep it?",
  },
  {
    id: "net-worth",
    title: "Net worth",
    blurb: "What you own minus what you owe.",
    group: "Everyday money",
    icon: "net-worth",
    tint: "lavender",
    assumptions: ["Use today's values: what things would sell for, and balances as they stand."],
    askPansy: "What is net worth and why does it matter if mine is negative?",
  },
  {
    id: "side-hustle",
    title: "Side hustle profit",
    blurb: "What you really keep after fees, costs and tax.",
    group: "Everyday money",
    icon: "side-hustles",
    tint: "peach",
    assumptions: [
      "Fees are a percent of sales.",
      "Tax is set aside only when there's a profit, at the percent you enter. Your local rules decide what you owe.",
    ],
    askPansy: "How should I price my side hustle and set money aside for tax?",
  },
  {
    id: "debt-repayment",
    title: "Debt repayment",
    blurb: "When one debt is paid off and what the interest costs.",
    group: "Debt",
    icon: "debt-payoff",
    tint: "butter",
    assumptions: [
      "Interest is added monthly at one twelfth of the yearly rate.",
      "You pay the same amount every month and add no new spending.",
    ],
    askPansy: "How does credit card interest work, and how can I pay my balance off faster?",
  },
  {
    id: "debt-snowball",
    title: "Debt snowball",
    blurb: "Smallest balance first, for quick wins.",
    group: "Debt",
    icon: "break-free-from-debt",
    tint: "pink",
    assumptions: [
      "Every minimum is paid each month.",
      "Your extra amount, plus each minimum that frees up, goes to the smallest balance.",
      "Rates stay the same and no new debt is added.",
    ],
    askPansy: "How does the debt snowball method work?",
  },
  {
    id: "debt-avalanche",
    title: "Debt avalanche",
    blurb: "Highest rate first, to pay the least interest.",
    group: "Debt",
    icon: "break-free-from-debt",
    tint: "sky",
    assumptions: [
      "Every minimum is paid each month.",
      "Your extra amount, plus each minimum that frees up, goes to the highest rate.",
      "Rates stay the same and no new debt is added.",
    ],
    askPansy: "How does the debt avalanche method work, and when is it better than the snowball?",
  },
  {
    id: "loan-repayment",
    title: "Loan repayment",
    blurb: "Monthly payment and total interest on a loan.",
    group: "Debt",
    icon: "debt-payoff",
    tint: "mint",
    assumptions: ["A fixed rate and equal monthly payments.", "Fees and insurance aren't included."],
    askPansy: "What should I check before taking out a loan?",
  },
  {
    id: "compound-growth",
    title: "Compound growth",
    blurb: "How money can grow when growth earns growth.",
    group: "Growing money",
    icon: "investing",
    tint: "lavender",
    assumptions: [
      "The rate you enter stays the same every year.",
      "Deposits are added at the end of each month.",
      "Fees and taxes aren't included.",
    ],
    askPansy: "What is compound growth, explained simply?",
    projection: true,
  },
  {
    id: "investment-growth",
    title: "Investment growth simulator",
    blurb: "Low, middle and high paths side by side.",
    group: "Growing money",
    icon: "learn-to-invest-and-trade",
    tint: "sky",
    assumptions: [
      "Each path uses one steady rate, which real markets never do.",
      "Deposits are added at the end of each month.",
      "Fees and taxes aren't included.",
    ],
    askPansy: "Why do investments go up and down, and how do people think about risk over time?",
    projection: true,
  },
  {
    id: "retirement",
    title: "Retirement projection",
    blurb: "A rough look at what you might have later.",
    group: "Growing money",
    icon: "in-full-bloom",
    tint: "peach",
    assumptions: [
      "A steady growth rate and steady monthly deposits until you retire.",
      "Today's money divides by the inflation rate you enter.",
      "Pensions, fees and taxes aren't included.",
    ],
    askPansy: "How do people start planning for retirement when they're starting late?",
    projection: true,
  },
  {
    id: "inflation",
    title: "Inflation",
    blurb: "What prices could be later, and what today's money buys.",
    group: "Growing money",
    icon: "grow-your-roots",
    tint: "butter",
    assumptions: ["One steady inflation rate every year. Real inflation changes from year to year."],
    askPansy: "What is inflation and how does it affect my savings?",
  },
  {
    id: "goal-timeline",
    title: "Financial goal timeline",
    blurb: "Dates for each quarter of the way to your goal.",
    group: "Quick maths",
    icon: "goals",
    tint: "peach",
    assumptions: ["No interest is counted.", "If you choose a yearly raise, your monthly amount goes up once every 12 months."],
    askPansy: "How do I set a money goal I'll actually stick with?",
  },
  {
    id: "percentage",
    title: "Percentage",
    blurb: "Percent of, percent change and more.",
    group: "Quick maths",
    icon: "calculators",
    tint: "pink",
    assumptions: ["Answers are rounded to two decimal places."],
    askPansy: "How do I work out percentages in my head for discounts and price changes?",
  },
  {
    id: "startup-cost",
    title: "Startup cost",
    blurb: "What it takes to get a side business started.",
    group: "Business",
    icon: "plant-the-seed",
    tint: "mint",
    assumptions: ["Running costs are the same each month.", "The cushion is a percent of everything else, for surprises."],
    askPansy: "How do I keep startup costs low when I start a side business?",
  },
  {
    id: "product-revenue",
    title: "Digital product revenue",
    blurb: "What your chosen price and sales add up to after fees.",
    group: "Business",
    icon: "increase-your-income",
    tint: "pink",
    assumptions: ["You choose the number of sales; it isn't a prediction.", "Fees are a percent of sales plus any fixed fee per order."],
    askPansy: "How do I think about pricing and fees for a digital product?",
  },
  {
    id: "pricing",
    title: "Product pricing",
    blurb: "A price that covers costs, your time and some profit.",
    group: "Business",
    icon: "goals",
    tint: "butter",
    assumptions: ["Your creation time is shared across the sales you enter.", "Fees are taken from the final price."],
    askPansy: "How do I decide what to charge for something I made?",
  },
  {
    id: "pod-profit",
    title: "Print on demand profit",
    blurb: "What you keep per item after printing, shipping and fees.",
    group: "Business",
    icon: "side-hustles",
    tint: "peach",
    assumptions: ["Costs are per item.", "Check your supplier's and marketplace's current prices and fees."],
    askPansy: "How do print on demand sellers work out their profit per item?",
  },
  {
    id: "freelance-rate",
    title: "Freelance rate",
    blurb: "An hourly rate that covers your income goal, costs and tax.",
    group: "Business",
    icon: "learn",
    tint: "lavender",
    assumptions: ["A month is 52 weeks divided by 12.", "Only billable hours earn money; the rest is admin and finding clients."],
    askPansy: "How do freelancers work out a fair hourly rate?",
  },
  {
    id: "affiliate-sim",
    title: "Affiliate example",
    blurb: "A hypothetical example of how clicks, sales and commission connect.",
    group: "Business",
    icon: "net-worth",
    tint: "sky",
    assumptions: ["Every rate is your own guess.", "It ignores returns, reversed commissions and payout minimums."],
    askPansy: "How does affiliate commission work and what affects it?",
  },
];

export const CALC_INFO_BY_ID: Record<string, CalcInfo> = Object.fromEntries(CALC_INFO.map((c) => [c.id, c]));
export const CALC_GROUPS: CalcGroup[] = ["Everyday money", "Debt", "Growing money", "Business", "Quick maths"];

export const PROJECTION_NOTE =
  "This is a hypothetical example, not a forecast. Returns are not guaranteed, and you could get back less than you put in.";
export const EDUCATION_NOTE = "For learning and planning only. These are simple estimates, not financial advice.";

/** Which of Pansy's poses sits beside the Ask Pansy box. */
export function pansyPoseFor(id: string): "calculator" | "savings" | "chart" | "laptop" {
  if (["savings-goal", "emergency-fund", "goal-timeline"].includes(id)) return "savings";
  if (["compound-growth", "investment-growth", "retirement", "inflation"].includes(id)) return "chart";
  if (id === "side-hustle" || ["startup-cost", "product-revenue", "pricing", "pod-profit", "freelance-rate", "affiliate-sim"].includes(id)) return "laptop";
  return "calculator";
}

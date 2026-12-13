import {
  BookOpen,
  Briefcase,
  Calculator,
  CalendarCheck,
  CandlestickChart,
  CreditCard,
  Crosshair,
  Landmark,
  LineChart,
  NotebookPen,
  PiggyBank,
  ScanSearch,
  ShieldCheck,
  Sprout,
  Target,
  TrendingUp,
  Trophy,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type Tint = "pink" | "mint" | "butter" | "lavender" | "peach" | "sky";

export interface HomeBlock {
  label: string;
  href: string;
  icon: LucideIcon;
  tint: Tint;
}

export interface HomeSection {
  title: string;
  blocks: HomeBlock[];
}

// Every block opens a working page. The pastel order repeats per section, as in the design.
export const HOME_SECTIONS: HomeSection[] = [
  {
    title: "My money",
    blocks: [
      { label: "Budget", href: "/budget", icon: Wallet, tint: "pink" },
      { label: "Savings", href: "/budget#challenges", icon: PiggyBank, tint: "mint" },
      { label: "Debt payoff", href: "/tools/debt-payoff", icon: CreditCard, tint: "butter" },
      { label: "Investing", href: "/markets", icon: Sprout, tint: "lavender" },
      { label: "Goals", href: "/tools/savings-goal", icon: Target, tint: "peach" },
      { label: "Learn", href: "/lessons", icon: BookOpen, tint: "sky" },
    ],
  },
  {
    title: "More tools",
    blocks: [
      { label: "Side hustles", href: "/work-from-home", icon: Briefcase, tint: "pink" },
      { label: "Bill tracker", href: "/tools/bills", icon: CalendarCheck, tint: "mint" },
      { label: "Emergency fund", href: "/tools/emergency-fund", icon: ShieldCheck, tint: "butter" },
      { label: "Net worth", href: "/tools/net-worth", icon: TrendingUp, tint: "lavender" },
      { label: "Savings challenges", href: "/budget#challenges", icon: Trophy, tint: "peach" },
      { label: "Calculators", href: "/tools", icon: Calculator, tint: "sky" },
    ],
  },
  {
    title: "Trading",
    blocks: [
      { label: "Markets", href: "/markets", icon: LineChart, tint: "pink" },
      { label: "Stock scanner", href: "/scanner", icon: ScanSearch, tint: "mint" },
      { label: "Trade planner", href: "/tools/trade-planner", icon: Crosshair, tint: "butter" },
      { label: "Practice trading", href: "/practice", icon: CandlestickChart, tint: "lavender" },
      { label: "Trade journal", href: "/journal", icon: NotebookPen, tint: "peach" },
      { label: "Brokers", href: "/brokers", icon: Landmark, tint: "sky" },
    ],
  },
];

export const TINT_BG: Record<Tint, string> = {
  pink: "var(--tile-pink)",
  mint: "var(--tile-mint)",
  butter: "var(--tile-butter)",
  lavender: "var(--tile-lavender)",
  peach: "var(--tile-peach)",
  sky: "var(--tile-sky)",
};

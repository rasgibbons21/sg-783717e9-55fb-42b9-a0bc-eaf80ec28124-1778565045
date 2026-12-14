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
import type { BloomIconName } from "@/config/icons";

export type Tint = "pink" | "mint" | "butter" | "lavender" | "peach" | "sky";

export interface HomeBlock {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Ras's illustrated icon. Blocks without one show the line icon. */
  bloomIcon?: BloomIconName;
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
      { label: "Budget", href: "/budget", icon: Wallet, bloomIcon: "budget", tint: "pink" },
      { label: "Savings", href: "/budget#savings", icon: PiggyBank, bloomIcon: "savings", tint: "mint" },
      { label: "Debt Payoff", href: "/tools/debt-payoff", icon: CreditCard, bloomIcon: "debt-payoff", tint: "butter" },
      { label: "Investing", href: "/lessons?path=beginner", icon: Sprout, bloomIcon: "investing", tint: "lavender" },
      { label: "Goals", href: "/tools/goals", icon: Target, bloomIcon: "goals", tint: "peach" },
      { label: "Learn", href: "/lessons", icon: BookOpen, bloomIcon: "learn", tint: "sky" },
    ],
  },
  {
    title: "More tools",
    blocks: [
      { label: "Side Hustles", href: "/work-from-home", icon: Briefcase, bloomIcon: "side-hustles", tint: "pink" },
      { label: "Bill Tracker", href: "/tools/bills", icon: CalendarCheck, bloomIcon: "bill-tracker", tint: "mint" },
      { label: "Emergency Fund", href: "/tools/emergency-fund", icon: ShieldCheck, bloomIcon: "emergency-fund", tint: "butter" },
      { label: "Net Worth", href: "/tools/net-worth", icon: TrendingUp, bloomIcon: "net-worth", tint: "lavender" },
      { label: "Savings Challenges", href: "/budget#challenges", icon: Trophy, bloomIcon: "savings-challenges", tint: "peach" },
      { label: "Calculators", href: "/tools/calculators", icon: Calculator, bloomIcon: "calculators", tint: "sky" },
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

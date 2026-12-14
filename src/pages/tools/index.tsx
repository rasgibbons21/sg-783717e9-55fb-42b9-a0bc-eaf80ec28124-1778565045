import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Calculator,
  CreditCard,
  Landmark,
  LineChart,
  MessageCircleHeart,
  ScanSearch,
  ShieldCheck,
  Sprout,
  Target,
  TrendingUp,
  Trophy,
  Wallet,
  type LucideIcon,
  Layers,
  Newspaper,
  Flower2,
  Sun,
  ClipboardList,
  CalendarDays,
} from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { BloomIcon } from "@/components/brand/BloomIcon";

interface Tool {
  href: string;
  title: string;
  body: string;
  icon: LucideIcon;
}

const TOOLS: Tool[] = [
  { href: "/tools/debt-payoff", title: "Debt payoff", body: "See when you'll be debt-free and what the interest costs.", icon: CreditCard },
  {
    href: "/tools/goals",
    title: "My goals",
    body: "Track every goal, each deposit and whether you're on time for your date.",
    icon: Target,
  },
  { href: "/tools/savings-goal", title: "Savings goal", body: "How long a goal takes, or what to save each month.", icon: Target },
  { href: "/tools/emergency-fund", title: "Emergency fund", body: "Set your safety cushion and track the gap.", icon: ShieldCheck },
  { href: "/tools/net-worth", title: "Net worth", body: "What you own minus what you owe, kept on this device.", icon: TrendingUp },
  { href: "/tools/bills", title: "Bill tracker", body: "List your bills, see what's due next and tick them off.", icon: CalendarCheck },
  { href: "/garden", title: "My Bloom Garden", body: "Your garden, Bloom Points and badges grow as you learn and plan.", icon: Flower2 },
  { href: "/challenges", title: "Money challenges", body: "Seven-day, thirty-day and no-spend challenges, or make your own.", icon: Trophy },
  { href: "/today", title: "Today", body: "A daily check-in, tip, challenge and question in a few minutes.", icon: Sun },
  { href: "/reviews/weekly", title: "Weekly review", body: "A short look back at your week and the bills coming up.", icon: ClipboardList },
  { href: "/reviews/monthly", title: "Monthly report", body: "A kind report card on your habits, with ideas for next month.", icon: CalendarDays },
  { href: "/tools/trade-planner", title: "Trade planner", body: "Work out your size, risk and reward before you trade.", icon: Calculator },
  {
    href: "/tools/options",
    title: "Options payoff",
    body: "Risk chart, breakeven and max profit or loss for calls, puts and spreads.",
    icon: Layers,
  },
  { href: "/news", title: "Market news", body: "Top stories and the economic calendar, with source and time.", icon: Newspaper },
  { href: "/markets", title: "Markets", body: "Charts and company facts for US stocks.", icon: LineChart },
  { href: "/scanner", title: "Stock scanner", body: "Filter US stocks by price, volume and size.", icon: ScanSearch },
  { href: "/budget", title: "Budget & savings", body: "Pay yourself first and see where your money goes.", icon: Wallet },
  { href: "/ask-pansy", title: "Ask Pansy", body: "Ask about any term, chart or lesson in your own words.", icon: MessageCircleHeart },
  { href: "/leaderboard", title: "Leaderboards", body: "See who's learning and practising alongside you.", icon: Trophy },
  {
    href: "/brokers",
    title: "Broker directory",
    body: "What brokers offer where you live, with affiliate links labelled.",
    icon: Landmark,
  },
];

export default function ToolsPage() {
  return (
    <>
      <SEO
        title="Tools and calculators - She Blooms Wealth"
        description="Money calculators, a bill tracker, trade planning and practice with simulated money. Free."
      />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <h1 className="text-3xl font-semibold leading-tight text-foreground">Tools and calculators</h1>
          <p className="mt-1 text-base text-muted-foreground">Practise, plan and manage your money in one place.</p>

          <Link
            href="/practice"
            className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-primary p-5 text-primary-foreground"
          >
            <span className="flex items-center gap-3">
              <Sprout className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-lg font-semibold">Practice trader</span>
                <span className="block text-sm opacity-80">
                  Plan trades on real charts with simulated money, a required stop and live risk/reward.
                </span>
              </span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>

          <Link
            href="/tools/calculators"
            className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[var(--tile-butter)] p-5 text-foreground"
          >
            <span className="flex items-center gap-3">
              <BloomIcon name="calculators" size={48} />
              <span>
                <span className="block text-lg font-semibold">Money calculators</span>
                <span className="block text-sm text-foreground/75">
                  15 calculators for budgets, savings, debt, loans, growth and more, in your currency.
                </span>
              </span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {TOOLS.map(({ href, title, body, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex gap-3 rounded-2xl border border-border bg-card p-4 transition-transform active:scale-[0.98]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold text-foreground">{title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{body}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Layout>
    </>
  );
}

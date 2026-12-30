import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, BookOpen, Briefcase, CalendarCheck, CreditCard, Flower2, LineChart, Sprout, Star, Target, Trophy, Wallet, PiggyBank } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansyPose } from "@/components/brand/PansyPose";
import type { PansyPoseName } from "@/config/pansyPoses";
import { cheerPansy } from "@/lib/mascot/engine";
import { levelFor, type BadgeIcon, type FlowerKind } from "@/lib/engagement/engine";
import { cn } from "@/lib/utils";

export const card = "rounded-3xl bg-card p-5 shadow-[0_1px_2px_rgba(74,20,60,0.06)]";

export const POINTS_NOTE = "Bloom Points celebrate learning and steady habits. They have no cash value and can't be exchanged for money.";

export function EngagementPage({
  title,
  intro,
  seo,
  tint,
  pose,
  back = { href: "/garden", label: "My Bloom Garden" },
  children,
}: {
  title: string;
  intro: string;
  seo: string;
  tint: string;
  pose: PansyPoseName;
  back?: { href: string; label: string } | null;
  children: ReactNode;
}) {
  return (
    <>
      <SEO title={`${title} - She Blooms Wealth`} description={seo} />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          {back && (
            <Link href={back.href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {back.label}
            </Link>
          )}
          <header className="mt-3 flex items-end gap-2 overflow-hidden rounded-3xl px-5 pt-5" style={{ background: `var(--tile-${tint})` }}>
            <div className="min-w-0 flex-1 pb-5">
              <h1 className="text-3xl leading-tight text-foreground">{title}</h1>
              <p className="mt-2 text-base text-muted-foreground">{intro}</p>
            </div>
            <PansyPose pose={pose} width={104} decorative className="shrink-0" />
          </header>
          <div className="mt-5 space-y-4">{children}</div>
        </div>
      </Layout>
    </>
  );
}

export function SectionTitle({ children, href, link }: { children: ReactNode; href?: string; link?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-xl text-foreground">{children}</h2>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">
          {link} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function Meter({ value, label, tone = "sage" }: { value: number; label: string; tone?: "sage" | "amber" | "plum" }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const color = tone === "amber" ? "var(--bloom-gold)" : tone === "plum" ? "var(--bloom-plum, hsl(var(--primary)))" : "var(--bloom-sage)";
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-white/80" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={label}>
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

/** Her points and level, as one card. */
export function PointsCard({ points, compact = false }: { points: number; compact?: boolean }) {
  const lv = levelFor(points);
  return (
    <section aria-labelledby="bloom-points" className={cn(card, "bg-[var(--tile-butter)]")}>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80">
          <Star className="h-6 w-6 text-[var(--bloom-gold)]" fill="currentColor" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloom Points</p>
          <h2 id="bloom-points" className="font-serif text-2xl font-semibold leading-tight text-foreground">
            {points.toLocaleString("en-US")} <span className="text-base font-normal text-muted-foreground">points</span>
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Level {lv.level} of 7</p>
          <p className="font-semibold text-foreground">{lv.name}</p>
        </div>
      </div>
      <div className="mt-3">
        <Meter value={lv.pct} label="Progress to the next level" tone="amber" />
        <p className="mt-1.5 text-xs text-muted-foreground">
          {lv.next ? `${lv.toNext.toLocaleString("en-US")} points to ${lv.next.name}.` : "You've reached the top level. Well done."}
        </p>
      </div>
      {!compact && <p className="mt-2 text-xs text-muted-foreground">{POINTS_NOTE}</p>}
    </section>
  );
}

export const BADGE_ICON: Record<BadgeIcon, LucideIcon> = {
  seed: Sprout,
  wallet: Wallet,
  jar: PiggyBank,
  book: BookOpen,
  calendar: CalendarCheck,
  card: CreditCard,
  briefcase: Briefcase,
  chart: LineChart,
  star: Star,
  target: Target,
  flower: Flower2,
  trophy: Trophy,
};

export function BadgeTile({ title, description, icon, earned, progress, on }: { title: string; description: string; icon: BadgeIcon; earned: boolean; progress?: string; on?: string | null }) {
  const Icon = BADGE_ICON[icon] ?? Award;
  return (
    <li className={cn("flex flex-col rounded-3xl p-4", earned ? "bg-[var(--tile-lavender)]" : "border border-dashed border-border bg-card")}>
      <span
        className={cn("flex h-12 w-12 items-center justify-center rounded-full", earned ? "bg-[var(--bloom-gold)] text-white" : "bg-secondary text-muted-foreground")}
        aria-hidden="true"
      >
        <Icon className="h-6 w-6" strokeWidth={2} />
      </span>
      <p className="mt-2 font-semibold leading-tight text-foreground">{title}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      <p className={cn("mt-auto pt-2 text-xs font-semibold", earned ? "text-[var(--bloom-sage)]" : "text-muted-foreground")}>
        {earned ? (on ? `Earned ${shortDate(on)}` : "Earned") : (progress ?? "Not yet")}
      </p>
    </li>
  );
}

export function shortDate(day: string): string {
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ---- Garden flowers ----

const FLOWER_COLORS: Record<FlowerKind, { petal: string; center: string }> = {
  savings: { petal: "#F2A7B8", center: "#F5C84C" },
  learning: { petal: "#9C72D6", center: "#F5C84C" },
  budget: { petal: "#F5C84C", center: "#B5651D" },
  debt: { petal: "#7FB7E6", center: "#F5C84C" },
  literacy: { petal: "#F49B7A", center: "#FFF0C9" },
  review: { petal: "#FFFFFF", center: "#F5C84C" },
};

export const FLOWER_KINDS = Object.keys(FLOWER_COLORS) as FlowerKind[];

/** One small flower for the garden bed. Each kind of milestone has its own colour. */
export function MiniFlower({ kind, size = 34, delay = 0 }: { kind: FlowerKind; size?: number; delay?: number }) {
  const c = FLOWER_COLORS[kind];
  return (
    <svg viewBox="0 0 40 52" width={size} height={(size * 52) / 40} aria-hidden="true">
      <g className="bloom-pop" style={{ animationDelay: `${delay}ms` }}>
        <g className="bloom-sway" style={{ animationDelay: `${delay * 3}ms` }}>
          <path d="M20 50 C19 40 21 32 20 22" stroke="#4E8A47" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M20 40 C14 37 10 38 8 34 C13 32 17 34 20 40Z" fill="#6BAA5F" />
          <g transform="translate(20 16)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-7" rx="5.2" ry="7.5" fill={c.petal} stroke="rgba(74,20,60,0.18)" strokeWidth="0.6" transform={`rotate(${a})`} />
            ))}
            <circle r="4.2" fill={c.center} />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function FlowerSwatch({ kind }: { kind: FlowerKind }) {
  return <span className="inline-block h-3 w-3 rounded-full border border-black/10" style={{ background: FLOWER_COLORS[kind].petal }} aria-hidden="true" />;
}

/** A short burst of sparkles over whatever it sits in, for a moment worth celebrating. */
export function Sparkles() {
  const spots = [
    [12, 18, 0],
    [82, 10, 200],
    [64, 40, 400],
    [26, 62, 600],
    [90, 70, 300],
  ];
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {spots.map(([x, y, d]) => (
        <path
          key={`${x}-${y}`}
          className="bloom-sparkle"
          style={{ animationDelay: `${d}ms` }}
          d={`M${x} ${y - 4} L${x + 1} ${y - 1} L${x + 4} ${y} L${x + 1} ${y + 1} L${x} ${y + 4} L${x - 1} ${y + 1} L${x - 4} ${y} L${x - 1} ${y - 1}Z`}
          fill="#F5C84C"
        />
      ))}
    </svg>
  );
}

/** Pansy's word after something is finished, with a little celebration. */
export function Celebration({ children, pose = "celebrating" }: { children: ReactNode; pose?: PansyPoseName }) {
  useEffect(() => cheerPansy(), []);
  return (
    <div role="status" className="relative flex items-center gap-3 overflow-hidden rounded-3xl bg-[var(--tile-mint)] p-4">
      <Sparkles />
      <PansyPose pose={pose} width={64} decorative className="shrink-0" />
      <p className="text-sm font-medium text-foreground">{children}</p>
    </div>
  );
}

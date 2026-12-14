import Link from "next/link";
import { ArrowRight, CalendarCheck, ClipboardList, Sun, Trophy, Target } from "lucide-react";
import { GardenPlant } from "@/components/journey/GardenPlant";
import {
  EngagementPage,
  FlowerSwatch,
  Meter,
  MiniFlower,
  PointsCard,
  SectionTitle,
  Sparkles,
  card,
  shortDate,
} from "@/components/engagement/EngagementBits";
import { gardenLevel } from "@/lib/dashboard/dashboard";
import { bloomFraction, nextStep } from "@/lib/journey/logic";
import { FLOWER_LABEL, achievementList, flowers, rewardHistory, totalPoints, type FlowerKind } from "@/lib/engagement/engine";
import { useEngagement } from "@/lib/engagement/useEngagement";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/today", label: "Today", note: "Tip, check-in and quiz", icon: Sun, tint: "peach" },
  { href: "/challenges", label: "Challenges", note: "Grow a new flower", icon: Target, tint: "pink" },
  { href: "/achievements", label: "Achievements", note: "Badges and points", icon: Trophy, tint: "lavender" },
  { href: "/reviews/weekly", label: "Weekly review", note: "Five quiet minutes", icon: CalendarCheck, tint: "sky" },
  { href: "/reviews/monthly", label: "Monthly report", note: "Your month, kindly", icon: ClipboardList, tint: "mint" },
];

export default function GardenPage() {
  const { facts, ready } = useEngagement();
  const fraction = bloomFraction(facts.journey);
  const g = gardenLevel(fraction);
  const bed = flowers(facts);
  const points = totalPoints(facts);
  const recent = rewardHistory(facts).slice(0, 5);
  const earned = achievementList(facts).filter((b) => b.earned);
  const next = nextStep(facts.journey);
  const kinds = Array.from(new Set(bed.map((f) => f.kind))) as FlowerKind[];

  return (
    <EngagementPage
      title="My Bloom Garden"
      intro="Your garden grows as you learn and plan. It never wilts for a missed day or a hard month."
      seo="Your Bloom Garden grows as you finish lessons, challenges and money milestones."
      tint="mint"
      pose="garden"
      back={{ href: "/home", label: "Home" }}
    >
      <section aria-labelledby="garden-level" className={cn(card, "relative overflow-hidden bg-[linear-gradient(180deg,#EAF4FB_0%,#F6FAF2_60%,#E1EFDA_100%)]")}>
        {ready && g.level === 8 && <Sparkles />}
        <div className="flex items-end justify-center gap-1">
          <div className="bloom-sway">
            <GardenPlant level={ready ? g.level : 1} size={150} />
          </div>
        </div>
        {bed.length > 0 && (
          <ul className="-mt-2 flex flex-wrap items-end justify-center gap-x-1 gap-y-0" aria-label={`${bed.length} extra flowers`}>
            {bed.map((f, i) => (
              <li key={f.key} title={`${FLOWER_LABEL[f.kind]}: ${f.label}`}>
                <MiniFlower kind={f.kind} delay={Math.min(i, 12) * 80} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 h-2 rounded-full bg-[#9B6A40]/70" aria-hidden="true" />
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your plant</p>
        <h2 id="garden-level" className="font-serif text-2xl font-semibold leading-tight text-foreground">
          Level {g.level} of 8: {g.name}
        </h2>
        {g.level < 8 ? (
          <div className="mt-2">
            <Meter value={g.toNext} label="Progress to the next growth stage" />
            <p className="mt-1.5 text-sm text-muted-foreground">{g.toNext}% of the way to the next stage. Your plant grows with your journey tasks.</p>
          </div>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">Your pansy is in full bloom. Every new milestone adds another flower.</p>
        )}
        {kinds.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {kinds.map((k) => (
              <li key={k} className="flex items-center gap-1.5">
                <FlowerSwatch kind={k} /> {FLOWER_LABEL[k]}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Finish a challenge, five lessons, your first budget or a monthly review to plant your first extra flower.
          </p>
        )}
      </section>

      {next && (
        <Link href={`/journey?task=${next.step.id}`} className={cn(card, "flex items-center gap-3 bg-[var(--tile-peach)]")}>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Next to help it grow</p>
            <p className="font-semibold text-foreground">{next.step.label}</p>
            <p className="text-sm text-muted-foreground">About {next.step.minutes} minutes</p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        </Link>
      )}

      <PointsCard points={points} />

      <nav aria-label="Ways to grow" className="grid grid-cols-2 gap-3">
        {LINKS.map(({ href, label, note, icon: Icon, tint }) => (
          <Link key={href} href={href} className="flex flex-col rounded-3xl p-4" style={{ background: `var(--tile-${tint})` }}>
            <Icon className="h-7 w-7 text-foreground" strokeWidth={1.75} aria-hidden="true" />
            <span className="mt-2 font-semibold text-foreground">{label}</span>
            <span className="text-xs text-muted-foreground">{note}</span>
          </Link>
        ))}
      </nav>

      <section aria-labelledby="recent" className={card}>
        <SectionTitle href="/achievements" link="All">
          <span id="recent">Recently completed</span>
        </SectionTitle>
        {recent.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Your milestones will show here as you go. The first one is only a tap away.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {recent.map((r) => (
              <li key={r.key} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 text-sm text-foreground">
                  {r.label}
                  {r.on && <span className="text-muted-foreground"> · {shortDate(r.on)}</span>}
                </span>
                <span className="shrink-0 text-sm font-semibold text-[var(--bloom-sage)]">+{r.points}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="badges" className={card}>
        <SectionTitle href="/achievements" link="Gallery">
          <span id="badges">Achievements</span>
        </SectionTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          {earned.length ? `${earned.length} earned so far: ${earned.map((b) => b.title).join(", ")}.` : "Your first badge comes with your first step."}
        </p>
      </section>
    </EngagementPage>
  );
}

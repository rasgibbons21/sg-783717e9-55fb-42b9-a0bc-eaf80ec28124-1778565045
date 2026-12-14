import { BadgeTile, EngagementPage, POINTS_NOTE, PointsCard, SectionTitle, card, shortDate } from "@/components/engagement/EngagementBits";
import { POINTS, achievementList, rewardHistory, totalPoints } from "@/lib/engagement/engine";
import { useEngagement } from "@/lib/engagement/useEngagement";

const WAYS: { label: string; points: number }[] = [
  { label: "Finish your money check-in", points: POINTS.onboarding },
  { label: "Finish a journey task or a lesson", points: POINTS.lesson },
  { label: "Pass a lesson quiz", points: POINTS.quiz },
  { label: "Make your first budget", points: POINTS.budget },
  { label: "Set a savings goal", points: POINTS.goal },
  { label: "Finish a challenge", points: POINTS.challenge },
  { label: "Finish a journey stage", points: POINTS.stage },
  { label: "Finish a monthly review", points: POINTS.monthlyReview },
  { label: "Finish a weekly review", points: POINTS.weeklyReview },
  { label: "Daily check-in or today's challenge", points: POINTS.dailyCheckin },
];

export default function AchievementsPage() {
  const { facts, ready } = useEngagement();
  const badges = achievementList(facts);
  const earned = badges.filter((b) => b.earned);
  const history = rewardHistory(facts);

  return (
    <EngagementPage
      title="Achievements"
      intro="Badges for learning, steady habits and good planning. Never for how much money you have."
      seo="Your She Blooms Wealth badges and Bloom Points."
      tint="lavender"
      pose="certificate"
    >
      <PointsCard points={ready ? totalPoints(facts) : 0} />

      <section aria-labelledby="gallery" className="space-y-3">
        <SectionTitle>
          <span id="gallery">
            Badges <span className="text-base font-normal text-muted-foreground">· {earned.length} of {badges.length}</span>
          </span>
        </SectionTitle>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[...earned, ...badges.filter((b) => !b.earned)].map((b) => (
            <BadgeTile key={b.key} {...b} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="history" className={card}>
        <SectionTitle>
          <span id="history">Points history</span>
        </SectionTitle>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Nothing yet. Your first points come with your money check-in.</p>
        ) : (
          <ul className="mt-2 max-h-96 divide-y divide-border overflow-auto">
            {history.map((r) => (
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

      <section aria-labelledby="ways" className={card}>
        <SectionTitle>
          <span id="ways">Ways to earn points</span>
        </SectionTitle>
        <ul className="mt-2 divide-y divide-border">
          {WAYS.map((w) => (
            <li key={w.label} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="text-foreground">{w.label}</span>
              <span className="shrink-0 font-semibold text-foreground">{w.points}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">Each action counts once. {POINTS_NOTE}</p>
      </section>
    </EngagementPage>
  );
}

import { useMemo } from "react";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useJourney } from "@/lib/journey/useJourney";
import { SAVED_KEY, type SavedResult } from "@/lib/calculators/saved";
import type { Bill, Goal, NetWorthSnapshot } from "@/lib/moneyTools";
import { normalizeChallenges, type FinChallenge } from "./challenges";
import type { DailyCheckin, EngagementFacts, Review } from "./engine";
import { useDeviceState } from "./useDeviceState";

export const CHECKINS_KEY = "sbw-checkins";
export const CHALLENGES_KEY = "sbw-challenges";
export const WEEKLY_REVIEWS_KEY = "sbw-reviews-weekly";
export const MONTHLY_REVIEWS_KEY = "sbw-reviews-monthly";

const arr = <T>(raw: unknown): T[] => (Array.isArray(raw) ? (raw as T[]) : []);
const checkinList = (raw: unknown): DailyCheckin[] =>
  arr<DailyCheckin>(raw).filter((c) => c && typeof c.day === "string" && (c.spent === null || (typeof c.spent === "number" && c.spent >= 0)));
const reviewList = (raw: unknown): Review[] => arr<Review>(raw).filter((r) => r && typeof r.key === "string" && typeof r.on === "string");

/** Every saved fact Bloom Points, badges, the garden and reviews are worked out from, plus ways to change the new ones. */
export function useEngagement() {
  const { userId, userName, isLoading: authLoading } = useSubscription();
  const journey = useJourney(userId);
  const learning = useLearningProgress();
  const [goals] = useDeviceState<Goal[]>("sbw-goals", [], arr);
  const [bills] = useDeviceState<Bill[]>("sbw-bills", [], arr);
  const [savedCalcs] = useDeviceState<SavedResult[]>(SAVED_KEY, [], arr);
  const [netWorth] = useDeviceState<NetWorthSnapshot[]>("sbw-nw-history", [], arr);
  const [checkins, setCheckins, r1] = useDeviceState<DailyCheckin[]>(CHECKINS_KEY, [], checkinList);
  const [challenges, setChallenges, r2] = useDeviceState<FinChallenge[]>(CHALLENGES_KEY, [], normalizeChallenges);
  const [weeklyReviews, setWeeklyReviews] = useDeviceState<Review[]>(WEEKLY_REVIEWS_KEY, [], reviewList);
  const [monthlyReviews, setMonthlyReviews] = useDeviceState<Review[]>(MONTHLY_REVIEWS_KEY, [], reviewList);

  const facts: EngagementFacts = useMemo(
    () => ({
      journey: journey.state,
      lessonsDone: learning.completed,
      quizzesDone: learning.quizzes,
      goals,
      bills,
      savedCalcs,
      netWorth,
      checkins,
      challenges,
      weeklyReviews,
      monthlyReviews,
    }),
    [journey.state, learning.completed, learning.quizzes, goals, bills, savedCalcs, netWorth, checkins, challenges, weeklyReviews, monthlyReviews],
  );

  return {
    facts,
    ready: journey.loaded && !learning.loading && !authLoading && r1 && r2,
    signedIn: !!userId,
    firstName: userName ? userName.split(" ")[0] : null,
    updateJourney: journey.update,
    setCheckins,
    setChallenges,
    setWeeklyReviews,
    setMonthlyReviews,
  };
}

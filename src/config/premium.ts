import type { SubscriptionTier } from "./proPlan";

/**
 * Premium is switched off until the owner sets NEXT_PUBLIC_PREMIUM_ENABLED to "true".
 * While it's off, every member can use every feature, exactly as today.
 */
export const PREMIUM_ENABLED = process.env.NEXT_PUBLIC_PREMIUM_ENABLED === "true";

export type PremiumFeature = "optionsTool" | "journalReport" | "extraLessons";

export const FREE_PLAN: string[] = [
  "Market overview and stock pages",
  "Selected scanner results",
  "Basic charts",
  "Beginner lessons and the glossary",
  "Trade planner",
  "Broker directory and guide",
  "Practice trading",
];

export const PREMIUM_PLAN: { feature: PremiumFeature; label: string }[] = [
  { feature: "optionsTool", label: "Options payoff tool" },
  { feature: "journalReport", label: "Weekly journal report and trading rules" },
  { feature: "extraLessons", label: "Active trading and Options lessons" },
];

/** Prices are display text set in the environment, so they can change without a code change. */
export const PREMIUM_PRICES = {
  monthly: process.env.NEXT_PUBLIC_PREMIUM_PRICE_MONTHLY || null,
  yearly: process.env.NEXT_PUBLIC_PREMIUM_PRICE_YEARLY || null,
};

export function canUse(feature: PremiumFeature, tier: SubscriptionTier, enabled: boolean = PREMIUM_ENABLED): boolean {
  if (!enabled) return true;
  if (!PREMIUM_PLAN.some((item) => item.feature === feature)) return true;
  return tier !== "free";
}

// Bloom Product Lab plans. Prices and limits live here so they can be changed in one place.
// Plain module: no Supabase or Stripe imports, so it can be tested and used on both sides.

export type LabPlanId = "free" | "pro" | "founding";

export interface LabPlan {
  id: LabPlanId;
  name: string;
  price: string;
  billing: "free" | "monthly" | "once";
  projects: number;
  ideasPerDay: number;
  /** Live web scans by Pansy a day. Each one costs real money, so these stay small. */
  scansPerDay: number;
  features: string[];
}

export const LAB_PLANS: Record<LabPlanId, LabPlan> = {
  free: {
    id: "free",
    name: "Free",
    price: "$0",
    billing: "free",
    projects: 3,
    ideasPerDay: 5,
    scansPerDay: 1,
    features: [
      "The full SheBlooms Income Academy",
      "Up to 3 Lab projects",
      "5 Ask Pansy idea sessions a day",
      "1 Pansy web scan a day",
      "Problem scoring, listing draft and printable plan",
      "Business calculators",
    ],
  },
  pro: {
    id: "pro",
    name: "Bloom Product Lab Pro",
    price: "$9.99 a month",
    billing: "monthly",
    projects: 50,
    ideasPerDay: 40,
    scansPerDay: 10,
    features: [
      "Everything in Free",
      "Up to 50 Lab projects",
      "40 Ask Pansy idea sessions a day",
      "10 Pansy web scans a day",
      "New Pro tools as they are added",
      "Cancel any time",
    ],
  },
  founding: {
    id: "founding",
    name: "Founding Member Lifetime",
    price: "$49 once",
    billing: "once",
    projects: 50,
    ideasPerDay: 25,
    scansPerDay: 5,
    features: [
      "Everything in Free",
      "Up to 50 Lab projects",
      "25 Ask Pansy idea sessions a day, for as long as the Lab runs",
      "5 Pansy web scans a day",
      "Founding member badge",
      "One payment, no subscription",
    ],
  },
};

export const PAID_PLANS: LabPlanId[] = ["pro", "founding"];

export function isPaidPlan(v: unknown): v is "pro" | "founding" {
  return v === "pro" || v === "founding";
}

export interface MembershipRow {
  plan: string | null;
  status: string | null;
  current_period_end: string | null;
}

/** Which plan a member has right now, from their lab_membership row (or none). */
export function planFromRow(row: MembershipRow | null | undefined, now: Date = new Date()): LabPlanId {
  if (!row || row.status !== "active" || !isPaidPlan(row.plan)) return "free";
  if (row.plan === "founding") return "founding";
  if (!row.current_period_end) return "pro";
  const end = new Date(row.current_period_end);
  if (Number.isNaN(end.getTime())) return "pro";
  // A day's grace so a renewal that lands a little late doesn't cut access.
  return end.getTime() + 24 * 3600 * 1000 > now.getTime() ? "pro" : "free";
}

export type CheckoutMode = "off" | "test" | "live" | "blocked";

/**
 * Whether Lab checkout may run. Live keys are refused unless LAB_PAYMENTS_LIVE is "true",
 * so real charges can't start without a deliberate switch.
 */
export function checkoutMode(env: Record<string, string | undefined>): CheckoutMode {
  const key = env.LAB_STRIPE_SECRET_KEY ?? "";
  if (!key || !env.LAB_STRIPE_PRO_PRICE_ID || !env.LAB_STRIPE_FOUNDING_PRICE_ID) return "off";
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) return "test";
  if (key.startsWith("sk_live_") || key.startsWith("rk_live_")) return env.LAB_PAYMENTS_LIVE === "true" ? "live" : "blocked";
  return "off";
}

export function priceIdFor(plan: "pro" | "founding", env: Record<string, string | undefined>): string | undefined {
  return plan === "pro" ? env.LAB_STRIPE_PRO_PRICE_ID : env.LAB_STRIPE_FOUNDING_PRICE_ID;
}

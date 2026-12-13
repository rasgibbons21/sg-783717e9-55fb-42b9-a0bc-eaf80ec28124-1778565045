/** Ras's SheBloomsWealth icon set, served from public/icons (see icons.json there). */
export const BLOOM_ICONS = [
  "budget",
  "savings",
  "debt-payoff",
  "investing",
  "goals",
  "learn",
  "side-hustles",
  "bill-tracker",
  "emergency-fund",
  "net-worth",
  "savings-challenges",
  "calculators",
  "plant-the-seed",
  "grow-your-roots",
  "build-your-safety-net",
  "break-free-from-debt",
  "increase-your-income",
  "learn-to-invest-and-trade",
  "in-full-bloom",
  "home",
  "my-journey",
  "pansy",
  "academy",
  "profile",
] as const;

export type BloomIconName = (typeof BLOOM_ICONS)[number];

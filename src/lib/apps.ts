/**
 * She Blooms Wealth is splitting into small apps that share one sign-in and one codebase.
 * Each app answers on its own subdomain (income., money. and invest.shebloomswealth.app).
 * On a preview build, visiting any page with ?app=income, ?app=money or ?app=invest turns that app on for
 * the browser, and ?app=main turns it off.
 */

export type BloomAppId = "income" | "money" | "invest";
export const BLOOM_APP_IDS: BloomAppId[] = ["income", "money", "invest"];
export type AppId = "main" | BloomAppId;

export const APP_COOKIE = "sbw_app";
export const MAIN_ORIGIN = "https://shebloomswealth.app";

/** Bloom Invest's lessons: the twelve lessons of the long-term investing path, in order. */
export const INVEST_LESSON_SLUGS = [
  "what-is-investing",
  "saving-vs-investing",
  "how-the-stock-market-works",
  "understanding-bonds",
  "stocks-and-etfs",
  "compound-growth",
  "diversification",
  "market-risk",
  "investment-fees",
  "long-term-investing",
  "retirement-basics",
  "simulated-portfolios",
];

const SHARED_PATHS = [
  /^\/onboarding$/,
  /^\/auth(\/|$)/,
  /^\/forgot-password$/,
  /^\/reset-password$/,
  /^\/ask-pansy$/,
  /^\/profile$/,
  /^\/(privacy|terms|disclaimer|refund-policy|contact|delete-account|offline)$/,
];

export interface BloomApp {
  id: BloomAppId;
  name: string;
  /** The app's front page, shown at the root of its subdomain. */
  home: string;
  /** Where sign-up and sign-in send her back to. */
  afterSignIn: string;
  nav: { href: string; label: string }[];
  paths: RegExp[];
  footnote: string;
}

export const BLOOM_APPS: Record<BloomAppId, BloomApp> = {
  income: {
    id: "income",
    name: "Bloom Income",
    home: "/income",
    afterSignIn: "/income-academy",
    nav: [
      { href: "/income-academy/finder", label: "Find my side hustle" },
      { href: "/income-academy", label: "Pathways" },
      { href: "/ask-pansy", label: "Ask Pansy" },
    ],
    paths: [
      /^\/income(\/|$)/,
      /^\/income-academy(\/|$)/,
      /^\/lab(\/|$)/,
      /^\/tools\/(content-calendar|calculators\/(pod-profit|freelance-rate|startup-cost))$/,
    ],
    footnote: "Bloom Income is for education. What you earn depends on your own work, and no amount of income is promised.",
  },
  money: {
    id: "money",
    name: "Bloom Money",
    home: "/money",
    afterSignIn: "/budget",
    nav: [
      { href: "/budget", label: "Budget" },
      { href: "/tools/bills", label: "Bills" },
      { href: "/tools/debt-payoff", label: "Debt" },
      { href: "/tools/emergency-fund", label: "Safety net" },
      { href: "/tools/goals", label: "Goals" },
      { href: "/ask-pansy", label: "Ask Pansy" },
    ],
    paths: [
      /^\/money(\/|$)/,
      /^\/budget(\/|$)/,
      /^\/tools\/(bills|debt-payoff|emergency-fund|goals|savings-goal)$/,
      /^\/tools\/calculators(\/|$)/,
    ],
    footnote: "Bloom Money is for education and planning. It isn't financial advice.",
  },
  invest: {
    id: "invest",
    name: "Bloom Invest",
    home: "/invest",
    afterSignIn: "/invest/lessons",
    nav: [
      { href: "/invest/lessons", label: "Lessons" },
      { href: "/practice", label: "Practice" },
      { href: "/tools/calculators/compound-growth", label: "Growth calculator" },
      { href: "/brokers", label: "Brokers" },
      { href: "/ask-pansy", label: "Ask Pansy" },
    ],
    paths: [
      /^\/invest(\/|$)/,
      new RegExp(`^/lessons/(${INVEST_LESSON_SLUGS.join("|")})$`),
      /^\/practice$/,
      /^\/certificates$/,
      /^\/app\/certificate$/,
      /^\/brokers(\/|$)/,
      /^\/glossary$/,
      /^\/tools\/savings-goal$/,
      /^\/tools\/calculators\/(investment-growth|compound-growth|retirement)$/,
    ],
    footnote:
      "Bloom Invest is for education only and isn't financial advice. Investing carries risk, and you can lose money. Practice uses pretend money, and practice results don't predict real results.",
  },
};

export function bloomAppForHost(host: string): BloomAppId | null {
  const h = host.toLowerCase();
  return BLOOM_APP_IDS.find((id) => h.startsWith(`${id}.`)) ?? null;
}

export function isBloomAppId(value: string | null | undefined): value is BloomAppId {
  return BLOOM_APP_IDS.includes(value as BloomAppId);
}

/** Which app a request is for: its subdomain always, or a preview browser that opted in. */
export function appForRequest(host: string, cookie?: string | null): AppId {
  const fromHost = bloomAppForHost(host);
  if (fromHost) return fromHost;
  return isBloomAppId(cookie) ? cookie : "main";
}

export function appAllows(app: BloomAppId, path: string): boolean {
  return [...BLOOM_APPS[app].paths, ...SHARED_PATHS].some((re) => re.test(path));
}

/** The apps' own front pages use their frame everywhere; every other page keeps the main look on shebloomswealth.app. */
export function appForPath(path: string): BloomAppId | null {
  if (path === "/income") return "income";
  if (path === "/money") return "money";
  if (path === "/invest" || path === "/invest/lessons") return "invest";
  return null;
}

export function signUpHref(app: BloomAppId) {
  return `/onboarding?returnTo=${BLOOM_APPS[app].afterSignIn}`;
}
export function signInHref(app: BloomAppId) {
  return `/onboarding?mode=login&returnTo=${BLOOM_APPS[app].afterSignIn}`;
}

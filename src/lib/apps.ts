/**
 * She Blooms Wealth is splitting into small apps that share one sign-in and one codebase.
 * Each app answers on its own subdomain (income.shebloomswealth.app, money.shebloomswealth.app).
 * On a preview build, visiting any page with ?app=income or ?app=money turns that app on for
 * the browser, and ?app=main turns it off.
 */

export type BloomAppId = "income" | "money";
export type AppId = "main" | BloomAppId;

export const APP_COOKIE = "sbw_app";
export const MAIN_ORIGIN = "https://shebloomswealth.app";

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
    footnote: "Bloom Money is for education and planning. It isn't financial advice, and your numbers stay on your device unless you sign in.",
  },
};

export function bloomAppForHost(host: string): BloomAppId | null {
  const h = host.toLowerCase();
  if (h.startsWith("income.")) return "income";
  if (h.startsWith("money.")) return "money";
  return null;
}

/** Which app a request is for: its subdomain always, or a preview browser that opted in. */
export function appForRequest(host: string, cookie?: string | null): AppId {
  const fromHost = bloomAppForHost(host);
  if (fromHost) return fromHost;
  return cookie === "income" || cookie === "money" ? cookie : "main";
}

export function appAllows(app: BloomAppId, path: string): boolean {
  return [...BLOOM_APPS[app].paths, ...SHARED_PATHS].some((re) => re.test(path));
}

/** The app that owns a page, so the right header shows even on the main domain. */
export function appForPath(path: string): BloomAppId | null {
  if (/^\/income(\/|$)|^\/income-academy(\/|$)/.test(path)) return "income";
  if (/^\/money(\/|$)/.test(path)) return "money";
  return null;
}

export function signUpHref(app: BloomAppId) {
  return `/onboarding?returnTo=${BLOOM_APPS[app].afterSignIn}`;
}
export function signInHref(app: BloomAppId) {
  return `/onboarding?mode=login&returnTo=${BLOOM_APPS[app].afterSignIn}`;
}

/**
 * She Blooms Wealth is splitting into small apps that share one sign-in and one codebase.
 * Bloom Income is the first. It answers at income.shebloomswealth.app; on a preview build,
 * visiting any page with ?app=income turns it on for that browser (and ?app=main turns it off).
 */

export type AppId = "main" | "income";

export const APP_COOKIE = "sbw_app";
export const MAIN_ORIGIN = "https://shebloomswealth.app";
export const INCOME_HOME = "/income";

/** Pages Bloom Income shows. Anything else belongs to the main academy. */
const INCOME_PATHS = [
  /^\/income(\/|$)/,
  /^\/income-academy(\/|$)/,
  /^\/lab(\/|$)/,
  /^\/tools\/(content-calendar|calculators\/(pod-profit|freelance-rate|startup-cost))$/,
  /^\/onboarding$/,
  /^\/auth(\/|$)/,
  /^\/forgot-password$/,
  /^\/reset-password$/,
  /^\/ask-pansy$/,
  /^\/profile$/,
  /^\/(privacy|terms|disclaimer|refund-policy|contact|delete-account|offline)$/,
];

export function isIncomeHost(host: string): boolean {
  return host.toLowerCase().startsWith("income.");
}

/** Which app a request is for: the income subdomain always, or a preview browser that opted in. */
export function appForRequest(host: string, cookie?: string | null): AppId {
  if (isIncomeHost(host)) return "income";
  return cookie === "income" ? "income" : "main";
}

export function incomeAllows(path: string): boolean {
  return INCOME_PATHS.some((re) => re.test(path));
}

/** Where a sign-in started inside Bloom Income should land afterwards. */
export const INCOME_SIGN_UP = "/onboarding?returnTo=/income-academy";
export const INCOME_SIGN_IN = "/onboarding?mode=login&returnTo=/income-academy";

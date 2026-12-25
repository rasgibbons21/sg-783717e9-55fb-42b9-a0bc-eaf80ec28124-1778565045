// Which pages need a free account before they open. Keyed by Next's route pattern (router.pathname).
// A page not listed here opens for everyone. Pure, so the list is tested (signInGate.test.ts).
//
// Not here on purpose: the front page, legal and help pages, password pages, the broker guides,
// Bloom Income (its own app with its own front page), and pages that already send visitors to
// sign up themselves (/home, /profile, lessons, /budget/setup, /journey/start).

const NEEDS_ACCOUNT = [
  /^\/journey$/,
  /^\/budget$/,
  /^\/ask-pansy$/,
  /^\/practice$/,
  /^\/journal$/,
  /^\/leaderboard$/,
  /^\/lessons$/,
  /^\/markets(\/|$)/,
  /^\/news$/,
  /^\/scanner$/,
  /^\/glossary$/,
  /^\/work-from-home(\/|$)/,
  /^\/tools(\/|$)/,
];

/** Bloom Income's own tools stay as open as the rest of that app. */
const OPEN = [/^\/tools\/(content-calendar|business-expenses|launch-planner)$/];

export function needsAccount(pathname: string): boolean {
  return NEEDS_ACCOUNT.some((r) => r.test(pathname)) && !OPEN.some((r) => r.test(pathname));
}

/** Sign-up or sign-in, coming back to the page the visitor wanted. */
export function signInHref(path: string, mode: "signup" | "login"): string {
  const back = `returnTo=${encodeURIComponent(path)}`;
  return mode === "login" ? `/onboarding?mode=login&${back}` : `/onboarding?${back}`;
}

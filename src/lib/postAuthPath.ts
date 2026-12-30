export const FIRST_LESSON_PATH = "/lessons/reading-a-stock-chart";
/** New members meet Pansy and answer her questions first. */
export const JOURNEY_START_PATH = "/journey/start";

/** Only plain paths to our own app pages may be used as a return address, so links can't send people off She Blooms Wealth. */
const SAFE_RETURN =
  /^\/(lessons(\/[a-z0-9-]+)?|invest(\/lessons)?|budget(\/setup)?|journey(\/start)?|income-academy(\/[a-z0-9-]+){0,2}|ask-pansy|practice|journal|leaderboard|news|scanner|glossary|markets(\/[A-Za-z0-9-]+)?|work-from-home(\/[a-z0-9-]+)?|tools(\/[a-z0-9-]+){0,2})$/;

export function postAuthPath(
  profile: { onboarding_complete?: boolean | null } | null,
  returnTo?: string | null,
): string {
  if (returnTo && SAFE_RETURN.test(returnTo)) return returnTo;
  return profile?.onboarding_complete ? "/home" : JOURNEY_START_PATH;
}

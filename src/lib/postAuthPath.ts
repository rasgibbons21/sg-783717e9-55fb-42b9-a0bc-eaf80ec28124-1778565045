export const FIRST_LESSON_PATH = "/lessons/reading-a-stock-chart";
/** New members meet Pansy and answer her questions first. */
export const JOURNEY_START_PATH = "/journey/start";

/** Only a plain lesson, budget or journey path may be used as a return address, so links can't send people off She Blooms Wealth. */
const SAFE_RETURN = /^\/(lessons(\/[a-z0-9-]+)?|budget(\/setup)?|journey(\/start)?)$/;

export function postAuthPath(
  profile: { onboarding_complete?: boolean | null } | null,
  returnTo?: string | null,
): string {
  if (returnTo && SAFE_RETURN.test(returnTo)) return returnTo;
  return profile?.onboarding_complete ? "/home" : JOURNEY_START_PATH;
}

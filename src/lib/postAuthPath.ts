export const FIRST_LESSON_PATH = "/lessons/reading-a-stock-chart";

/** Keep the member on the learning path they chose, while rejecting external or unapproved routes. */
const SAFE_RETURN = /^\/(lessons(\/[a-z0-9-]+)?|budget(\/setup)?|side-hustles|options)$/;

export function postAuthPath(
  profile: { onboarding_complete?: boolean | null } | null,
  returnTo?: string | null,
): string {
  if (returnTo && SAFE_RETURN.test(returnTo)) return returnTo;
  return profile?.onboarding_complete ? "/home" : FIRST_LESSON_PATH;
}

/** The goal card she tapped on the homepage, carried through sign-up into the first question. */
export const GOAL_PICK_KEY = "sbw-goal-pick";
export const GOAL_PICKS = ["manage", "debt", "save", "invest"] as const;
export type GoalPick = (typeof GOAL_PICKS)[number];

export function rememberGoalPick(goal: unknown): void {
  if (typeof goal !== "string" || !(GOAL_PICKS as readonly string[]).includes(goal)) return;
  try {
    window.localStorage.setItem(GOAL_PICK_KEY, goal);
  } catch {
    /* private mode */
  }
}

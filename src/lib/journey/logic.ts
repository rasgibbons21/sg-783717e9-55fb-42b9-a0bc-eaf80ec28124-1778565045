import {
  EXTRA_BADGES,
  QUESTIONS,
  STAGES,
  STAGE_IDS,
  STEP_IDS,
  TOTAL_STEPS,
  WEEKLY_CHALLENGES,
  getStage,
  type Answers,
  type JourneyBadge,
  type JourneyStage,
  type JourneyStep,
  type StageId,
} from "./stages";

export interface JourneyState {
  answers: Answers | null;
  startStage: StageId | null;
  doneSteps: string[];
  skippedStages: StageId[];
  /** Week keys such as "2026-W50" whose challenge was marked done. */
  challengesDone: string[];
}

export const EMPTY_JOURNEY: JourneyState = {
  answers: null,
  startStage: null,
  doneSteps: [],
  skippedStages: [],
  challengesDone: [],
};

const isStageId = (v: unknown): v is StageId => typeof v === "string" && (STAGE_IDS as string[]).includes(v);

/** Turns a saved row or device copy into a clean state, dropping anything unknown. */
export function normalizeJourney(raw: unknown): JourneyState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_JOURNEY };
  const r = raw as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

  let answers: Answers | null = null;
  const a = r.answers;
  if (a && typeof a === "object") {
    const picked: Partial<Answers> = {};
    for (const q of QUESTIONS) {
      const value = (a as Record<string, unknown>)[q.key];
      if (typeof value === "string" && q.options.some((o) => o.value === value)) picked[q.key] = value;
    }
    if (QUESTIONS.every((q) => picked[q.key])) answers = picked as Answers;
  }

  const startRaw = r.startStage ?? r.start_stage;
  return {
    answers,
    startStage: isStageId(startRaw) ? startRaw : null,
    doneSteps: Array.from(new Set(list(r.doneSteps ?? r.done_steps).filter((s) => STEP_IDS.includes(s)))),
    skippedStages: Array.from(new Set(list(r.skippedStages ?? r.skipped_stages).filter(isStageId))).filter(
      (id) => getStage(id).skippable,
    ),
    challengesDone: Array.from(new Set(list(r.challengesDone ?? r.challenges_done).filter((k) => /^\d{4}-W\d{2}$/.test(k)))).slice(-60),
  };
}

/** Picks the stage Pansy suggests starting with. */
export function recommendStart(answers: Answers): StageId {
  if (answers.struggle === "month" || answers.struggle === "start" || answers.goal === "control") return "know";
  if (answers.debt === "stressful" || answers.goal === "debtfree") return answers.savings === "none" ? "safety" : "debt";
  if (answers.savings !== "months" || answers.goal === "emergency") return "safety";
  if (answers.goal === "earn" || answers.goal === "invest" || answers.income === "yes") return "grow";
  return "know";
}

/** One short reason for the suggestion, in Pansy's voice. */
export function recommendReason(answers: Answers, stage: StageId): string {
  switch (stage) {
    case "know":
      return "Knowing where your money goes makes every other step easier.";
    case "safety":
      return answers.debt === "stressful"
        ? "A small cushion first means a surprise bill won't push you deeper into debt."
        : "A little emergency fund gives you breathing room for whatever comes next.";
    case "debt":
      return "You already have some savings, so we can put real focus on paying debt down.";
    case "grow":
      return "Your base looks steady, so we can focus on earning more and growing your money.";
  }
}

export function isStageSkipped(state: JourneyState, stage: JourneyStage): boolean {
  return stage.skippable && state.skippedStages.includes(stage.id);
}

export function stageProgress(state: JourneyState, stage: JourneyStage): { done: number; total: number; complete: boolean } {
  const total = stage.steps.length;
  if (isStageSkipped(state, stage)) return { done: total, total, complete: true };
  const done = stage.steps.filter((s) => state.doneSteps.includes(s.id)).length;
  return { done, total, complete: done === total };
}

export function completedStages(state: JourneyState): number {
  return STAGES.filter((s) => stageProgress(state, s).complete).length;
}

/** 0 to 1: how open the flower is. Skipped stages count as finished. */
export function bloomFraction(state: JourneyState): number {
  const done = STAGES.reduce((sum, s) => sum + stageProgress(state, s).done, 0);
  return done / TOTAL_STEPS;
}

/** The stage to work on now: the suggested start if unfinished, otherwise the first unfinished one. */
export function currentStage(state: JourneyState): JourneyStage | null {
  if (state.startStage) {
    const start = getStage(state.startStage);
    if (!stageProgress(state, start).complete) return start;
  }
  return STAGES.find((s) => !stageProgress(state, s).complete) ?? null;
}

export function nextStep(state: JourneyState): { stage: JourneyStage; step: JourneyStep } | null {
  const stage = currentStage(state);
  if (!stage) return null;
  const step = stage.steps.find((s) => !state.doneSteps.includes(s.id));
  return step ? { stage, step } : null;
}

export function toggleStep(state: JourneyState, stepId: string): JourneyState {
  if (!STEP_IDS.includes(stepId)) return state;
  const done = state.doneSteps.includes(stepId)
    ? state.doneSteps.filter((s) => s !== stepId)
    : [...state.doneSteps, stepId];
  return { ...state, doneSteps: done };
}

export function setStageSkipped(state: JourneyState, stageId: StageId, skipped: boolean): JourneyState {
  if (!getStage(stageId).skippable) return state;
  const rest = state.skippedStages.filter((s) => s !== stageId);
  return { ...state, skippedStages: skipped ? [...rest, stageId] : rest };
}

export function applyAnswers(state: JourneyState, answers: Answers): JourneyState {
  const startStage = recommendStart(answers);
  const withAnswers = { ...state, answers, startStage };
  // Someone who is debt-free can skip the debt stage; they can bring it back any time.
  return answers.debt === "none" ? setStageSkipped(withAnswers, "debt", true) : withAnswers;
}

// ---- Weekly challenge ----

/** ISO week key, e.g. "2026-W50". */
export function weekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function weeklyChallenge(date: Date): { key: string; text: string } {
  const key = weekKey(date);
  const week = Number(key.slice(6));
  const year = Number(key.slice(0, 4));
  return { key, text: WEEKLY_CHALLENGES[(year * 53 + week) % WEEKLY_CHALLENGES.length] };
}

export function toggleChallenge(state: JourneyState, key: string): JourneyState {
  const done = state.challengesDone.includes(key)
    ? state.challengesDone.filter((k) => k !== key)
    : [...state.challengesDone, key];
  return { ...state, challengesDone: done };
}

// ---- Badges ----

export function badges(state: JourneyState): (JourneyBadge & { earned: boolean })[] {
  const extra = Object.fromEntries(EXTRA_BADGES.map((b) => [b.key, b]));
  const allDone = completedStages(state) === STAGES.length;
  return [
    { ...extra["brave-start"], earned: state.answers !== null },
    { ...extra["first-step"], earned: state.doneSteps.length > 0 },
    ...STAGES.map((s) => ({ ...s.badge, earned: stageProgress(state, s).complete })),
    { ...extra["challenge"], earned: state.challengesDone.length > 0 },
    { ...extra["full-bloom"], earned: allDone },
  ];
}

// ---- What Pansy says ----

export function hasStarted(state: JourneyState): boolean {
  return state.answers !== null || state.doneSteps.length > 0;
}

export function pansyMessage(state: JourneyState, firstName?: string | null): string {
  const name = firstName?.trim() ? firstName.trim() : "";
  const hi = (word: string) => (name ? `${word}, ${name}!` : `${word}!`);

  if (!hasStarted(state)) {
    return `${name ? `Hi ${name}, I'm Pansy!` : "Hi, I'm Pansy!"} Wherever you are financially, you're welcome here. Together, we'll take small steps towards a more confident financial future.`;
  }
  const next = nextStep(state);
  if (!next) return `${hi("Look at you")} You've finished every stage, and your flower is in full bloom. 🌺`;

  const { done, total } = stageProgress(state, next.stage);
  if (state.doneSteps.length === 0) {
    return `${hi("Welcome")} Let's begin with ${next.stage.title.toLowerCase()}. Your first small step is to ${next.step.today}.`;
  }
  if (done === 0) {
    return `${hi("Welcome back")} You're ready for ${next.stage.title.toLowerCase()}. Let's ${next.step.today} today.`;
  }
  return `${hi("Welcome back")} You've completed ${done} of ${total} steps in this stage. Let's ${next.step.today} today. You're doing beautifully!`;
}

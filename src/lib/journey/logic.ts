import {
  EMPTY_ANSWERS,
  EXTRA_BADGES,
  LEGACY_STAGE,
  QUESTIONS,
  STAGES,
  STAGE_IDS,
  STEP_IDS,
  WEEKLY_CHALLENGES,
  findStep,
  getStage,
  type Answers,
  type HelpTopic,
  type InvestPath,
  type JourneyBadge,
  type JourneyStage,
  type JourneyStep,
  type StageId,
} from "./stages";

/** One source of truth for the journey: the journey page, home card, assessment and badges all read this. */
export interface JourneyState {
  answers: Answers | null;
  startStage: StageId | null;
  doneSteps: string[];
  /** Tasks she marked as not applicable to her. */
  skippedSteps: string[];
  skippedStages: StageId[];
  /** Week keys such as "2026-W50" whose challenge was marked done. */
  challengesDone: string[];
  investPath: InvestPath | null;
  /** The last task she opened, so Continue My Journey can return her to it. */
  lastStep: string | null;
}

export const EMPTY_JOURNEY: JourneyState = {
  answers: null,
  startStage: null,
  doneSteps: [],
  skippedSteps: [],
  skippedStages: [],
  challengesDone: [],
  investPath: null,
  lastStep: null,
};

export type StageStatus = "recommended" | "in-progress" | "completed" | "skipped" | "not-started";

const isStageId = (v: unknown): v is StageId => typeof v === "string" && (STAGE_IDS as string[]).includes(v);
const isPath = (v: unknown): v is InvestPath => v === "investing" || v === "trading";
const str = (v: unknown, max = 200): string | null => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const optionValue = (key: string, v: unknown): string | null => {
  const q = QUESTIONS.find((x) => x.key === key);
  return typeof v === "string" && q?.options.some((o) => o.value === v) ? v : null;
};

/** Answers from the first six-question assessment, turned into the new shape so nobody has to answer again. */
function fromLegacyAnswers(a: Record<string, unknown>): Answers | null {
  if (typeof a.struggle !== "string") return null;
  const help: HelpTopic[] = [];
  const struggle: Record<string, HelpTopic> = { month: "money", saving: "saving", debt: "debt", earning: "income", start: "unsure" };
  if (struggle[a.struggle]) help.push(struggle[a.struggle]);
  if (a.debt === "stressful" && !help.includes("debt")) help.push("debt");
  if (a.goal === "invest" && !help.includes("invest")) help.push("invest");
  const goals: Record<string, string> = {
    control: "control",
    emergency: "emergency",
    debtfree: "debtfree",
    earn: "earn",
    invest: "invest",
  };
  const experience: Record<string, string> = { little: "basics", regular: "investing" };
  return {
    ...EMPTY_ANSWERS,
    help,
    situation: a.debt === "stressful" ? "debt" : a.savings === "months" ? "savings" : null,
    experience: typeof a.invested === "string" ? (experience[a.invested] ?? null) : null,
    goal: typeof a.goal === "string" ? (goals[a.goal] ?? null) : null,
  };
}

export function normalizeAnswers(raw: unknown): Answers | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  if (!Array.isArray(a.help)) return fromLegacyAnswers(a);
  const helpOptions = QUESTIONS[0].options.map((o) => o.value);
  const currency = typeof a.currency === "string" && /^[A-Z]{3}$/.test(a.currency) ? a.currency : null;
  return {
    help: Array.from(new Set(a.help.filter((h): h is HelpTopic => typeof h === "string" && helpOptions.includes(h)))),
    situation: optionValue("situation", a.situation),
    experience: optionValue("experience", a.experience),
    currency,
    incomeFrequency: optionValue("incomeFrequency", a.incomeFrequency),
    time: optionValue("time", a.time),
    goal: optionValue("goal", a.goal),
    goalCustom: str(a.goalCustom, 140),
  };
}

/** Turns a saved row or device copy into a clean state, dropping anything unknown. */
export function normalizeJourney(raw: unknown): JourneyState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_JOURNEY };
  const r = raw as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const steps = (v: unknown) => Array.from(new Set(list(v).filter((s) => STEP_IDS.includes(s))));

  const startRaw = r.startStage ?? r.start_stage;
  const start = isStageId(startRaw) ? startRaw : typeof startRaw === "string" ? (LEGACY_STAGE[startRaw] ?? null) : null;
  const skippedStages = list(r.skippedStages ?? r.skipped_stages)
    .map((id) => (isStageId(id) ? id : LEGACY_STAGE[id]))
    .filter((id): id is StageId => Boolean(id) && getStage(id).skippable);
  const path = r.investPath ?? r.invest_path;
  const last = r.lastStep ?? r.last_step;

  return {
    answers: normalizeAnswers(r.answers),
    startStage: start,
    doneSteps: steps(r.doneSteps ?? r.done_steps),
    skippedSteps: steps(r.skippedSteps ?? r.skipped_steps),
    skippedStages: Array.from(new Set(skippedStages)),
    challengesDone: Array.from(new Set(list(r.challengesDone ?? r.challenges_done).filter((k) => /^\d{4}-(W\d{2}|\d{2}-\d{2})$/.test(k)))).slice(-400),
    investPath: isPath(path) ? path : null,
    lastStep: typeof last === "string" && STEP_IDS.includes(last) ? last : null,
  };
}

// ---- Recommendation (deterministic) ----

/** Every stage her answers point to, in journey order. The first is where Pansy suggests starting. */
export function matchingStages(answers: Answers): StageId[] {
  const h = new Set(answers.help);
  const s = answers.situation;
  const g = answers.goal;
  const out: StageId[] = [];
  const managesBudget = answers.experience === "budget" || answers.experience === "investing" || answers.experience === "experienced";

  if (
    h.has("money") ||
    h.has("bills") ||
    h.has("unsure") ||
    h.has("everything") ||
    s === "paycheque" ||
    s === "bills" ||
    g === "control" ||
    g === "bills"
  ) {
    out.push(...(managesBudget ? (["roots"] as StageId[]) : (["seed", "roots"] as StageId[])));
  }
  if (h.has("saving") || g === "emergency" || g === "home") out.push("safety");
  if (h.has("debt") || s === "debt" || g === "debtfree") out.push("debt");
  if (h.has("income") || h.has("hustle") || g === "earn") out.push("income");
  if (h.has("invest") || h.has("trade") || h.has("retirement") || s === "ready-invest" || g === "invest" || g === "retire")
    out.push("invest");
  if (s === "comfortable" || answers.experience === "experienced") out.push("bloom");

  const unique = Array.from(new Set(out));
  return unique.length ? unique : ["seed"];
}

export function recommendStart(answers: Answers): StageId {
  return matchingStages(answers)[0];
}

/** One short reason for the suggestion, in Pansy's voice. */
export function recommendReason(answers: Answers, stage: StageId): string {
  switch (stage) {
    case "seed":
      return "Let's start by understanding where your money goes. Every other step gets easier from there.";
    case "roots":
      return "Let's create a budget that works for your lifestyle.";
    case "safety":
      return "A savings plan that fits your situation gives you breathing room for whatever comes next.";
    case "debt":
      return "We'll make a repayment plan you can follow, one step at a time and without judgement.";
    case "income":
      return "We'll look at your skills and time, and find one realistic way to earn a little more.";
    case "invest":
      return answers.help.includes("trade") && !answers.help.includes("invest")
        ? "We'll learn how markets work and practise with pretend money, never real money."
        : "We'll learn how investing works, step by step, with no pressure to put money in.";
    case "bloom":
      return "Your habits look steady, so let's review the big picture and plan your next goals.";
  }
}

/** Trading-only learners start on the trading path; everyone else on investing until they choose. */
export function defaultPath(state: JourneyState): InvestPath {
  if (state.investPath) return state.investPath;
  const h = state.answers?.help ?? [];
  return h.includes("trade") && !h.includes("invest") ? "trading" : "investing";
}

// ---- Progress ----

/** Tasks that complete themselves from what she has already done. */
export function isStepDone(state: JourneyState, stepId: string): boolean {
  if (stepId === "seed-assessment" && state.answers) return true;
  if (stepId === "seed-currency" && state.answers?.currency) return true;
  if (stepId === "invest-path" && state.investPath) return true;
  return state.doneSteps.includes(stepId);
}

export const AUTO_STEPS = ["seed-assessment", "seed-currency", "invest-path"];

export function isStageSkipped(state: JourneyState, stage: JourneyStage): boolean {
  return stage.skippable && state.skippedStages.includes(stage.id);
}

/** The tasks that count for a stage: its own, plus the chosen path's modules in stage 6, minus any she skipped. */
export function applicableSteps(state: JourneyState, stage: JourneyStage): JourneyStep[] {
  const all = [...stage.steps, ...(stage.paths ? stage.paths[defaultPath(state)] : [])];
  return all.filter((s) => !state.skippedSteps.includes(s.id));
}

export function stageProgress(state: JourneyState, stage: JourneyStage) {
  const steps = applicableSteps(state, stage);
  const total = steps.length;
  const skipped = isStageSkipped(state, stage);
  const done = steps.filter((s) => isStepDone(state, s.id)).length;
  const complete = !skipped && total > 0 && done === total;
  const pct = skipped ? 0 : total ? Math.round((done / total) * 100) : 0;
  const minutesLeft = skipped ? 0 : steps.filter((s) => !isStepDone(state, s.id)).reduce((m, s) => m + s.minutes, 0);
  return { done, total, pct, complete, skipped, minutesLeft };
}

export function stageStatus(state: JourneyState, stage: JourneyStage): StageStatus {
  const p = stageProgress(state, stage);
  if (p.skipped || p.total === 0) return "skipped";
  if (p.complete) return "completed";
  if (currentStage(state)?.id === stage.id) return "recommended";
  return p.done > 0 ? "in-progress" : "not-started";
}

export function completedStages(state: JourneyState): number {
  return STAGES.filter((s) => stageProgress(state, s).complete).length;
}

/** Overall progress across stages that apply to her. Skipped stages leave the count, rather than counting as done. */
export function overallProgress(state: JourneyState): { done: number; total: number; pct: number } {
  let done = 0;
  let total = 0;
  for (const stage of STAGES) {
    const p = stageProgress(state, stage);
    if (p.skipped) continue;
    done += p.done;
    total += p.total;
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

/** 0 to 1, for the flower and progress bars. */
export function bloomFraction(state: JourneyState): number {
  const { done, total } = overallProgress(state);
  return total ? done / total : 0;
}

const isOpen = (state: JourneyState, stage: JourneyStage) => {
  const p = stageProgress(state, stage);
  return !p.complete && !p.skipped && p.total > 0;
};

/** The stage to work on: her starting stage if unfinished, then the next unfinished one after it, then any before it. */
export function currentStage(state: JourneyState): JourneyStage | null {
  const startIndex = state.startStage ? STAGES.findIndex((s) => s.id === state.startStage) : 0;
  const ordered = [...STAGES.slice(startIndex), ...STAGES.slice(0, startIndex)];
  return ordered.find((s) => isOpen(state, s)) ?? null;
}

/** The exact task Continue My Journey opens: the last one she opened if it's still unfinished, otherwise the next one. */
export function nextStep(state: JourneyState): { stage: JourneyStage; step: JourneyStep } | null {
  if (state.lastStep && !isStepDone(state, state.lastStep) && !state.skippedSteps.includes(state.lastStep)) {
    const hit = findStep(state.lastStep);
    if (hit && isOpen(state, hit.stage) && applicableSteps(state, hit.stage).some((s) => s.id === hit.step.id)) return hit;
  }
  const stage = currentStage(state);
  if (!stage) return null;
  const step = applicableSteps(state, stage).find((s) => !isStepDone(state, s.id));
  return step ? { stage, step } : null;
}

/** The first few unfinished tasks of a stage, for the results screen. */
export function firstSteps(state: JourneyState, stage: JourneyStage, count = 3): JourneyStep[] {
  return applicableSteps(state, stage)
    .filter((s) => !isStepDone(state, s.id))
    .slice(0, count);
}

// ---- Changes ----

export function toggleStep(state: JourneyState, stepId: string): JourneyState {
  if (!STEP_IDS.includes(stepId) || AUTO_STEPS.includes(stepId)) return state;
  const done = state.doneSteps.includes(stepId) ? state.doneSteps.filter((s) => s !== stepId) : [...state.doneSteps, stepId];
  return { ...state, doneSteps: done };
}

export function completeStep(state: JourneyState, stepId: string): JourneyState {
  if (!STEP_IDS.includes(stepId) || state.doneSteps.includes(stepId)) return state;
  return { ...state, doneSteps: [...state.doneSteps, stepId], skippedSteps: state.skippedSteps.filter((s) => s !== stepId) };
}

export function setStepSkipped(state: JourneyState, stepId: string, skipped: boolean): JourneyState {
  if (!STEP_IDS.includes(stepId)) return state;
  const rest = state.skippedSteps.filter((s) => s !== stepId);
  return { ...state, skippedSteps: skipped ? [...rest, stepId] : rest };
}

export function setStageSkipped(state: JourneyState, stageId: StageId, skipped: boolean): JourneyState {
  if (!getStage(stageId).skippable) return state;
  const rest = state.skippedStages.filter((s) => s !== stageId);
  return { ...state, skippedStages: skipped ? [...rest, stageId] : rest };
}

export function setStartStage(state: JourneyState, stageId: StageId): JourneyState {
  return { ...state, startStage: stageId };
}

export function setInvestPath(state: JourneyState, path: InvestPath): JourneyState {
  return { ...state, investPath: path };
}

export function openStep(state: JourneyState, stepId: string): JourneyState {
  return STEP_IDS.includes(stepId) && state.lastStep !== stepId ? { ...state, lastStep: stepId } : state;
}

/** Saves her answers and suggested start. Ticked tasks are never touched, so retaking the assessment loses nothing. */
export function applyAnswers(state: JourneyState, answers: Answers): JourneyState {
  return { ...state, answers, startStage: recommendStart(answers) };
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
  const done = state.challengesDone.includes(key) ? state.challengesDone.filter((k) => k !== key) : [...state.challengesDone, key];
  return { ...state, challengesDone: done };
}

// ---- Badges ----

export function badges(state: JourneyState): (JourneyBadge & { earned: boolean; stage?: StageId })[] {
  const extra = Object.fromEntries(EXTRA_BADGES.map((b) => [b.key, b]));
  return [
    { ...extra["brave-start"], earned: state.answers !== null },
    { ...extra["first-step"], earned: state.doneSteps.length > 0 },
    ...STAGES.map((s) => {
      const p = stageProgress(state, s);
      return { ...s.badge, stage: s.id, earned: p.complete || p.skipped };
    }),
    { ...extra["challenge"], earned: state.challengesDone.length > 0 },
  ];
}

// ---- What Pansy says ----

export function hasStarted(state: JourneyState): boolean {
  return state.answers !== null || state.doneSteps.length > 0;
}

export function pansyMessage(state: JourneyState, firstName?: string | null): string {
  const name = firstName?.trim() ? firstName.trim() : "";
  const hi = (word: string) => (name ? `${word}, ${name}!` : `${word}!`);

  if (!hasStarted(state)) return `${hi("Welcome")} Let's take your first small step together.`;
  const next = nextStep(state);
  if (!next) return `${hi("Look how far you've come")} Every stage is finished and your flower is in full bloom.`;

  const { done, total } = stageProgress(state, next.stage);
  if (state.doneSteps.length === 0) {
    return `${hi("Welcome")} Let's begin with ${next.stage.title}. Your first small step is to ${next.step.today}.`;
  }
  if (done > 0 && total > 0 && done / total >= 0.75) {
    return `${hi("Welcome back")} You're almost there with ${next.stage.title}. Would you like to ${next.step.today} now?`;
  }
  if (state.lastStep === next.step.id && done > 0) {
    return `${hi("Welcome back")} You've completed ${done} of ${total} steps in ${next.stage.title}. Shall we pick up where you left off and ${next.step.today}?`;
  }
  if (done === 0) return `${hi("Welcome back")} You're ready for ${next.stage.title}. Let's ${next.step.today} today.`;
  return `${hi("Welcome back")} You've completed ${done} of ${total} steps in ${next.stage.title}. Ready to continue?`;
}

/** What Pansy says when a stage is finished. */
export function stageCompleteMessage(stage: JourneyStage): string {
  return `You've completed ${stage.title}! ${stage.reward}`;
}

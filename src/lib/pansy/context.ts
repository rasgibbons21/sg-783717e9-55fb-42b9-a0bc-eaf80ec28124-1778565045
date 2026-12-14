import { completedStages, nextStep, type JourneyState } from "@/lib/journey/logic";
import { CURRENCIES, QUESTIONS, STAGES, findStep, getStage, type StageId } from "@/lib/journey/stages";

/**
 * What the Ask Pansy page tells the server about where she is, so Pansy can tailor her answers.
 * Only ids and codes travel. The server turns them back into words from the app's own lists,
 * so nothing she typed and no money amounts ever reach the prompt through this route.
 */
export interface PansyContext {
  firstName?: string | null;
  stage?: string | null;
  step?: string | null;
  help?: string[];
  experience?: string | null;
  goal?: string | null;
  currency?: string | null;
  stagesDone?: number;
}

export function pansyContextFromJourney(state: JourneyState, firstName: string | null): PansyContext {
  const next = nextStep(state);
  const a = state.answers;
  return {
    firstName: firstName?.trim().split(/\s+/)[0] ?? null,
    stage: next?.stage.id ?? null,
    step: next?.step.id ?? null,
    help: a?.help ?? [],
    experience: a?.experience ?? null,
    goal: a?.goal ?? null,
    currency: a?.currency ?? null,
    stagesDone: completedStages(state),
  };
}

const label = (key: string, value: unknown): string | null => {
  const q = QUESTIONS.find((x) => x.key === key);
  return (typeof value === "string" && q?.options.find((o) => o.value === value)?.label) || null;
};

/** A first name she gave, kept only if it looks like a name. */
export function cleanFirstName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}][\p{L}'-]{0,29}$/u.test(name) ? name : null;
}

/** Turns the page's ids back into plain words. Anything unknown is dropped. Returns "" when there is nothing to say. */
export function describePansyContext(raw: unknown): string {
  if (!raw || typeof raw !== "object") return "";
  const c = raw as PansyContext;
  const lines: string[] = [];

  const name = cleanFirstName(c.firstName);
  if (name) lines.push(`Her first name is ${name}. Use it now and then, not in every reply.`);

  const stageId = typeof c.stage === "string" && STAGES.some((s) => s.id === c.stage) ? (c.stage as StageId) : null;
  const hit = typeof c.step === "string" ? findStep(c.step) : null;
  if (stageId) lines.push(`She is working on the "${getStage(stageId).title}" stage of her money journey in the app.`);
  if (hit && (!stageId || hit.stage.id === stageId)) lines.push(`Her next task there is "${hit.step.label}".`);

  const done = Number(c.stagesDone);
  if (Number.isInteger(done) && done > 0 && done <= STAGES.length) lines.push(`She has finished ${done} of the ${STAGES.length} journey stages.`);

  const help = Array.isArray(c.help) ? c.help.map((h) => label("help", h)).filter((x): x is string => !!x).slice(0, 6) : [];
  if (help.length) lines.push(`She asked for help with: ${help.join("; ")}.`);

  const experience = label("experience", c.experience);
  if (experience) lines.push(`Her experience: ${experience}.`);
  const goal = label("goal", c.goal);
  if (goal) lines.push(`Her main goal: ${goal}.`);

  if (typeof c.currency === "string" && CURRENCIES.includes(c.currency)) lines.push(`She uses ${c.currency}; give examples in that currency.`);

  if (!lines.length) return "";
  return [
    "ABOUT HER (from her own progress in the app; use it to make your examples and next steps fit her, never list it back to her, and never treat it as a reason to give personal financial advice):",
    ...lines.map((l) => `- ${l}`),
    "When it fits her question, point her to her next task or the stage she is on.",
  ].join("\n");
}

const TOPIC_QUESTIONS: Record<string, string> = {
  money: "How do I make a simple budget that I'll stick to?",
  saving: "How do I start saving when money is tight?",
  debt: "Which debt should I pay off first?",
  bills: "How can I stop missing bill due dates?",
  income: "What are realistic ways to earn more from home?",
  hustle: "How do I pick a side hustle that fits my time?",
  invest: "How do I start investing with a small amount?",
  trade: "What should I learn before I place a real trade?",
  retirement: "How much should I put away for retirement?",
};

/** Suggested first questions, starting from her next task and what she asked for help with. */
export function suggestedQuestions(ctx: PansyContext | null, defaults: string[], count = 6): string[] {
  const out: string[] = [];
  const hit = ctx?.step ? findStep(ctx.step) : null;
  if (hit) out.push(`Help me with my next task: ${hit.step.label}`);
  for (const h of ctx?.help ?? []) if (TOPIC_QUESTIONS[h]) out.push(TOPIC_QUESTIONS[h]);
  for (const d of defaults) out.push(d);
  return Array.from(new Set(out)).slice(0, count);
}

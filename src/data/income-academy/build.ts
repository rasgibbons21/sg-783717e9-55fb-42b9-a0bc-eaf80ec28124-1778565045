import type { IncomeLesson, KnowledgeCheck } from "./types";

type Check = [q: string, options: string[], correct: number, explanation: string];

/** A compact way to write a lesson. Every lesson has two checks: the first is asked in the lesson, the second in the final assessment. */
export function L(
  slug: string,
  title: string,
  minutes: number,
  objectives: string[],
  sections: [heading: string, body: string][],
  example: [title: string, body: string],
  pansyTip: string,
  mistakes: string[],
  checks: [Check, Check],
  assignment: [title: string, prompt: string],
): IncomeLesson {
  const toCheck = ([q, options, correct, explanation]: Check): KnowledgeCheck => ({ q, options, correct, explanation });
  return {
    slug,
    title,
    minutes,
    objectives,
    sections: sections.map(([heading, body]) => ({ heading, body })),
    example: { title: example[0], body: example[1] },
    pansyTip,
    mistakes,
    checks: checks.map(toCheck),
    assignment: { title: assignment[0], prompt: assignment[1] },
  };
}

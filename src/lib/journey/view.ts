import type { PansyPoseName } from "@/config/pansyPoses";
import { applicableSteps, currentStage, isStepDone, stageProgress, type JourneyState } from "./logic";
import { STAGES, type JourneyStage, type JourneyStep, type StageId } from "./stages";

/** The Pansy pose that goes with each stage, following Ras's pose list. */
export const STAGE_POSE: Record<StageId, PansyPoseName> = {
  seed: "garden",
  roots: "calculator",
  safety: "savings",
  debt: "calculator",
  income: "laptop",
  invest: "chart",
  bloom: "certificate",
};

/** Pansy beside the current stage, or holding her certificate once every stage is finished. */
export function journeyPose(state: JourneyState): PansyPoseName {
  const stage = currentStage(state);
  return stage ? STAGE_POSE[stage.id] : "certificate";
}

const askPansy = (q: string) => `/ask-pansy?q=${encodeURIComponent(q)}`;

/** Lessons and learning that belong to each stage. Only real pages: Academy paths, tutorials, the glossary and Pansy herself. */
export function stageLearning(stage: JourneyStage, state: JourneyState): { label: string; href: string }[] {
  switch (stage.id) {
    case "seed":
      return [
        { label: "Ask Pansy where to start", href: askPansy("Where should I start with my money?") },
        { label: "Money words explained", href: "/glossary" },
      ];
    case "roots":
      return [{ label: "Ask Pansy which budget method suits me", href: askPansy("Which budget method suits me best?") }];
    case "safety":
      return [{ label: "Ask Pansy how big my safety net should be", href: askPansy("How big should my emergency fund be?") }];
    case "debt":
      return [
        { label: "Ask Pansy: avalanche or snowball?", href: askPansy("Should I pay off debt with the avalanche or snowball method?") },
      ];
    case "income":
      return [
        { label: "Work-from-home tutorials", href: "/work-from-home" },
        { label: "Freelance writing tutorial", href: "/work-from-home/freelance-writing" },
        { label: "Virtual assistant tutorial", href: "/work-from-home/virtual-assistant" },
      ];
    case "invest":
      return state.investPath === "trading"
        ? [
            { label: "Trading foundations path", href: "/lessons?path=trading" },
            { label: "Chart skills course", href: "/lessons?path=chart" },
            { label: "Active trading lessons", href: "/lessons?path=active" },
          ]
        : [
            { label: "Long-term investing path", href: "/lessons?path=investing" },
            { label: "Beginner lessons", href: "/lessons?path=beginner" },
            { label: "Options lessons", href: "/lessons?path=options" },
          ];
    case "bloom":
      return [
        { label: "My certificates", href: "/certificates" },
        { label: "Ask Pansy to review my plan", href: askPansy("Can you help me review my money plan?") },
      ];
  }
}

export type SegmentStatus = "done" | "current" | "todo" | "skipped";

/** One segment of the seven-stage bar: how full it is and what state the stage is in. */
export function stageSegments(state: JourneyState): { id: StageId; fill: number; status: SegmentStatus }[] {
  const current = currentStage(state);
  return STAGES.map((stage) => {
    const p = stageProgress(state, stage);
    if (p.skipped || p.total === 0) return { id: stage.id, fill: 0, status: "skipped" as const };
    if (p.complete) return { id: stage.id, fill: 1, status: "done" as const };
    const fill = p.done / p.total;
    return { id: stage.id, fill, status: current?.id === stage.id ? ("current" as const) : ("todo" as const) };
  });
}

/** Finished stages out of the stages that count for her (a skipped stage doesn't). */
export function stagesComplete(state: JourneyState): { complete: number; counted: number } {
  const segments = stageSegments(state);
  return {
    complete: segments.filter((s) => s.status === "done").length,
    counted: segments.filter((s) => s.status !== "skipped").length,
  };
}

/**
 * The three tasks shown on the current-stage card: the last one she finished, then the next ones to do,
 * so she sees her tick and what comes next.
 */
export function checklistWindow(state: JourneyState, stage: JourneyStage, size = 3): JourneyStep[] {
  const steps = applicableSteps(state, stage);
  if (steps.length <= size) return steps;
  const firstOpen = steps.findIndex((s) => !isStepDone(state, s.id));
  if (firstOpen < 0) return steps.slice(-size);
  const start = Math.max(0, Math.min(firstOpen - 1, steps.length - size));
  return steps.slice(start, start + size);
}

import fs from "fs";
import { describe, expect, it } from "vitest";
import { LEARNING_PATHS } from "@/data/lessons-stocks";
import { WORK_FROM_HOME } from "@/data/work-from-home";
import { PANSY_POSES } from "@/config/pansyPoses";
import { EMPTY_JOURNEY, setInvestPath, setStageSkipped, toggleStep } from "./logic";
import { ALL_STEPS, EMPTY_ANSWERS, STAGES, getStage } from "./stages";
import { STAGE_POSE, checklistWindow, journeyPose, stageLearning, stageSegments, stagesComplete } from "./view";

/** She has done the check-in and picked a currency, so the two automatic seed tasks are done. */
const CHECKED_IN = { ...EMPTY_JOURNEY, answers: { ...EMPTY_ANSWERS, currency: "USD" } };
const doAll = (ids: string[], from = CHECKED_IN) => ids.reduce((s, id) => toggleStep(s, id), from);
const idsOf = (id: Parameters<typeof getStage>[0]) => getStage(id).steps.map((s) => s.id);

const pageExists = (href: string) => {
  const path = href.split(/[#?]/)[0].replace(/\/$/, "") || "/index";
  return [`src/pages${path}.tsx`, `src/pages${path}/index.tsx`, `src/pages${path.replace(/\/[^/]+$/, "/[slug]")}.tsx`].some((f) =>
    fs.existsSync(f),
  );
};

describe("My Journey view", () => {
  it("gives every stage one of Pansy's poses", () => {
    for (const stage of STAGES) expect(PANSY_POSES[STAGE_POSE[stage.id]]).toBeTruthy();
    expect(STAGE_POSE.safety).toBe("savings");
    expect(STAGE_POSE.income).toBe("laptop");
    expect(STAGE_POSE.invest).toBe("chart");
  });

  it("shows the pose of the current stage, and the certificate once all is done", () => {
    expect(journeyPose(EMPTY_JOURNEY)).toBe("garden");
    const throughRoots = doAll([...idsOf("seed"), ...idsOf("roots")]);
    expect(journeyPose(throughRoots)).toBe("savings");
    const all = setInvestPath(doAll(ALL_STEPS.map((x) => x.id)), "investing");
    expect(journeyPose(all)).toBe("certificate");
  });

  it("fills the seven segments from saved progress", () => {
    const s = doAll([...idsOf("seed"), ...idsOf("roots"), idsOf("safety")[0]]);
    const segs = stageSegments(s);
    expect(segs).toHaveLength(7);
    expect(segs.slice(0, 2).map((x) => x.status)).toEqual(["done", "done"]);
    expect(segs[2].status).toBe("current");
    expect(segs[2].fill).toBeGreaterThan(0);
    expect(segs[2].fill).toBeLessThan(1);
    expect(segs[3].status).toBe("todo");
    expect(stagesComplete(s)).toEqual({ complete: 2, counted: 7 });
  });

  it("leaves a skipped stage out of the count", () => {
    const s = setStageSkipped(doAll(idsOf("seed")), "debt", true);
    expect(stageSegments(s)[3].status).toBe("skipped");
    expect(stagesComplete(s)).toEqual({ complete: 1, counted: 6 });
  });

  it("shows the last finished task and the next two on the card", () => {
    const safety = getStage("safety");
    expect(checklistWindow(EMPTY_JOURNEY, safety).map((x) => x.id)).toEqual(idsOf("safety").slice(0, 3));
    const one = doAll([idsOf("safety")[0]]);
    expect(checklistWindow(one, safety).map((x) => x.id)).toEqual(idsOf("safety").slice(0, 3));
    const three = doAll(idsOf("safety").slice(0, 3));
    expect(checklistWindow(three, safety).map((x) => x.id)).toEqual(idsOf("safety").slice(2, 5));
  });

  it("links every stage to real lessons or tools", () => {
    for (const stage of STAGES) {
      const links = stageLearning(stage, EMPTY_JOURNEY);
      expect(links.length).toBeGreaterThan(0);
      for (const l of links) expect(pageExists(l.href), l.href).toBe(true);
    }
  });

  it("points lesson links at real Academy paths and tutorials", () => {
    const ids = LEARNING_PATHS.map((p) => p.id as string);
    for (const state of [EMPTY_JOURNEY, setInvestPath(EMPTY_JOURNEY, "trading")]) {
      for (const stage of STAGES) {
        for (const l of stageLearning(stage, state)) {
          const path = new URLSearchParams(l.href.split("?")[1] ?? "").get("path");
          if (l.href.startsWith("/lessons") && path) expect(ids).toContain(path);
          if (l.href.startsWith("/work-from-home/")) expect(WORK_FROM_HOME.map((t) => t.slug)).toContain(l.href.split("/")[2]);
        }
      }
    }
  });
});

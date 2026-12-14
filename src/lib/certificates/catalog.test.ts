import { describe, expect, it } from "vitest";
import { ALL_LESSONS, LEARNING_PATHS } from "@/data/lessons-stocks";
import { EMPTY_JOURNEY, applicableSteps, setStageSkipped, type JourneyState } from "@/lib/journey/logic";
import { STAGES, getStage } from "@/lib/journey/stages";
import { CERTIFICATES, certificateProgress, getCertificate, newCertificateNumber } from "./catalog";
import { DISCLAIMER, formatIssued, nameSize, wrapText } from "./artwork";

const pathSlugs = (id: string) => LEARNING_PATHS.find((p) => p.id === id)?.slugs ?? [];
const finishStage = (state: JourneyState, id: Parameters<typeof getStage>[0]): JourneyState => ({
  ...state,
  doneSteps: [...state.doneSteps, ...applicableSteps(state, getStage(id)).map((s) => s.id)],
});

describe("certificates", () => {
  it("offers the eight certificates from the spec plus the chart course", () => {
    expect(CERTIFICATES.map((c) => c.title)).toEqual([
      "Financial Foundations",
      "Budgeting and Money Management",
      "Savings Fundamentals",
      "Debt Management Education",
      "Income Development",
      "Investment Fundamentals",
      "Trading Fundamentals",
      "Complete Financial Journey",
      "Stock Analysis Foundations",
    ]);
    expect(new Set(CERTIFICATES.map((c) => c.id)).size).toBe(CERTIFICATES.length);
  });

  it("rejects unknown course ids", () => {
    expect(getCertificate("investing-foundations")).toBeUndefined();
    expect(getCertificate(undefined)).toBeUndefined();
    expect(getCertificate("trading-fundamentals")?.title).toBe("Trading Fundamentals");
  });

  it("earns nothing from an empty record", () => {
    for (const cert of CERTIFICATES) expect(certificateProgress(cert, { lessons: [], journey: EMPTY_JOURNEY }).earned, cert.id).toBe(false);
  });

  it("earns a path certificate only when every lesson in that path is finished", () => {
    const cert = getCertificate("investment-fundamentals")!;
    const slugs = pathSlugs("investing");
    expect(slugs).toHaveLength(12);
    expect(certificateProgress(cert, { lessons: slugs.slice(0, -1), journey: EMPTY_JOURNEY })).toEqual({ done: 11, total: 12, earned: false });
    expect(certificateProgress(cert, { lessons: slugs, journey: EMPTY_JOURNEY }).earned).toBe(true);
    expect(pathSlugs("trading")).toHaveLength(16);
    expect(certificateProgress(getCertificate("trading-fundamentals")!, { lessons: pathSlugs("trading"), journey: EMPTY_JOURNEY }).earned).toBe(true);
  });

  it("keeps the chart course certificate on the chart course", () => {
    const cert = getCertificate("stock-analysis-foundations")!;
    expect(certificateProgress(cert, { lessons: ALL_LESSONS.map((l) => l.slug), journey: EMPTY_JOURNEY }).earned).toBe(true);
  });

  it("earns a stage certificate from the journey tasks, and not from a skipped stage", () => {
    const cert = getCertificate("financial-foundations")!;
    expect(certificateProgress(cert, { lessons: [], journey: finishStage(EMPTY_JOURNEY, "seed") }).earned).toBe(true);
    const debt = getCertificate("debt-management")!;
    expect(certificateProgress(debt, { lessons: [], journey: setStageSkipped(EMPTY_JOURNEY, "debt", true) }).earned).toBe(false);
  });

  it("earns the complete journey when every stage is finished or skipped", () => {
    const cert = getCertificate("complete-financial-journey")!;
    let state = setStageSkipped(EMPTY_JOURNEY, "debt", true);
    for (const stage of STAGES) if (stage.id !== "debt") state = finishStage(state, stage.id);
    expect(certificateProgress(cert, { lessons: [], journey: state }).earned).toBe(true);
    const missing = { ...state, doneSteps: state.doneSteps.filter((id) => !applicableSteps(state, getStage("bloom")).some((s) => s.id === id)) };
    expect(certificateProgress(cert, { lessons: [], journey: missing }).earned).toBe(false);
  });

  it("makes certificate numbers from random bytes", () => {
    const id = newCertificateNumber(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]), 2026);
    expect(id).toBe("SBW-2026-ABCDEFGH");
    expect(newCertificateNumber(new Uint8Array([255, 255, 255, 255, 255, 255, 255, 255]), 2026)).toMatch(/^SBW-2026-[A-Z2-9]{8}$/);
  });

  it("lays out the certificate text", () => {
    expect(wrapText("one two three four", 9)).toEqual(["one two", "three", "four"]);
    expect(nameSize("Ras")).toBeGreaterThan(nameSize("A really very long name that needs a smaller size"));
    expect(DISCLAIMER).toMatch(/not a professional qualification/);
    expect(formatIssued("2026-12-14T01:30:00")).toBe("14 December 2026");
    expect(formatIssued(null)).toBe("");
  });

  it("never implies a licence or adviser qualification", () => {
    const words = JSON.stringify(CERTIFICATES);
    expect(words).not.toMatch(/licensed|accredited|certified (financial|planner|adviser)|qualified to advise/i);
  });
});

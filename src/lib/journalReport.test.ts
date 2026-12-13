import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, findViolations, plannedRR, weekStart, weeklyReport, type ReportEntry } from "./journalReport";

let n = 0;
const trade = (closed: string, pnl: number | null, extra: Partial<ReportEntry> = {}): ReportEntry => ({
  id: `t${++n}`,
  ticker: "AAPL",
  entry_price: 100,
  exit_price: 101,
  stop_price: 98,
  target_price: 106,
  pnl,
  duration_minutes: 10,
  chart_pattern: "Bull flag",
  indicator_used: null,
  followed_plan: "Yes",
  closed_at: closed,
  created_at: closed,
  ...extra,
});

describe("journal report", () => {
  it("planned reward to risk", () => {
    expect(plannedRR(trade("2026-12-08T15:00:00Z", 1))).toBe(3);
    expect(plannedRR(trade("2026-12-08T15:00:00Z", 1, { stop_price: null }))).toBeNull();
  });

  it("week starts on Monday", () => {
    const s = weekStart(new Date(2026, 11, 13)); // Sunday Dec 13
    expect(s.getDay()).toBe(1);
    expect(s.getDate()).toBe(7);
    expect(weekStart(new Date(2026, 11, 13), -1).getDate()).toBe(30);
  });

  it("flags trading after the loss limit, missing stop, no setup, revenge and plan breaks", () => {
    const t = [
      trade("2026-12-08T14:00:00Z", -50),
      trade("2026-12-08T15:00:00Z", -40),
      trade("2026-12-08T15:20:00Z", 30, { stop_price: null, chart_pattern: null, followed_plan: "No, chased it" }),
    ];
    const v = findViolations(t, DEFAULT_RULES).filter((x) => x.id === t[2].id).map((x) => x.rule).sort();
    expect(v).toEqual(["followPlan", "lossesInRow", "needSetup", "needStop", "noRevenge"]);
  });

  it("respects switched-off rules and resets the streak on a new day", () => {
    const t = [trade("2026-12-08T14:00:00Z", -50), trade("2026-12-08T16:00:00Z", -40), trade("2026-12-09T16:00:00Z", 10)];
    expect(findViolations(t, DEFAULT_RULES)).toEqual([]);
    const off = { ...DEFAULT_RULES, needStop: false };
    expect(findViolations([trade("2026-12-08T14:00:00Z", 5, { stop_price: null })], off)).toEqual([]);
  });

  it("builds the week's numbers and best and worst setups", () => {
    const entries = [
      trade("2026-12-08T14:00:00Z", 100, { chart_pattern: "Breakout" }),
      trade("2026-12-09T14:00:00Z", 60, { chart_pattern: "Breakout" }),
      trade("2026-12-10T14:00:00Z", -40, { chart_pattern: "Gap and go" }),
      trade("2026-12-01T14:00:00Z", 500), // previous week
    ];
    const r = weeklyReport(entries, DEFAULT_RULES, weekStart(new Date(2026, 11, 9)));
    expect(r.totalTrades).toBe(3);
    expect(r.wins).toBe(2);
    expect(r.losses).toBe(1);
    expect(r.winRate).toBe(67);
    expect(r.netPnl).toBe(120);
    expect(r.avgWin).toBe(80);
    expect(r.avgLoss).toBe(-40);
    expect(r.avgPlannedRR).toBe(3);
    expect(r.bestSetup?.name).toBe("Breakout");
    expect(r.worstSetup?.name).toBe("Gap and go");
    expect(r.cleanTrades).toBe(3);
  });

  it("handles an empty week", () => {
    const r = weeklyReport([], DEFAULT_RULES, weekStart(new Date(2026, 11, 9)));
    expect(r.totalTrades).toBe(0);
    expect(r.winRate).toBeNull();
    expect(r.bestSetup).toBeNull();
  });
});

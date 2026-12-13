// Weekly journal report and trading-rule checks. Works only on the person's own
// journal entries; it judges habits, not market calls.

export interface ReportEntry {
  id: string;
  ticker: string;
  entry_price: number | null;
  exit_price: number | null;
  stop_price: number | null;
  target_price: number | null;
  pnl: number | null;
  duration_minutes: number | null;
  chart_pattern: string | null;
  indicator_used: string | null;
  followed_plan: string | null;
  closed_at: string | null;
  created_at: string;
}

export interface TradingRules {
  maxLossesInRow: number;
  needStop: boolean;
  needSetup: boolean;
  noRevenge: boolean;
  followPlan: boolean;
}

export const DEFAULT_RULES: TradingRules = { maxLossesInRow: 2, needStop: true, needSetup: true, noRevenge: true, followPlan: true };
export const REVENGE_MINUTES = 30;

export type RuleKey = "lossesInRow" | "needStop" | "needSetup" | "noRevenge" | "followPlan";

export interface Violation {
  id: string;
  ticker: string;
  rule: RuleKey;
  message: string;
  at: string;
}

const closeTime = (e: ReportEntry) => new Date(e.closed_at || e.created_at).getTime();
export const entryTime = (e: ReportEntry) =>
  e.closed_at && e.duration_minutes != null ? new Date(e.closed_at).getTime() - e.duration_minutes * 60_000 : new Date(e.created_at).getTime();
const dayKey = (t: number) => new Date(t).toDateString();
export const setupOf = (e: ReportEntry) => (e.chart_pattern || e.indicator_used || "").trim();

/** Planned reward-to-risk from entry, stop and target, or null if any is missing. */
export function plannedRR(e: ReportEntry): number | null {
  const { entry_price: en, stop_price: st, target_price: tg } = e;
  if (en == null || st == null || tg == null) return null;
  const risk = Math.abs(en - st);
  if (risk === 0) return null;
  return Math.abs(tg - en) / risk;
}

export function findViolations(entries: ReportEntry[], rules: TradingRules): Violation[] {
  const sorted = [...entries].sort((a, b) => entryTime(a) - entryTime(b));
  const out: Violation[] = [];
  let lossesInRow = 0;
  let streakDay = "";
  let lastLossClose: number | null = null;

  for (const e of sorted) {
    const start = entryTime(e);
    const day = dayKey(start);
    if (day !== streakDay) {
      lossesInRow = 0;
      streakDay = day;
    }
    const at = new Date(start).toISOString();
    const add = (rule: RuleKey, message: string) => out.push({ id: e.id, ticker: e.ticker, rule, message, at });

    if (rules.maxLossesInRow > 0 && lossesInRow >= rules.maxLossesInRow) add("lossesInRow", `Traded after ${lossesInRow} losses in a row`);
    if (rules.needStop && e.stop_price == null) add("needStop", "No stop-loss set");
    if (rules.needSetup && !setupOf(e)) add("needSetup", "No setup written down");
    if (rules.noRevenge && lastLossClose != null && start >= lastLossClose && start - lastLossClose <= REVENGE_MINUTES * 60_000)
      add("noRevenge", `Entered within ${REVENGE_MINUTES} minutes of a loss`);
    if (rules.followPlan && /^\s*no\b/i.test(e.followed_plan ?? "")) add("followPlan", "Said the plan wasn't followed");

    if (e.pnl != null && e.pnl < 0) {
      lossesInRow++;
      lastLossClose = closeTime(e);
    } else if (e.pnl != null && e.pnl > 0) {
      lossesInRow = 0;
    }
  }
  return out;
}

/** Monday 00:00 local time of the week holding `d`, shifted by `offset` weeks. */
export function weekStart(d: Date, offset = 0): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const back = (s.getDay() + 6) % 7;
  s.setDate(s.getDate() - back + offset * 7);
  return s;
}

export interface SetupResult { name: string; trades: number; pnl: number }

export interface WeeklyReport {
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number | null;
  netPnl: number;
  avgWin: number | null;
  avgLoss: number | null;
  avgPlannedRR: number | null;
  bestSetup: SetupResult | null;
  worstSetup: SetupResult | null;
  violations: Violation[];
  cleanTrades: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function weeklyReport(entries: ReportEntry[], rules: TradingRules, start: Date): WeeklyReport {
  const from = start.getTime();
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  const to = end.getTime();
  const week = entries.filter((e) => {
    const t = closeTime(e);
    return t >= from && t < to;
  });

  const scored = week.filter((e) => e.pnl != null);
  const winners = scored.filter((e) => e.pnl! > 0).map((e) => e.pnl!);
  const losers = scored.filter((e) => e.pnl! < 0).map((e) => e.pnl!);
  const rrs = week.map(plannedRR).filter((x): x is number => x != null);

  const setups = new Map<string, SetupResult>();
  for (const e of scored) {
    const name = setupOf(e);
    if (!name) continue;
    const s = setups.get(name) ?? { name, trades: 0, pnl: 0 };
    s.trades++;
    s.pnl += e.pnl!;
    setups.set(name, s);
  }
  const ranked = [...setups.values()].map((s) => ({ ...s, pnl: r2(s.pnl) })).sort((a, b) => b.pnl - a.pnl);

  const violations = findViolations(week, rules);
  const flagged = new Set(violations.map((v) => v.id));
  const a = avg(winners);
  const b = avg(losers);
  const rr = avg(rrs);

  return {
    totalTrades: week.length,
    wins: winners.length,
    losses: losers.length,
    winRate: scored.length ? Math.round((winners.length / scored.length) * 100) : null,
    netPnl: r2(scored.reduce((s, e) => s + e.pnl!, 0)),
    avgWin: a == null ? null : r2(a),
    avgLoss: b == null ? null : r2(b),
    avgPlannedRR: rr == null ? null : Math.round(rr * 10) / 10,
    bestSetup: ranked[0] ?? null,
    worstSetup: ranked.length > 1 ? ranked[ranked.length - 1] : null,
    violations,
    cleanTrades: week.filter((e) => !flagged.has(e.id)).length,
  };
}

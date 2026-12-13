import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { useDeviceState } from "@/components/tools/ToolBits";
import { DEFAULT_RULES, REVENGE_MINUTES, weekStart, weeklyReport, type ReportEntry, type TradingRules } from "@/lib/journalReport";
import { cn } from "@/lib/utils";

const money = (n: number) => `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const dateLabel = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

function Box({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div className="rounded-2xl bg-card p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 text-lg font-semibold", tone === "good" ? "text-[var(--bloom-sage-text)]" : tone === "bad" ? "text-[var(--bloom-alert)]" : "text-foreground")}>{value}</p>
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm text-foreground">{label}</span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[var(--bloom-plum)]" />
    </label>
  );
}

export function WeeklyReport({ entries }: { entries: ReportEntry[] }) {
  const [offset, setOffset] = useState(0);
  const [rules, setRules] = useDeviceState<TradingRules>("sbw-trading-rules", DEFAULT_RULES);
  const [editing, setEditing] = useState(false);

  const start = weekStart(new Date(), offset);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const r = useMemo(() => weeklyReport(entries, { ...DEFAULT_RULES, ...rules }, start), [entries, rules, start.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (patch: Partial<TradingRules>) => setRules({ ...DEFAULT_RULES, ...rules, ...patch });
  const rl = { ...DEFAULT_RULES, ...rules };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setOffset(offset - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-border" aria-label="Previous week">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-sm font-semibold text-foreground">
          {offset === 0 ? "This week" : `${dateLabel(start)} to ${dateLabel(end)}`}
        </p>
        <button type="button" onClick={() => setOffset(Math.min(0, offset + 1))} disabled={offset === 0} className="flex h-9 w-9 items-center justify-center rounded-full border border-border disabled:opacity-40" aria-label="Next week">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {r.totalTrades === 0 ? (
        <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground">No closed trades this week. Close a practice trade and your report fills in here.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Box label="Trades" value={String(r.totalTrades)} />
            <Box label="Win rate" value={r.winRate == null ? "-" : `${r.winRate}%`} />
            <Box label="Net result" value={money(r.netPnl)} tone={r.netPnl > 0 ? "good" : r.netPnl < 0 ? "bad" : undefined} />
            <Box label="Wins / losses" value={`${r.wins} / ${r.losses}`} />
            <Box label="Average win" value={r.avgWin == null ? "-" : money(r.avgWin)} tone="good" />
            <Box label="Average loss" value={r.avgLoss == null ? "-" : money(r.avgLoss)} tone="bad" />
            <Box label="Planned reward to risk" value={r.avgPlannedRR == null ? "-" : `${r.avgPlannedRR} to 1`} />
            <Box label="Trades within your rules" value={`${r.cleanTrades} of ${r.totalTrades}`} tone={r.cleanTrades === r.totalTrades ? "good" : undefined} />
          </div>

          {(r.bestSetup || r.worstSetup) && (
            <div className="rounded-2xl bg-[var(--tile-mint)] p-4 text-sm text-foreground">
              {r.bestSetup && <p><span className="font-semibold">Best setup:</span> {r.bestSetup.name}, {money(r.bestSetup.pnl)} over {r.bestSetup.trades} {r.bestSetup.trades === 1 ? "trade" : "trades"}.</p>}
              {r.worstSetup && <p className="mt-1"><span className="font-semibold">Weakest setup:</span> {r.worstSetup.name}, {money(r.worstSetup.pnl)} over {r.worstSetup.trades} {r.worstSetup.trades === 1 ? "trade" : "trades"}.</p>}
            </div>
          )}

          <div className="rounded-2xl bg-card p-4">
            <p className="font-semibold text-foreground">Rule breaks: {r.violations.length}</p>
            {r.violations.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">Every trade this week kept to your rules.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {r.violations.map((v, i) => (
                  <li key={`${v.id}-${v.rule}-${i}`} className="flex justify-between gap-3">
                    <span className="text-foreground"><span className="font-semibold">{v.ticker}</span> {v.message}</span>
                    <span className="shrink-0 text-muted-foreground">{dateLabel(new Date(v.at))}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <div className="rounded-2xl border border-border bg-card p-4">
        <button type="button" onClick={() => setEditing(!editing)} className="flex w-full items-center justify-between">
          <span className="flex items-center gap-2 font-semibold text-foreground"><ShieldCheck className="h-4 w-4 text-primary" /> My trading rules</span>
          <span className="text-sm text-primary">{editing ? "Done" : "Edit"}</span>
        </button>
        {editing ? (
          <div className="mt-2 divide-y divide-border">
            <label className="flex items-center justify-between gap-3 py-2">
              <span className="text-sm text-foreground">Stop for the day after this many losses in a row</span>
              <select value={rl.maxLossesInRow} onChange={(e) => set({ maxLossesInRow: Number(e.target.value) })} className="h-9 rounded-lg border border-border bg-card px-2 text-sm">
                {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n === 0 ? "Off" : n}</option>)}
              </select>
            </label>
            <Toggle label="Set a stop-loss before every trade" on={rl.needStop} onChange={(v) => set({ needStop: v })} />
            <Toggle label="Write down the setup for every trade" on={rl.needSetup} onChange={(v) => set({ needSetup: v })} />
            <Toggle label={`No new trade within ${REVENGE_MINUTES} minutes of a loss`} on={rl.noRevenge} onChange={(v) => set({ noRevenge: v })} />
            <Toggle label="Follow my plan" on={rl.followPlan} onChange={(v) => set({ followPlan: v })} />
          </div>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">Rules are checked against your journal. They stay on this device.</p>
        )}
      </div>
      <p className="text-xs text-muted-foreground">This report looks at your habits, not at market calls. Practice results don&apos;t predict real results.</p>
    </div>
  );
}

import { Plus, Trash2, TrendingUp } from "lucide-react";
import { Card, Field, Stat, ToolPage, newId, num, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { useEffect, useState } from "react";
import { CalcChart } from "@/components/calculators/CalcChart";
import { addSnapshot, isoDay, netWorth, type NetWorthSnapshot } from "@/lib/moneyTools";

interface Row {
  id: string;
  name: string;
  amount: string;
}

function List({
  title,
  hint,
  rows,
  setRows,
  symbol,
}: {
  title: string;
  hint: string;
  rows: Row[];
  setRows: (r: Row[]) => void;
  symbol: string;
}) {
  const update = (id: string, patch: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  return (
    <Card>
      <h2 className="text-xl text-foreground">{title}</h2>
      <p className="text-sm text-muted-foreground">{hint}</p>
      <div className="mt-3 space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="flex items-end gap-2">
            <div className="flex-1">
              <Field label="Name" value={r.name} onChange={(v) => update(r.id, { name: v })} text />
            </div>
            <div className="w-32">
              <Field label="Amount" prefix={symbol} value={r.amount} onChange={(v) => update(r.id, { amount: v })} />
            </div>
            <button
              type="button"
              onClick={() => setRows(rows.filter((x) => x.id !== r.id))}
              className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary"
              aria-label={`Remove ${r.name || "line"}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRows([...rows, { id: newId(), name: "", amount: "" }])}
        className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary"
      >
        <Plus className="h-4 w-4" /> Add a line
      </button>
    </Card>
  );
}

export default function NetWorthPage() {
  const { money, symbol, currency } = useCurrency();
  const [history, setHistory] = useDeviceState<NetWorthSnapshot[]>("sbw-nw-history", []);
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(isoDay(new Date())), []);
  const [assets, setAssets] = useDeviceState<Row[]>("sbw-nw-assets", [
    { id: "a1", name: "Cash and savings", amount: "" },
    { id: "a2", name: "Investments", amount: "" },
  ]);
  const [debts, setDebts] = useDeviceState<Row[]>("sbw-nw-debts", [
    { id: "d1", name: "Credit cards", amount: "" },
    { id: "d2", name: "Loans", amount: "" },
  ]);

  const toLines = (rows: Row[]) => rows.map((r) => ({ id: r.id, name: r.name, amount: num(r.amount) }));
  const total = netWorth(toLines(assets), toLines(debts));

  return (
    <ToolPage
      withCurrency
      title="Net worth"
      intro="What you own minus what you owe. Check it every few months to see your progress."
      seo="A free, private net worth calculator that keeps your numbers on your device."
      icon={TrendingUp}
      tint="lavender"
    >
      <Card className="bg-[var(--tile-lavender)]">
        <Stat label="Your net worth" value={money(total.net)} tone={total.net >= 0 ? "good" : "bad"} />
        <div className="mt-3 grid grid-cols-2 gap-4">
          <Stat label="You own" value={money(total.assets)} />
          <Stat label="You owe" value={money(total.debts)} />
        </div>
      </Card>
      <Card>
        <h2 className="text-xl text-foreground">Your progress</h2>
        <p className="text-sm text-muted-foreground">Save your total every month or two to see which way it&apos;s heading.</p>
        <button
          type="button"
          disabled={!today || (total.assets === 0 && total.debts === 0)}
          onClick={() => today && setHistory(addSnapshot(history, { date: today, ...total }))}
          className="mt-3 flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-40"
        >
          {history.some((h) => h.date === today) ? "Update today's total" : "Save today's total"}
        </button>
        {history.length >= 2 && (
          <CalcChart
            chart={{
              kind: "line",
              title: "Net worth over time",
              labels: history.map((h) =>
                new Date(`${h.date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" }),
              ),
              series: [{ label: "Net worth", values: history.map((h) => h.net) }],
            }}
            money={money}
            currency={currency}
          />
        )}
        {history.length > 0 && (
          <ul className="mt-3 divide-y divide-border text-sm">
            {[...history]
              .reverse()
              .slice(0, 6)
              .map((h, i, arr) => {
                const prev = arr[i + 1];
                const change = prev ? h.net - prev.net : null;
                return (
                  <li key={h.date} className="flex items-center justify-between py-2">
                    <span className="text-muted-foreground">
                      {new Date(`${h.date}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <span className="flex items-center gap-2">
                      {change !== null && change !== 0 && (
                        <span className={change > 0 ? "text-[var(--bloom-sage-text)]" : "text-[var(--bloom-alert)]"}>
                          {change > 0 ? "up " : "down "}
                          {money(Math.abs(change))}
                        </span>
                      )}
                      <span className="font-semibold text-foreground">{money(h.net)}</span>
                      <button
                        type="button"
                        onClick={() => setHistory(history.filter((x) => x.date !== h.date))}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary"
                        aria-label={`Delete the saved total from ${h.date}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </li>
                );
              })}
          </ul>
        )}
      </Card>
      <List
        title="What you own"
        hint="Cash, savings, investments, the value of a car or home."
        rows={assets}
        setRows={setAssets}
        symbol={symbol}
      />
      <List
        title="What you owe"
        hint="Card balances, loans, a mortgage, money owed to family."
        rows={debts}
        setRows={setDebts}
        symbol={symbol}
      />
      <p className="text-xs text-muted-foreground">What you type stays on this device.</p>
    </ToolPage>
  );
}

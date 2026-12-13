import { Plus, Trash2, TrendingUp } from "lucide-react";
import { Card, Field, Stat, ToolPage, money, newId, num, useDeviceState } from "@/components/tools/ToolBits";
import { netWorth } from "@/lib/moneyTools";

interface Row {
  id: string;
  name: string;
  amount: string;
}

function List({ title, hint, rows, setRows }: { title: string; hint: string; rows: Row[]; setRows: (r: Row[]) => void }) {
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
              <Field label="Amount" prefix="$" value={r.amount} onChange={(v) => update(r.id, { amount: v })} />
            </div>
            <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary" aria-label={`Remove ${r.name || "line"}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows([...rows, { id: newId(), name: "", amount: "" }])} className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary">
        <Plus className="h-4 w-4" /> Add a line
      </button>
    </Card>
  );
}

export default function NetWorthPage() {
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
      <List title="What you own" hint="Cash, savings, investments, the value of a car or home." rows={assets} setRows={setAssets} />
      <List title="What you owe" hint="Card balances, loans, a mortgage, money owed to family." rows={debts} setRows={setDebts} />
      <p className="text-xs text-muted-foreground">What you type stays on this device.</p>
    </ToolPage>
  );
}

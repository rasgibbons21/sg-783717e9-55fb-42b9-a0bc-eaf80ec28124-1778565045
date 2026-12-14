import { useMemo } from "react";
import { CreditCard, Plus, Trash2 } from "lucide-react";
import { Card, Field, Stat, ToolPage, newId, num, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { describeMonths, planDebtPayoff, type PayoffMethod } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

interface Row {
  id: string;
  name: string;
  balance: string;
  apr: string;
  min: string;
}

const blank = (): Row => ({ id: newId(), name: "", balance: "", apr: "", min: "" });

export default function DebtPayoffPage() {
  const { money, symbol } = useCurrency();
  const [rows, setRows] = useDeviceState<Row[]>("sbw-debts", [blank()]);
  const [extra, setExtra] = useDeviceState("sbw-debts-extra", "");
  const [method, setMethod] = useDeviceState<PayoffMethod>("sbw-debts-method", "avalanche");

  const update = (id: string, patch: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const filled = rows.filter((r) => num(r.balance) > 0);

  const result = useMemo(() => {
    if (filled.length === 0) return null;
    const debts = filled.map((r, i) => ({
      name: r.name.trim() || `Debt ${i + 1}`,
      balance: num(r.balance),
      apr: num(r.apr),
      minPayment: num(r.min),
    }));
    return planDebtPayoff(debts, num(extra), method);
  }, [filled, extra, method]);

  return (
    <ToolPage
      withCurrency
      title="Debt payoff"
      intro="List what you owe. See when you could be debt-free and how much the interest costs."
      seo="A free debt payoff planner: avalanche or snowball, months to debt-free and total interest."
      icon={CreditCard}
      tint="butter"
    >
      {rows.map((r, i) => (
        <Card key={r.id}>
          <div className="flex items-center justify-between">
            <p className="font-semibold text-foreground">Debt {i + 1}</p>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => setRows(rows.filter((x) => x.id !== r.id))}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary"
                aria-label={`Remove debt ${i + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Field label="Name" value={r.name} onChange={(v) => update(r.id, { name: v })} text />
            </div>
            <Field label="Balance" prefix={symbol} value={r.balance} onChange={(v) => update(r.id, { balance: v })} />
            <Field label="Yearly interest rate" suffix="%" value={r.apr} onChange={(v) => update(r.id, { apr: v })} />
            <Field label="Minimum payment" prefix={symbol} value={r.min} onChange={(v) => update(r.id, { min: v })} hint="Each month" />
          </div>
        </Card>
      ))}

      <button
        type="button"
        onClick={() => setRows([...rows, blank()])}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-dashed border-primary/40 text-sm font-semibold text-primary"
      >
        <Plus className="h-4 w-4" /> Add another debt
      </button>

      <Card>
        <Field label="Extra you can pay each month" prefix={symbol} value={extra} onChange={setExtra} hint="On top of all the minimums." />
        <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payoff order">
          {(
            [
              ["avalanche", "Highest rate first", "Usually costs the least interest."],
              ["snowball", "Smallest balance first", "Quick wins to keep you going."],
            ] as const
          ).map(([id, title, body]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={method === id}
              onClick={() => setMethod(id)}
              className={cn("rounded-2xl border p-3 text-left", method === id ? "border-primary bg-accent" : "border-border")}
            >
              <span className="block text-sm font-semibold text-foreground">{title}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{body}</span>
            </button>
          ))}
        </div>
      </Card>

      {result && (
        <Card className="bg-[var(--tile-butter)]">
          {result.ok ? (
            <>
              <p className="text-lg font-semibold text-foreground">Debt-free in {describeMonths(result.months)}</p>
              <div className="mt-3 grid grid-cols-2 gap-4">
                <Stat label="Interest paid" value={money(result.totalInterest)} tone="bad" />
                <Stat label="Total paid" value={money(result.totalPaid)} />
              </div>
              <ol className="mt-4 space-y-1 text-sm text-foreground">
                {result.order.map((o, i) => (
                  <li key={o.name}>
                    {i + 1}. {o.name} paid off in {describeMonths(o.month)}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="text-base text-foreground">{result.ok === false ? result.error : null}</p>
          )}
        </Card>
      )}
      <p className="text-xs text-muted-foreground">
        What you type stays on this device. Rates are treated as fixed and interest as added monthly.
      </p>
    </ToolPage>
  );
}

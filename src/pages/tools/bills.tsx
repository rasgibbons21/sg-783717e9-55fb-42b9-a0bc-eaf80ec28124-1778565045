import { useEffect, useState } from "react";
import { CalendarCheck, Check, Plus, Trash2 } from "lucide-react";
import { Card, Field, Stat, ToolPage, money, newId, num, useDeviceState } from "@/components/tools/ToolBits";
import { billSummary, dueDateThisMonth, monthKey, type Bill } from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;

export default function BillsPage() {
  const [bills, setBills] = useDeviceState<Bill[]>("sbw-bills", []);
  const [today, setToday] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [day, setDay] = useState("");

  useEffect(() => setToday(new Date()), []);

  const dueDay = Math.round(num(day));
  const canAdd = name.trim() && num(amount) > 0 && dueDay >= 1 && dueDay <= 31;
  const add = () => {
    if (!canAdd) return;
    setBills([...bills, { id: newId(), name: name.trim(), amount: num(amount), dueDay }]);
    setName("");
    setAmount("");
    setDay("");
  };

  if (!today) return null;
  const month = monthKey(today);
  const summary = billSummary(bills, today);
  const sorted = [...bills].sort((a, b) => a.dueDay - b.dueDay);
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <ToolPage
      title="Bill tracker"
      intro="List your monthly bills once. Each month, tick them off as you pay."
      seo="A free monthly bill tracker: what's due next, what's overdue and what's left to pay."
      icon={CalendarCheck}
      tint="mint"
    >
      {bills.length > 0 && (
        <Card className="bg-[var(--tile-mint)]">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Left to pay this month" value={money(summary.leftToPay)} />
            <Stat label="Bills each month" value={money(summary.total)} />
          </div>
          <p className="mt-3 text-base text-foreground">
            {summary.overdue.length > 0
              ? `${summary.overdue.map((b) => b.name).join(", ")} ${summary.overdue.length === 1 ? "was" : "were"} due earlier this month.`
              : summary.next
                ? `Next up: ${summary.next.name}, ${money(summary.next.amount)} on the ${ordinal(dueDateThisMonth(summary.next, today).getDate())}.`
                : "Everything is paid for this month."}
          </p>
        </Card>
      )}

      {sorted.length > 0 && (
        <Card>
          <ul className="divide-y divide-border">
            {sorted.map((b) => {
              const paid = b.paidMonth === month;
              const late = !paid && dueDateThisMonth(b, today) < dayStart;
              return (
                <li key={b.id} className="flex items-center gap-3 py-3">
                  <button
                    type="button"
                    onClick={() => setBills(bills.map((x) => (x.id === b.id ? { ...x, paidMonth: paid ? undefined : month } : x)))}
                    className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2", paid ? "border-[var(--bloom-sage)] bg-[var(--bloom-sage)] text-white" : "border-border")}
                    aria-label={paid ? `Mark ${b.name} unpaid` : `Mark ${b.name} paid`}
                  >
                    {paid && <Check className="h-4 w-4" />}
                  </button>
                  <div className="flex-1">
                    <p className={cn("font-semibold text-foreground", paid && "line-through opacity-60")}>{b.name}</p>
                    <p className={cn("text-sm", late ? "text-[var(--bloom-alert)]" : "text-muted-foreground")}>
                      Due the {ordinal(b.dueDay)}
                      {late ? ", past due" : ""}
                    </p>
                  </div>
                  <p className="font-semibold text-foreground">{money(b.amount)}</p>
                  <button type="button" onClick={() => setBills(bills.filter((x) => x.id !== b.id))} className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary" aria-label={`Delete ${b.name}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card>
        <h2 className="text-xl text-foreground">Add a bill</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Field label="Name" value={name} onChange={setName} text />
          </div>
          <Field label="Amount" prefix="$" value={amount} onChange={setAmount} />
          <Field label="Due day of the month" value={day} onChange={setDay} hint="1 to 31" />
        </div>
        <button type="button" disabled={!canAdd} onClick={add} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-40">
          <Plus className="h-4 w-4" /> Add bill
        </button>
      </Card>
      <p className="text-xs text-muted-foreground">Your bills stay on this device. Ticks reset each new month.</p>
    </ToolPage>
  );
}

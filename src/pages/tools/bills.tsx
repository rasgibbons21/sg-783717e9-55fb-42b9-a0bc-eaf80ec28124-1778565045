import { useEffect, useState } from "react";
import { CalendarCheck, Check, Plus, Trash2 } from "lucide-react";
import { Card, Field, Stat, ToolPage, newId, num, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import {
  BILL_CATEGORIES,
  billSummary,
  dueDateThisMonth,
  dueThisMonth,
  monthKey,
  nextDueDate,
  type Bill,
  type BillCategory,
} from "@/lib/moneyTools";
import { cn } from "@/lib/utils";

const ordinal = (n: number) =>
  `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const select = "mt-1 h-11 w-full rounded-xl border border-border bg-card px-3 text-base text-foreground";

export default function BillsPage() {
  const { money, symbol } = useCurrency();
  const [bills, setBills] = useDeviceState<Bill[]>("sbw-bills", []);
  const [today, setToday] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [day, setDay] = useState("");
  const [frequency, setFrequency] = useState<"monthly" | "yearly">("monthly");
  const [dueMonth, setDueMonth] = useState("1");
  const [category, setCategory] = useState<BillCategory>("Other");

  useEffect(() => setToday(new Date()), []);

  const dueDay = Math.round(num(day));
  const canAdd = name.trim() && num(amount) > 0 && dueDay >= 1 && dueDay <= 31;
  const add = () => {
    if (!canAdd) return;
    const bill: Bill = {
      id: newId(),
      name: name.trim().slice(0, 40),
      amount: num(amount),
      dueDay,
      category,
      ...(frequency === "yearly" ? { frequency, dueMonth: Number(dueMonth) } : {}),
    };
    setBills([...bills, bill]);
    setName("");
    setAmount("");
    setDay("");
  };

  if (!today) return null;
  const month = monthKey(today);
  const summary = billSummary(bills, today);
  const thisMonth = bills.filter((b) => dueThisMonth(b, today)).sort((a, b) => a.dueDay - b.dueDay);
  const later = bills
    .filter((b) => !dueThisMonth(b, today))
    .sort((a, b) => nextDueDate(a, today).getTime() - nextDueDate(b, today).getTime());
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const byCategory = BILL_CATEGORIES.map((c) => ({
    c,
    total: bills
      .filter((b) => (b.category ?? "Other") === c)
      .reduce((s, b) => s + (b.frequency === "yearly" ? b.amount / 12 : b.amount), 0),
  })).filter((x) => x.total > 0);

  return (
    <ToolPage
      withCurrency
      title="Bill tracker"
      intro="List your bills once, monthly or yearly. Each month, tick them off as you pay."
      seo="A free bill tracker: what's due next, what's overdue, yearly bills and what to set aside."
      icon={CalendarCheck}
      tint="mint"
    >
      {bills.length > 0 && (
        <Card className="bg-[var(--tile-mint)]">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Left to pay this month" value={money(summary.leftToPay)} />
            <Stat label="Bills each month" value={money(summary.total)} />
            {summary.setAside > 0 && <Stat label="Set aside for yearly bills" value={`${money(summary.setAside)} a month`} />}
          </div>
          <p className="mt-3 text-base text-foreground">
            {summary.overdue.length > 0
              ? `${summary.overdue.map((b) => b.name).join(", ")} ${summary.overdue.length === 1 ? "was" : "were"} due earlier this month.`
              : summary.next
                ? `Next up: ${summary.next.name}, ${money(summary.next.amount)} on the ${ordinal(dueDateThisMonth(summary.next, today).getDate())}.`
                : "Everything is paid for this month."}
          </p>
          {summary.dueSoon.length > 1 && (
            <p className="mt-1 text-sm text-foreground/80">{summary.dueSoon.length} bills are due in the next 7 days.</p>
          )}
        </Card>
      )}

      {thisMonth.length > 0 && (
        <Card>
          <h2 className="text-xl text-foreground">This month</h2>
          <ul className="mt-1 divide-y divide-border">
            {thisMonth.map((b) => {
              const paid = b.paidMonth === month;
              const late = !paid && dueDateThisMonth(b, today) < dayStart;
              return (
                <li key={b.id} className="flex items-center gap-3 py-3">
                  <button
                    type="button"
                    onClick={() => setBills(bills.map((x) => (x.id === b.id ? { ...x, paidMonth: paid ? undefined : month } : x)))}
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                      paid ? "border-[var(--bloom-sage)] bg-[var(--bloom-sage)] text-white" : "border-border",
                    )}
                    aria-label={paid ? `Mark ${b.name} unpaid` : `Mark ${b.name} paid`}
                  >
                    {paid && <Check className="h-4 w-4" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={cn("font-semibold text-foreground", paid && "line-through opacity-60")}>{b.name}</p>
                    <p className={cn("text-sm", late ? "text-[var(--bloom-alert)]" : "text-muted-foreground")}>
                      Due the {ordinal(dueDateThisMonth(b, today).getDate())}
                      {late ? ", past due" : ""}
                      {b.frequency === "yearly" ? " · yearly" : ""}
                      {b.category && b.category !== "Other" ? ` · ${b.category}` : ""}
                    </p>
                  </div>
                  <p className="font-semibold text-foreground">{money(b.amount)}</p>
                  <button
                    type="button"
                    onClick={() => setBills(bills.filter((x) => x.id !== b.id))}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary"
                    aria-label={`Delete ${b.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {later.length > 0 && (
        <Card>
          <h2 className="text-xl text-foreground">Yearly bills coming up</h2>
          <ul className="mt-1 divide-y divide-border">
            {later.map((b) => (
              <li key={b.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">{b.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Due {nextDueDate(b, today).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })} · put aside{" "}
                    {money(Math.ceil((b.amount / 12) * 100) / 100)} a month
                  </p>
                </div>
                <p className="font-semibold text-foreground">{money(b.amount)}</p>
                <button
                  type="button"
                  onClick={() => setBills(bills.filter((x) => x.id !== b.id))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary"
                  aria-label={`Delete ${b.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {byCategory.length > 1 && (
        <Card>
          <h2 className="text-xl text-foreground">By type, each month</h2>
          <ul className="mt-2 space-y-2">
            {byCategory.map(({ c, total }) => (
              <li key={c}>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{c}</span>
                  <span className="font-semibold text-foreground">{money(Math.round(total * 100) / 100)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-[var(--bloom-sage)]"
                    style={{ width: `${Math.round((total / summary.total) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <h2 className="text-xl text-foreground">Add a bill</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Field label="Name" value={name} onChange={setName} text />
          </div>
          <Field label="Amount" prefix={symbol} value={amount} onChange={setAmount} />
          <Field label="Due day of the month" value={day} onChange={setDay} hint="1 to 31" />
          <fieldset className="col-span-2">
            <legend className="text-sm font-medium text-foreground">How often</legend>
            <div className="mt-1 grid grid-cols-2 gap-2" role="radiogroup">
              {(["monthly", "yearly"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={frequency === f}
                  onClick={() => setFrequency(f)}
                  className={cn(
                    "h-10 rounded-full border text-sm font-semibold",
                    frequency === f ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground",
                  )}
                >
                  {f === "monthly" ? "Every month" : "Once a year"}
                </button>
              ))}
            </div>
          </fieldset>
          {frequency === "yearly" && (
            <label className="col-span-2 block text-sm font-medium text-foreground">
              Month it&apos;s due
              <select value={dueMonth} onChange={(e) => setDueMonth(e.target.value)} className={select}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={String(i + 1)}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="col-span-2 block text-sm font-medium text-foreground">
            Type
            <select value={category} onChange={(e) => setCategory(e.target.value as BillCategory)} className={select}>
              {BILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          disabled={!canAdd}
          onClick={add}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> Add bill
        </button>
      </Card>
      <p className="text-xs text-muted-foreground">Your bills stay on this device. Ticks reset each new month.</p>
    </ToolPage>
  );
}

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Trash2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, totalsFor, type BusinessEntry, type EntryType } from "@/lib/business/expenses";
import { downloadCsv, useDeviceState } from "@/lib/business/localStore";

const money = (n: number) => n.toLocaleString(undefined, { style: "currency", currency: "USD" });
const today = () => new Date().toISOString().slice(0, 10);

export default function BusinessExpensesPage() {
  const { userId } = useSubscription();
  const [entries, setEntries] = useDeviceState<BusinessEntry[]>(`sbw-business-entries-${userId ?? "guest"}`, []);
  const [period, setPeriod] = useState(today().slice(0, 7));
  const [type, setType] = useState<EntryType>("expense");
  const [form, setForm] = useState({ date: today(), category: EXPENSE_CATEGORIES[0], description: "", amount: "" });
  const [error, setError] = useState("");

  const totals = useMemo(() => totalsFor(entries, period), [entries, period]);
  const shown = useMemo(() => entries.filter((e) => e.date.startsWith(period)).sort((a, b) => b.date.localeCompare(a.date)), [entries, period]);
  const cats = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function add(ev: React.FormEvent) {
    ev.preventDefault();
    const amount = Number(form.amount.replace(/,/g, ""));
    if (!(amount > 0)) return setError("Enter an amount above zero.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return setError("Choose a date.");
    setError("");
    setEntries((list) => [...list, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: form.date, type, category: form.category, description: form.description.trim().slice(0, 200), amount: Math.round(amount * 100) / 100 }]);
    setForm((f) => ({ ...f, description: "", amount: "" }));
  }

  return (
    <>
      <SEO title="Business expense tracker" description="Log what your side business spends and earns. Saved on your device." />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <Link href="/income-academy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Income Academy
          </Link>
          <h1 className="mt-3 font-serif text-3xl font-semibold">Business expense tracker</h1>
          <p className="text-muted-foreground">Keep your side business money in one place, separate from your personal budget.</p>

          <form onSubmit={add} className="mt-5 space-y-3 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
            <div className="flex gap-2" role="group" aria-label="Entry type">
              {(["expense", "income"] as EntryType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => {
                    setType(t);
                    setForm((f) => ({ ...f, category: (t === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES)[0] }));
                  }}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold ${type === t ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
                >
                  {t === "expense" ? "Money out" : "Money in"}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Date
                <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal" />
              </label>
              <label className="text-sm font-semibold">
                Amount ($)
                <input inputMode="decimal" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value.replace(/[^0-9.,]/g, "") }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal" />
              </label>
              <label className="text-sm font-semibold">
                Category
                <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal">
                  {cats.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold">
                What was it?
                <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Canva Pro, one month" className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal" />
              </label>
            </div>
            {error && (
              <p role="alert" className="text-sm text-rose-700">
                {error}
              </p>
            )}
            <button type="submit" className="w-full rounded-full bg-primary py-2.5 font-semibold text-primary-foreground">
              Add entry
            </button>
          </form>

          <section className="mt-6" aria-labelledby="summary">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="summary" className="font-serif text-xl font-semibold">
                Summary
              </h2>
              <label className="text-sm">
                <span className="sr-only">Period</span>
                <select value={period.length === 4 ? "year" : period === "" ? "all" : "month"} onChange={(e) => setPeriod(e.target.value === "all" ? "" : e.target.value === "year" ? today().slice(0, 4) : today().slice(0, 7))} className="rounded-full border border-border bg-card px-3 py-1.5">
                  <option value="month">This month</option>
                  <option value="year">This year</option>
                  <option value="all">All time</option>
                </select>
              </label>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)]">
                <dt className="text-xs text-muted-foreground">Money in</dt>
                <dd className="font-semibold">{money(totals.income)}</dd>
              </div>
              <div className="rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)]">
                <dt className="text-xs text-muted-foreground">Money out</dt>
                <dd className="font-semibold">{money(totals.expenses)}</dd>
              </div>
              <div className="rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)]">
                <dt className="text-xs text-muted-foreground">Difference</dt>
                <dd className={`font-semibold ${totals.net < 0 ? "text-rose-700" : ""}`}>{money(totals.net)}</dd>
              </div>
            </dl>
            {totals.byCategory.length > 0 && (
              <ul className="mt-3 divide-y divide-border rounded-2xl bg-card text-sm">
                {totals.byCategory.map((c) => (
                  <li key={`${c.type}-${c.category}`} className="flex justify-between p-3">
                    <span>
                      {c.category} <span className="text-xs text-muted-foreground">({c.type === "income" ? "in" : "out"})</span>
                    </span>
                    <span className="font-semibold">{money(c.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-6" aria-labelledby="entries">
            <div className="flex items-center justify-between">
              <h2 id="entries" className="font-serif text-xl font-semibold">
                Entries
              </h2>
              {entries.length > 0 && (
                <button
                  type="button"
                  onClick={() => downloadCsv("business-entries.csv", [["Date", "Type", "Category", "Description", "Amount"], ...[...entries].sort((a, b) => a.date.localeCompare(b.date)).map((e) => [e.date, e.type, e.category, e.description, e.amount.toFixed(2)])])}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1.5 text-sm font-semibold text-primary"
                >
                  <Download className="h-4 w-4" aria-hidden /> Export CSV
                </button>
              )}
            </div>
            {shown.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground">No entries for this period yet. Add your first one above.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {shown.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-card p-3 text-sm shadow-[var(--bloom-shadow)]">
                    <span className="w-20 shrink-0 text-xs text-muted-foreground">{e.date}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{e.description || e.category}</span>
                      <span className="block text-xs text-muted-foreground">{e.category}</span>
                    </span>
                    <span className={`font-semibold ${e.type === "income" ? "text-emerald-700" : ""}`}>
                      {e.type === "income" ? "+" : "−"}
                      {money(e.amount)}
                    </span>
                    <button type="button" aria-label={`Delete ${e.description || e.category} on ${e.date}`} onClick={() => setEntries((list) => list.filter((x) => x.id !== e.id))} className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary">
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="mt-6">
            <PansySays pose="calculator">Keep receipts for business costs. If you&apos;re not sure what you can claim for tax, ask a local tax adviser.</PansySays>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Saved on this device. Export a CSV now and then as a backup.</p>
        </div>
      </Layout>
    </>
  );
}

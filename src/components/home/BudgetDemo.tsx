import { useState } from "react";
import Link from "next/link";
import { T } from "@/i18n";

const EXAMPLE_INCOME = 2000;
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** A hands-on budgeting example with made-up numbers. Nothing here is saved or sent anywhere. */
export function BudgetDemo() {
  const [bills, setBills] = useState(1100);
  const [savePct, setSavePct] = useState(10);
  const save = Math.round((EXAMPLE_INCOME * savePct) / 100);
  const left = EXAMPLE_INCOME - bills - save;
  const over = left < 0;
  const parts = [
    { label: "Savings first", value: save, colour: "#7FAE78" },
    { label: "Bills", value: bills, colour: "var(--bloom-soft-plum)" },
    { label: "Left to spend", value: Math.max(0, left), colour: "#F4B6C6" },
  ];

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-card p-5 text-left shadow-[var(--bloom-shadow)]">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T>Example numbers only</T></p>
      <p className="mt-1 font-serif text-2xl text-foreground"><T>A month on</T> {money(EXAMPLE_INCOME)} <T>of income</T></p>
      <label className="mt-4 block text-sm text-foreground">
        <T>Bills:</T> <strong>{money(bills)}</strong>
        <input
          type="range"
          min={400}
          max={1900}
          step={50}
          value={bills}
          onChange={(e) => setBills(Number(e.target.value))}
          className="mt-2 w-full accent-[var(--bloom-plum)]"
        />
      </label>
      <label className="mt-3 block text-sm text-foreground">
        <T>Save first:</T> <strong><T>{savePct}</T>%</strong> ({money(save)})
        <input
          type="range"
          min={0}
          max={30}
          step={1}
          value={savePct}
          onChange={(e) => setSavePct(Number(e.target.value))}
          className="mt-2 w-full accent-[var(--bloom-plum)]"
        />
      </label>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-secondary" aria-hidden>
        {parts.map((p) => (
          <span key={p.label} style={{ width: `${(p.value / EXAMPLE_INCOME) * 100}%`, background: p.colour }} />
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        {parts.map((p) => (
          <div key={p.label}>
            <dt className="text-muted-foreground"><T>{p.label}</T></dt>
            <dd className="font-semibold text-foreground">{money(p.value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {over
          ? <T values={{ amount: money(-left) }}>{"In this example the plan is {amount} short. Pansy would help you trim a bill or save a little less for now, and that's okay."}</T>
          : left < 150
            ? <T>Tight but workable. Small, steady savings still add up.</T>
            : <T>Nice. Saving first means the money is set aside before spending starts.</T>}
      </p>
      <Link
        href="/onboarding"
        className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-primary underline underline-offset-4"
      >
        <T>Build my own budget with Pansy</T>
      </Link>
    </div>
  );
}

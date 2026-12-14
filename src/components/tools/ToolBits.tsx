import { ReactNode, useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { TINT_BG, type Tint } from "@/config/homeBlocks";
import { CURRENCIES } from "@/lib/calculators/currency";
import { useCurrency } from "@/components/tools/useCurrency";

export const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

/** Reads a typed amount; blank or bad input reads as 0. */
export const num = (v: string) => {
  const n = Number(v.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** State that is kept in this browser only, so nothing leaves the device. */
export function useDeviceState<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      // A bad saved value is ignored and replaced on the next change.
    }
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or blocked; the tool still works for this visit.
    }
  }, [key, value, loaded]);
  return [value, setValue];
}

export const newId = () => Math.random().toString(36).slice(2, 10);

export function ToolPage({
  title,
  intro,
  seo,
  icon: Icon,
  tint,
  children,
  withCurrency,
}: {
  title: string;
  intro: string;
  seo: string;
  icon: LucideIcon;
  tint: Tint;
  children: ReactNode;
  withCurrency?: boolean;
}) {
  return (
    <>
      <SEO title={`${title} - She Blooms Wealth`} description={seo} />
      <Layout>
        <div className="mx-auto max-w-xl px-4 py-6">
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl" style={{ background: TINT_BG[tint] }}>
              <Icon className="h-7 w-7 text-foreground" strokeWidth={1.75} />
            </span>
            <h1 className="text-3xl leading-tight text-foreground">{title}</h1>
          </div>
          <p className="mt-2 text-base text-muted-foreground">{intro}</p>
          {withCurrency && <CurrencyPicker className="mt-3" />}
          <div className="mt-5 space-y-4">{children}</div>
          <p className="mt-6 text-xs text-muted-foreground">
            These numbers are simple estimates for learning and planning, not financial advice.
          </p>
        </div>
      </Layout>
    </>
  );
}

export function Field({
  label,
  value,
  onChange,
  hint,
  prefix,
  suffix,
  text,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  prefix?: string;
  suffix?: string;
  text?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="mt-1 flex h-11 items-center rounded-xl border border-border bg-card px-3 focus-within:border-primary">
        {prefix && <span className="mr-1 text-muted-foreground">{prefix}</span>}
        <input
          inputMode={text ? "text" : "decimal"}
          value={value}
          onChange={(e) => onChange(text ? e.target.value : e.target.value.replace(/[^0-9.]/g, ""))}
          className="h-full w-full bg-transparent text-base text-foreground outline-none"
        />
        {suffix && <span className="ml-1 text-muted-foreground">{suffix}</span>}
      </span>
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] ${className}`}>{children}</section>;
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={`mt-0.5 text-xl font-semibold ${tone === "good" ? "text-[var(--bloom-sage-text)]" : tone === "bad" ? "text-[var(--bloom-alert)]" : "text-foreground"}`}
      >
        {value}
      </p>
    </div>
  );
}

/** Picks the currency used across the money tools and calculators. */
export function CurrencyPicker({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <label className={`flex items-center gap-2 text-sm text-foreground ${className}`}>
      <span className="font-medium">Currency</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="h-9 rounded-full border border-border bg-card px-3 text-sm text-foreground"
      >
        {!CURRENCIES.some((c) => c.code === currency) && <option value={currency}>{currency}</option>}
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code}, {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}

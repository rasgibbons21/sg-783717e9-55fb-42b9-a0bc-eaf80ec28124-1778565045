import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Bookmark, Check, MessageCircleHeart, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { PansyPose } from "@/components/brand/PansyPose";
import { CurrencyPicker, useDeviceState } from "@/components/tools/ToolBits";
import { useCurrency } from "@/components/tools/useCurrency";
import { CalcChart } from "@/components/calculators/CalcChart";
import { TINT_BG } from "@/config/homeBlocks";
import { CALC_BY_ID } from "@/lib/calculators/calcs";
import { CALC_INFO_BY_ID, EDUCATION_NOTE, PROJECTION_NOTE, pansyPoseFor } from "@/lib/calculators/catalog";
import {
  describeMonths,
  initialInputs,
  isShown,
  runCalc,
  type CalcField,
  type DebtRow,
  type RawInputs,
  type Stat,
} from "@/lib/calculators/engine";
import { SAVED_KEY, addSaved, readSaved, type SavedResult } from "@/lib/calculators/saved";
import { cn } from "@/lib/utils";

const EMPTY_DEBT: DebtRow = { name: "", balance: "", apr: "", minPayment: "" };
const SUFFIX: Partial<Record<CalcField["kind"], string>> = {
  percent: "%",
  rate: "% a year",
  years: "years",
  months: "months",
  age: "years old",
};

function hasContent(v: RawInputs[string] | undefined) {
  if (Array.isArray(v)) return v.some((r) => Object.values(r).some((x) => x.trim() !== ""));
  return typeof v === "string" && v.trim() !== "";
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

function NumberBox({
  id,
  value,
  onChange,
  prefix,
  suffix,
  signed,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
  signed?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <span
      className={cn(
        "mt-1 flex h-11 items-center rounded-xl border bg-card px-3 focus-within:border-primary",
        invalid ? "border-[var(--bloom-alert)]" : "border-border",
      )}
    >
      {prefix && <span className="mr-1 text-muted-foreground">{prefix}</span>}
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value.replace(signed ? /[^0-9.,\-]/g : /[^0-9.,]/g, ""))}
        className="h-full w-full min-w-0 bg-transparent text-base text-foreground outline-none"
      />
      {suffix && <span className="ml-1 shrink-0 text-sm text-muted-foreground">{suffix}</span>}
    </span>
  );
}

function DebtList({
  rows,
  onChange,
  symbol,
  error,
}: {
  rows: DebtRow[];
  onChange: (r: DebtRow[]) => void;
  symbol: string;
  error?: string;
}) {
  const set = (i: number, patch: Partial<DebtRow>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={i} className="rounded-2xl border border-border p-3">
          <div className="flex items-center gap-2">
            <label className="flex-1">
              <span className="sr-only">Debt {i + 1} name</span>
              <input
                value={r.name}
                onChange={(e) => set(i, { name: e.target.value.slice(0, 40) })}
                placeholder={`Debt ${i + 1}, such as a credit card`}
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-base text-foreground outline-none focus:border-primary"
              />
            </label>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(rows.filter((_, j) => j !== i))}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary"
                aria-label={`Remove ${r.name || `debt ${i + 1}`}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                ["balance", "Balance", symbol, undefined],
                ["apr", "Rate", undefined, "%"],
                ["minPayment", "Minimum", symbol, undefined],
              ] as const
            ).map(([key, label, prefix, suffix]) => (
              <label key={key} className="block text-xs font-medium text-foreground">
                {label}
                <NumberBox id={`debt-${i}-${key}`} value={r[key]} onChange={(v) => set(i, { [key]: v })} prefix={prefix} suffix={suffix} />
              </label>
            ))}
          </div>
        </div>
      ))}
      {rows.length < 10 && (
        <button
          type="button"
          onClick={() => onChange([...rows, EMPTY_DEBT])}
          className="flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <Plus className="h-4 w-4" /> Add another debt
        </button>
      )}
      {error && <p className="text-sm text-[var(--bloom-alert)]">{error}</p>}
    </div>
  );
}

export function CalculatorView({ id }: { id: string }) {
  const def = CALC_BY_ID[id];
  const info = CALC_INFO_BY_ID[id];
  const router = useRouter();
  const { currency, setCurrency, money, symbol } = useCurrency();
  const fresh = useMemo(() => initialInputs(def), [def]);
  const [raw, setRaw] = useDeviceState<RawInputs>(`sbw-calc-${id}`, fresh);
  const [savedList, setSavedList] = useDeviceState<SavedResult[]>(SAVED_KEY, []);
  const [justSaved, setJustSaved] = useState(false);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => setToday(new Date()), []);

  // Opening a saved result puts its inputs back.
  useEffect(() => {
    const savedId = typeof router.query.saved === "string" ? router.query.saved : null;
    if (!savedId) return;
    const hit = readSaved(savedList).find((s) => s.id === savedId && s.calcId === id);
    if (hit) {
      setRaw({ ...fresh, ...hit.inputs });
      if (hit.currency !== currency) setCurrency(hit.currency);
      void router.replace(`/tools/calculators/${id}`, undefined, { shallow: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.saved, savedList.length]);

  const inputs: RawInputs = { ...fresh, ...raw };
  const set = (key: string, value: RawInputs[string]) => {
    setJustSaved(false);
    setRaw({ ...inputs, [key]: value });
  };
  const out = today ? runCalc(def, inputs, { money, today }) : null;
  const shown = def.fields.filter((f) => isShown(f, inputs));
  const errors: Record<string, string> = out && "errors" in out ? out.errors : {};
  const visibleErrors: Record<string, string> = Object.fromEntries(Object.entries(errors).filter(([k]) => hasContent(inputs[k])));
  const missing = shown.filter((f) => errors[f.key] && !visibleErrors[f.key]);

  const fmtStat = (s: Stat) => {
    if (s.format === "money") return money(Number(s.value));
    if (s.format === "percent") return `${s.value}%`;
    if (s.format === "months") return describeMonths(Number(s.value));
    if (s.format === "date") return formatDate(String(s.value));
    if (s.format === "number") return Number(s.value).toLocaleString("en-US", { maximumFractionDigits: 2 });
    return String(s.value);
  };

  const save = () => {
    if (!out || "errors" in out) return;
    setSavedList(
      addSaved(readSaved(savedList), {
        id: Math.random().toString(36).slice(2, 10),
        calcId: id,
        at: new Date().toISOString(),
        currency,
        headline: out.headline,
        inputs,
      }),
    );
    setJustSaved(true);
  };

  const ask = `/ask-pansy?q=${encodeURIComponent(info.askPansy)}`;

  return (
    <>
      <SEO title={`${info.title} calculator - She Blooms Wealth`} description={`${info.blurb} A free calculator from She Blooms Wealth.`} />
      <Layout>
        <div className="mx-auto max-w-xl px-4 py-6">
          <Link href="/tools/calculators" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All calculators
          </Link>

          <header className="relative mt-3 overflow-hidden rounded-3xl p-5" style={{ background: TINT_BG[info.tint] }}>
            <div className="flex items-center gap-4">
              <BloomIcon name={info.icon} size={72} className="drop-shadow-sm" />
              <div className="min-w-0">
                <h1 className="text-[1.75rem] leading-tight text-foreground">{info.title}</h1>
                <p className="mt-1 text-sm text-foreground/80">{info.blurb}</p>
              </div>
            </div>
            <CurrencyPicker className="mt-4" />
          </header>

          <section className="mt-4 space-y-4 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]" aria-label="Your numbers">
            {shown.map((f) => {
              const err = visibleErrors[f.key];
              const errId = err ? `err-${f.key}` : undefined;
              if (f.kind === "debts") {
                const rows = Array.isArray(inputs[f.key]) ? (inputs[f.key] as DebtRow[]) : [EMPTY_DEBT];
                return (
                  <fieldset key={f.key}>
                    <legend className="text-sm font-medium text-foreground">{f.label}</legend>
                    {f.hint && <p className="mb-2 text-xs text-muted-foreground">{f.hint}</p>}
                    <DebtList rows={rows} onChange={(r) => set(f.key, r)} symbol={symbol} error={err} />
                  </fieldset>
                );
              }
              if (f.kind === "choice") {
                const long = (f.options ?? []).some((o) => o.label.length > 12);
                return (
                  <fieldset key={f.key}>
                    <legend className="text-sm font-medium text-foreground">{f.label}</legend>
                    <div className={cn("mt-1 grid gap-2", long ? "grid-cols-1" : "grid-cols-4")} role="radiogroup">
                      {f.options?.map((o) => {
                        const on = inputs[f.key] === o.value;
                        return (
                          <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => set(f.key, o.value)}
                            className={cn(
                              "min-h-10 rounded-full border px-3 text-sm font-semibold",
                              long && "text-left",
                              on ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground",
                            )}
                          >
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              }
              return (
                <label key={f.key} htmlFor={`f-${f.key}`} className="block">
                  <span className="text-sm font-medium text-foreground">
                    {f.label}
                    {f.optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
                  </span>
                  <NumberBox
                    id={`f-${f.key}`}
                    value={String(inputs[f.key] ?? "")}
                    onChange={(v) => set(f.key, v)}
                    prefix={f.kind === "money" ? symbol : undefined}
                    suffix={SUFFIX[f.kind]}
                    signed={f.kind === "number"}
                    invalid={!!err}
                    describedBy={errId}
                  />
                  {err ? (
                    <span id={errId} className="mt-1 block text-xs text-[var(--bloom-alert)]">
                      {err}
                    </span>
                  ) : (
                    f.hint && <span className="mt-1 block text-xs text-muted-foreground">{f.hint}</span>
                  )}
                </label>
              );
            })}
            <button
              type="button"
              onClick={() => setRaw(fresh)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
            </button>
          </section>

          <section
            className={cn("mt-4 rounded-3xl p-5 shadow-[var(--bloom-shadow)]", (!out || "errors" in out) && "bg-card")}
            style={out && !("errors" in out) ? { background: TINT_BG[info.tint] } : undefined}
            aria-live="polite"
            aria-label="Your result"
          >
            {!out || "errors" in out ? (
              <p className="text-base text-muted-foreground">
                {missing.length
                  ? `Fill in ${missing.map((f) => f.label.toLowerCase()).join(", ")} to see your result.`
                  : "Check the boxes marked in red."}
              </p>
            ) : (
              <>
                <p
                  className={cn("text-xl font-semibold leading-snug", out.tone === "bad" ? "text-[var(--bloom-alert)]" : "text-foreground")}
                >
                  {out.headline}
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                  {out.stats.map((s) => (
                    <div key={s.label}>
                      <dt className="text-xs uppercase tracking-wide text-foreground/70">{s.label}</dt>
                      <dd
                        className={cn(
                          "mt-0.5 text-lg font-semibold tabular-nums",
                          s.tone === "good"
                            ? "text-[var(--bloom-sage-text)]"
                            : s.tone === "bad"
                              ? "text-[var(--bloom-alert)]"
                              : "text-foreground",
                        )}
                      >
                        {fmtStat(s)}
                      </dd>
                    </div>
                  ))}
                </dl>
                {out.chart && (
                  <div className="mt-2 rounded-2xl bg-card/80 p-3">
                    <CalcChart chart={out.chart} money={money} currency={currency} />
                  </div>
                )}
                {out.notes?.map((note) => (
                  <p key={note} className="mt-3 text-sm text-foreground">
                    {note}
                  </p>
                ))}
                {info.projection && <p className="mt-3 rounded-xl bg-card/80 p-3 text-sm font-medium text-foreground">{PROJECTION_NOTE}</p>}
                <button
                  type="button"
                  onClick={save}
                  disabled={justSaved}
                  className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-70"
                >
                  {justSaved ? <Check className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
                  {justSaved ? "Saved on this device" : "Save this result"}
                </button>
              </>
            )}
          </section>

          <section className="mt-4 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
            <h2 className="text-lg text-foreground">How this works</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {info.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>

          <section className="relative mt-4 flex items-end gap-3 overflow-hidden rounded-3xl bg-[var(--tile-lavender)] p-5 pb-0">
            <div className="flex-1 pb-5">
              <h2 className="text-lg text-foreground">Ask Pansy to explain</h2>
              <p className="mt-1 text-sm text-foreground/80">{info.askPansy}</p>
              <Link
                href={ask}
                className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                <MessageCircleHeart className="h-4 w-4" aria-hidden="true" /> Ask Pansy
              </Link>
              <p className="mt-2 text-xs text-foreground/70">
                Pansy is an AI companion, not a licensed adviser. Your numbers aren&apos;t sent to her.
              </p>
            </div>
            <PansyPose pose={pansyPoseFor(id)} width={110} decorative className="shrink-0" />
          </section>

          <p className="mt-6 text-xs text-muted-foreground">{EDUCATION_NOTE} What you type stays on this device.</p>
        </div>
      </Layout>
    </>
  );
}

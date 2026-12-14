/**
 * The shared shape of every calculator in the library: its inputs, how a typed value is read and checked,
 * and what a result looks like. The maths for each calculator is in calcs.ts. Nothing here is advice.
 */

export type FieldKind = "money" | "percent" | "rate" | "years" | "months" | "age" | "number" | "choice" | "debts";

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface CalcField {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  /** What a fresh calculator starts with. */
  initial?: string;
  /** Blank is allowed and reads as "not given". */
  optional?: boolean;
  options?: ChoiceOption[];
  /** Hide this field unless the choice field named here has one of these values. */
  showWhen?: { key: string; values: string[] };
}

export interface DebtRow {
  name: string;
  balance: string;
  apr: string;
  minPayment: string;
}

export type RawValue = string | DebtRow[];
export type RawInputs = Record<string, RawValue>;

export interface ParsedDebt {
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
}

/** A read value: a number, a choice, a list of debts, or null for a blank optional field. */
export type Value = number | string | ParsedDebt[] | null;
export type Values = Record<string, Value>;

export type StatFormat = "money" | "percent" | "months" | "number" | "text" | "date";

export interface Stat {
  label: string;
  /** Numbers for money, percent, months and number; a string for text; an ISO date for date. */
  value: number | string;
  format: StatFormat;
  tone?: "good" | "bad";
}

export interface ChartSeries {
  label: string;
  values: number[];
}

export interface Chart {
  kind: "line" | "bars";
  title: string;
  /** One label per point (line) or per bar (bars). */
  labels: string[];
  series: ChartSeries[];
  /** Values are money unless this says otherwise. */
  unit?: "money" | "percent" | "count";
}

export interface Formatters {
  money: (n: number) => string;
  /** Today, passed in so results stay the same in tests. */
  today: Date;
}

export type CalcOutput =
  | { ok: true; headline: string; stats: Stat[]; chart?: Chart; notes?: string[]; tone?: "good" | "bad" }
  | { ok: false; errors: Record<string, string> };

export interface CalcDef {
  id: string;
  fields: CalcField[];
  compute: (v: Values, f: Formatters) => CalcOutput;
}

/** One billion: the largest amount any calculator accepts. */
export const MAX_AMOUNT = 1_000_000_000;
export const MAX_DEBTS = 10;

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Reads "1,250.50", "$30" or " 45 " as a number; anything else is null. */
export function readNumber(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/^[^\d.\-]+/, "")
    .replace(/,/g, "")
    .replace(/%$/, "")
    .trim();
  if (cleaned === "" || !/^-?\d*\.?\d+$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

const LIMITS: Record<Exclude<FieldKind, "choice" | "debts">, { min: number; max: number; whole?: boolean; what: string }> = {
  money: { min: 0, max: MAX_AMOUNT, what: "an amount of 0 or more" },
  percent: { min: 0, max: 100, what: "a percent from 0 to 100" },
  rate: { min: 0, max: 50, what: "a yearly rate from 0 to 50" },
  years: { min: 1, max: 80, whole: true, what: "whole years from 1 to 80" },
  months: { min: 1, max: 600, whole: true, what: "whole months from 1 to 600" },
  age: { min: 14, max: 100, whole: true, what: "an age from 14 to 100" },
  number: { min: -MAX_AMOUNT, max: MAX_AMOUNT, what: "a number" },
};

function readOne(field: CalcField, raw: string): { value: Value } | { error: string } {
  if (field.kind === "choice") {
    const ok = field.options?.some((o) => o.value === raw);
    return ok ? { value: raw } : { error: "Pick one of the options." };
  }
  if (raw.trim() === "") return field.optional ? { value: null } : { error: "Fill this in." };
  const n = readNumber(raw);
  const limit = LIMITS[field.kind as keyof typeof LIMITS];
  if (n === null) return { error: `Enter ${limit.what}.` };
  if (n < limit.min || n > limit.max) return { error: `Enter ${limit.what}.` };
  if (limit.whole && !Number.isInteger(n)) return { error: `Enter ${limit.what}.` };
  return { value: n };
}

function readDebts(rows: DebtRow[]): { value: ParsedDebt[] } | { error: string } {
  const filled = rows.filter((r) => [r.name, r.balance, r.apr, r.minPayment].some((x) => x.trim() !== ""));
  if (filled.length === 0) return { error: "Add at least one debt." };
  if (filled.length > MAX_DEBTS) return { error: `Add up to ${MAX_DEBTS} debts.` };
  const out: ParsedDebt[] = [];
  for (let i = 0; i < filled.length; i++) {
    const r = filled[i];
    const name = r.name.trim() || `Debt ${i + 1}`;
    const balance = readNumber(r.balance);
    const apr = readNumber(r.apr);
    const minPayment = readNumber(r.minPayment);
    if (balance === null || balance < 0 || balance > MAX_AMOUNT) return { error: `${name}: enter a balance of 0 or more.` };
    if (apr === null || apr < 0 || apr > 100) return { error: `${name}: enter a yearly rate from 0 to 100.` };
    if (minPayment === null || minPayment <= 0 || minPayment > MAX_AMOUNT) return { error: `${name}: enter a minimum payment above 0.` };
    out.push({ name, balance, apr, minPayment });
  }
  return { value: out };
}

/** Is this field shown for the current choices? */
export function isShown(field: CalcField, raw: RawInputs): boolean {
  if (!field.showWhen) return true;
  const v = raw[field.showWhen.key];
  return typeof v === "string" && field.showWhen.values.includes(v);
}

/** Reads and checks every shown field. Errors are keyed by field. */
export function readInputs(def: CalcDef, raw: RawInputs): { ok: true; values: Values } | { ok: false; errors: Record<string, string> } {
  const values: Values = {};
  const errors: Record<string, string> = {};
  for (const field of def.fields) {
    if (!isShown(field, raw)) {
      values[field.key] = null;
      continue;
    }
    const r = raw[field.key];
    const res = field.kind === "debts" ? readDebts(Array.isArray(r) ? r : []) : readOne(field, typeof r === "string" ? r : "");
    if ("error" in res) errors[field.key] = res.error;
    else values[field.key] = res.value;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, values };
}

/** The starting inputs for a calculator. */
export function initialInputs(def: CalcDef): RawInputs {
  const out: RawInputs = {};
  for (const f of def.fields) {
    if (f.kind === "debts") out[f.key] = [{ name: "", balance: "", apr: "", minPayment: "" }];
    else out[f.key] = f.initial ?? (f.kind === "choice" ? (f.options?.[0]?.value ?? "") : "");
  }
  return out;
}

/** Reads, checks and runs a calculator in one step. */
export function runCalc(def: CalcDef, raw: RawInputs, f: Formatters): CalcOutput {
  const read = readInputs(def, raw);
  if ("errors" in read) return { ok: false, errors: read.errors };
  return def.compute(read.values, f);
}

/** "1 year 3 months" from a month count. */
export function describeMonths(months: number): string {
  if (months <= 0) return "now";
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y} year${y === 1 ? "" : "s"}` : "", m ? `${m} month${m === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ");
}

/** The date a number of whole months after today, as yyyy-mm-dd. */
export function addMonthsIso(today: Date, months: number): string {
  const d = new Date(Date.UTC(today.getFullYear(), today.getMonth() + months, 1));
  return d.toISOString().slice(0, 10);
}

/**
 * The maths behind the calculators (15 money calculators plus the Income Academy's business calculators). Every function is deterministic: the same inputs give the same result.
 * Amounts are in the person's own currency; growth figures are hypothetical and nothing here is advice.
 */
import { planDebtPayoff, type PayoffOutcome } from "@/lib/moneyTools";
import { BUSINESS_CALCS } from "./businessCalcs";
import { addMonthsIso, describeMonths, round2, type CalcDef, type CalcOutput, type ParsedDebt, type Values } from "./engine";

const MAX_MONTHS = 600;
const n = (v: Values, k: string) => (typeof v[k] === "number" ? (v[k] as number) : 0);
const opt = (v: Values, k: string) => (typeof v[k] === "number" ? (v[k] as number) : null);
const pct = (part: number, whole: number) => (whole > 0 ? round2((part / whole) * 100) : 0);

const RATE_FIELD = {
  key: "rate",
  label: "Yearly growth rate",
  kind: "rate" as const,
  initial: "5",
  hint: "A guess for planning. Real returns go up and down and aren't guaranteed.",
};

/** Balance after each year with monthly deposits and monthly or yearly compounding. */
export function growthPath(
  start: number,
  monthly: number,
  yearlyRate: number,
  years: number,
  compounding: "monthly" | "yearly" = "monthly",
) {
  const balances: number[] = [round2(start)];
  let bal = start;
  for (let y = 1; y <= years; y++) {
    if (compounding === "monthly") {
      const r = yearlyRate / 100 / 12;
      for (let m = 0; m < 12; m++) bal = bal * (1 + r) + monthly;
    } else {
      bal = bal * (1 + yearlyRate / 100) + monthly * 12;
    }
    balances.push(round2(bal));
  }
  const contributed = round2(start + monthly * 12 * years);
  const final = balances[balances.length - 1];
  return { balances, contributed, final, growth: round2(final - contributed) };
}

/** The fixed monthly payment that clears a loan in a number of months. */
export function loanPayment(principal: number, yearlyRate: number, months: number): number {
  if (principal <= 0) return 0;
  const r = yearlyRate / 100 / 12;
  if (r === 0) return round2(principal / months);
  return round2((principal * r) / (1 - Math.pow(1 + r, -months)));
}

/** Month-by-month payoff of one balance at a fixed payment. Null when the payment never clears it. */
export function payoffOne(balance: number, yearlyRate: number, payment: number) {
  const r = yearlyRate / 100 / 12;
  let bal = round2(balance);
  let interest = 0;
  let paid = 0;
  const path: number[] = [bal];
  if (bal <= 0) return { months: 0, interest: 0, paid: 0, path };
  if (payment <= round2(bal * r)) return null;
  for (let m = 1; m <= MAX_MONTHS; m++) {
    const i = round2(bal * r);
    interest += i;
    bal = round2(bal + i);
    const pay = Math.min(payment, bal);
    bal = round2(bal - pay);
    paid += pay;
    path.push(bal);
    if (bal <= 0) return { months: m, interest: round2(interest), paid: round2(paid), path };
  }
  return null;
}

const yearLabels = (years: number) => Array.from({ length: years + 1 }, (_, i) => (i === 0 ? "Now" : `Yr ${i}`));
const monthLabels = (count: number) => Array.from({ length: count }, (_, i) => (i === 0 ? "Now" : `Mo ${i}`));

/** Thins a long monthly path to at most about 40 points for a chart, always keeping the last. */
function thin(values: number[], labels: string[]) {
  const step = Math.max(1, Math.ceil(values.length / 40));
  const idx = values.map((_, i) => i).filter((i) => i % step === 0 || i === values.length - 1);
  return { values: idx.map((i) => values[i]), labels: idx.map((i) => labels[i]) };
}

function debtRows(v: Values): ParsedDebt[] {
  return Array.isArray(v.debts) ? (v.debts as ParsedDebt[]) : [];
}

function payoffOutput(
  result: PayoffOutcome,
  other: PayoffOutcome,
  method: "snowball" | "avalanche",
  fmt: (x: number) => string,
  today: Date,
): CalcOutput {
  if ("error" in result) return { ok: false, errors: { debts: result.error } };
  const otherName = method === "snowball" ? "avalanche" : "snowball";
  const notes = [`Pay-off order: ${result.order.map((o) => `${o.name} (${describeMonths(o.month)})`).join(", ")}.`];
  if ("totalInterest" in other) {
    const diff = round2(other.totalInterest - result.totalInterest);
    if (diff > 0) notes.push(`This saves ${fmt(diff)} in interest compared with the ${otherName} order.`);
    else if (diff < 0)
      notes.push(
        `The ${otherName} order would cost ${fmt(-diff)} less in interest, but ${method === "snowball" ? "quick wins help many people keep going" : "this order clears the costliest debt first"}.`,
      );
    else notes.push(`The ${otherName} order costs the same here.`);
  }
  return {
    ok: true,
    headline: `Debt-free in ${describeMonths(result.months)}.`,
    stats: [
      { label: "Debt-free by", value: addMonthsIso(today, result.months), format: "date" },
      { label: "Total interest", value: result.totalInterest, format: "money" },
      { label: "Total paid", value: result.totalPaid, format: "money" },
    ],
    chart: {
      kind: "bars",
      title: "Month each debt is cleared",
      labels: result.order.map((o) => o.name),
      series: [{ label: "Months", values: result.order.map((o) => o.month) }],
      unit: "count",
    },
    notes,
    tone: "good",
  };
}

const DEBTS_FIELD = {
  key: "debts",
  label: "Your debts",
  kind: "debts" as const,
  hint: "Name, balance, yearly rate and minimum payment for each.",
};
const EXTRA_FIELD = {
  key: "extra",
  label: "Extra you can pay each month",
  kind: "money" as const,
  initial: "0",
  hint: "On top of all the minimums.",
};

export const CALCS: CalcDef[] = [
  {
    id: "budget",
    fields: [
      { key: "income", label: "Take-home pay in a typical month", kind: "money" },
      {
        key: "lowIncome",
        label: "Your lowest month lately",
        kind: "money",
        optional: true,
        hint: "If your pay goes up and down, add it and we'll plan on the lower amount.",
      },
      { key: "essentials", label: "Must-pay costs", kind: "money", hint: "Rent, food, power, transport, phone." },
      { key: "flexible", label: "Flexible spending", kind: "money", hint: "Eating out, shopping, fun." },
      { key: "debtPay", label: "Debt payments", kind: "money", initial: "0" },
      { key: "saving", label: "Saving and investing", kind: "money", initial: "0" },
    ],
    compute(v, f) {
      const typical = n(v, "income");
      const low = opt(v, "lowIncome");
      const irregular = low !== null && low < typical;
      const plan = irregular ? (low as number) : typical;
      const parts = [n(v, "essentials"), n(v, "flexible"), n(v, "debtPay"), n(v, "saving")];
      const out = round2(parts.reduce((s, x) => s + x, 0));
      const left = round2(plan - out);
      const notes: string[] = [];
      if (irregular)
        notes.push(
          `Your pay varies, so this plans on your lowest month. In a typical month you'd have ${f.money(round2(typical - out))} left, which can go to savings.`,
        );
      if (plan === 0) notes.push("With no income entered, every cost comes out of savings or credit.");
      else
        notes.push(
          `A common guide is about 50% needs, 30% wants and 20% saving or debt. You're at ${pct(parts[0], plan)}%, ${pct(parts[1], plan)}% and ${pct(parts[2] + parts[3], plan)}%.`,
        );
      return {
        ok: true,
        headline: left >= 0 ? `You have ${f.money(left)} left each month.` : `You're spending ${f.money(-left)} more than comes in.`,
        tone: left >= 0 ? "good" : "bad",
        stats: [
          { label: irregular ? "Planning on" : "Coming in", value: plan, format: "money" },
          { label: "Going out", value: out, format: "money" },
          { label: left >= 0 ? "Left over" : "Short by", value: Math.abs(left), format: "money", tone: left >= 0 ? "good" : "bad" },
        ],
        chart: {
          kind: "bars",
          title: "Where your money goes",
          labels: ["Must-pay", "Flexible", "Debt", "Saving"],
          series: [{ label: "Amount", values: parts }],
        },
        notes,
      };
    },
  },
  {
    id: "savings-goal",
    fields: [
      { key: "goal", label: "Goal amount", kind: "money" },
      { key: "saved", label: "Saved so far", kind: "money", initial: "0" },
      { key: "monthly", label: "I can save each month", kind: "money" },
      { key: "rate", label: "Yearly interest on savings", kind: "rate", initial: "0", hint: "Leave at 0 if it's in a plain account." },
      { key: "months", label: "Want it in this many months", kind: "months", optional: true },
    ],
    compute(v, f) {
      const goal = n(v, "goal");
      const saved = n(v, "saved");
      const monthly = n(v, "monthly");
      const rate = n(v, "rate");
      if (goal <= 0) return { ok: false, errors: { goal: "Enter a goal above 0." } };
      const notes: string[] = [];
      const wanted = opt(v, "months");
      let needed: number | null = null;
      if (wanted !== null) {
        const r = rate / 100 / 12;
        const grown = saved * Math.pow(1 + r, wanted);
        const factor = r === 0 ? wanted : (Math.pow(1 + r, wanted) - 1) / r;
        needed = Math.max(0, Math.ceil(((goal - grown) / factor) * 100) / 100);
        notes.push(`To reach it in ${describeMonths(wanted)}, save ${f.money(needed)} a month.`);
      }
      if (saved >= goal)
        return {
          ok: true,
          headline: "You've already reached this goal.",
          tone: "good",
          stats: [{ label: "Saved", value: saved, format: "money", tone: "good" }],
          notes,
        };
      let bal = saved;
      const path = [round2(bal)];
      let months: number | null = null;
      for (let m = 1; m <= MAX_MONTHS; m++) {
        bal = bal * (1 + rate / 100 / 12) + monthly;
        path.push(round2(bal));
        if (bal >= goal - 0.005) {
          months = m;
          break;
        }
      }
      if (months === null) {
        return {
          ok: true,
          headline: monthly === 0 ? "Add a monthly amount to see when you'll get there." : "At this pace it takes more than 50 years.",
          tone: "bad",
          stats: [{ label: "Still to save", value: round2(goal - saved), format: "money" }],
          notes,
        };
      }
      const t = thin(path, monthLabels(path.length));
      return {
        ok: true,
        headline: `You'll reach ${f.money(goal)} in ${describeMonths(months)}.`,
        tone: "good",
        stats: [
          { label: "Reached by", value: addMonthsIso(f.today, months), format: "date" },
          { label: "Still to save", value: round2(goal - saved), format: "money" },
          ...(needed !== null ? [{ label: "Monthly for your date", value: needed, format: "money" as const }] : []),
        ],
        chart: { kind: "line", title: "Your savings over time", labels: t.labels, series: [{ label: "Saved", values: t.values }] },
        notes,
      };
    },
  },
  {
    id: "emergency-fund",
    fields: [
      {
        key: "essentials",
        label: "Must-pay costs each month",
        kind: "money",
        hint: "Rent, food, power, phone, transport and minimum debt payments.",
      },
      {
        key: "cover",
        label: "Months to cover",
        kind: "choice",
        initial: "3",
        options: ["1", "3", "6", "9"].map((m) => ({ value: m, label: `${m} month${m === "1" ? "" : "s"}` })),
      },
      { key: "saved", label: "Saved so far", kind: "money", initial: "0" },
      { key: "monthly", label: "I can add each month", kind: "money", initial: "0" },
    ],
    compute(v, f) {
      const target = round2(n(v, "essentials") * Number(v.cover));
      const saved = n(v, "saved");
      const monthly = n(v, "monthly");
      if (target <= 0) return { ok: false, errors: { essentials: "Enter your monthly costs above 0." } };
      const gap = round2(Math.max(0, target - saved));
      const percent = Math.min(100, Math.round((saved / target) * 100));
      const months = gap === 0 ? 0 : monthly > 0 ? Math.ceil(gap / monthly) : null;
      return {
        ok: true,
        headline:
          gap === 0
            ? "Your cushion is full."
            : months
              ? `${percent}% there. Full in ${describeMonths(months)}.`
              : `${percent}% there. Add a monthly amount to see when it's full.`,
        tone: gap === 0 ? "good" : undefined,
        stats: [
          { label: "Your target", value: target, format: "money" },
          { label: "Still to save", value: gap, format: "money", tone: gap === 0 ? "good" : undefined },
          { label: "Done", value: percent, format: "percent" },
          ...(months ? [{ label: "Full by", value: addMonthsIso(f.today, months), format: "date" as const }] : []),
        ],
        chart: {
          kind: "bars",
          title: "Saved and still to save",
          labels: ["Saved", "Still to save"],
          series: [{ label: "Amount", values: [Math.min(saved, target), gap] }],
        },
      };
    },
  },
  {
    id: "compound-growth",
    fields: [
      { key: "start", label: "Starting amount", kind: "money", initial: "0" },
      { key: "monthly", label: "Added each month", kind: "money", initial: "0" },
      RATE_FIELD,
      { key: "years", label: "Years", kind: "years", initial: "10" },
      {
        key: "compounding",
        label: "Growth added",
        kind: "choice",
        options: [
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly" },
        ],
      },
    ],
    compute(v, f) {
      const g = growthPath(n(v, "start"), n(v, "monthly"), n(v, "rate"), n(v, "years"), v.compounding === "yearly" ? "yearly" : "monthly");
      return {
        ok: true,
        headline: `It could grow to about ${f.money(g.final)}.`,
        stats: [
          { label: "Hypothetical value", value: g.final, format: "money" },
          { label: "You put in", value: g.contributed, format: "money" },
          { label: "Growth", value: g.growth, format: "money", tone: g.growth > 0 ? "good" : undefined },
        ],
        chart: {
          kind: "line",
          title: "Hypothetical balance by year",
          labels: yearLabels(n(v, "years")),
          series: [{ label: "Balance", values: g.balances }],
        },
        notes: n(v, "rate") === 0 ? ["At 0% there's no growth, so the total is just what you put in."] : undefined,
      };
    },
  },
  {
    id: "debt-repayment",
    fields: [
      { key: "balance", label: "Balance owed", kind: "money" },
      { key: "apr", label: "Yearly interest rate", kind: "rate", hint: "The APR on your statement." },
      { key: "payment", label: "Payment each month", kind: "money" },
    ],
    compute(v, f) {
      const balance = n(v, "balance");
      const rate = n(v, "apr");
      const payment = n(v, "payment");
      if (balance === 0)
        return {
          ok: true,
          headline: "Nothing owed. You're debt-free.",
          tone: "good",
          stats: [{ label: "Balance", value: 0, format: "money", tone: "good" }],
        };
      if (payment <= 0) return { ok: false, errors: { payment: "Enter a payment above 0." } };
      const r = payoffOne(balance, rate, payment);
      if (!r) {
        const interest = round2((balance * rate) / 100 / 12);
        return {
          ok: false,
          errors: {
            payment: `This payment doesn't cover the ${f.money(interest)} of interest added each month, or takes over 50 years. Try a bigger payment.`,
          },
        };
      }
      const t = thin(r.path, monthLabels(r.path.length));
      return {
        ok: true,
        headline: `Paid off in ${describeMonths(r.months)}.`,
        tone: "good",
        stats: [
          { label: "Paid off by", value: addMonthsIso(f.today, r.months), format: "date" },
          { label: "Total interest", value: r.interest, format: "money", tone: r.interest > 0 ? "bad" : undefined },
          { label: "Total paid", value: r.paid, format: "money" },
        ],
        chart: { kind: "line", title: "Balance left", labels: t.labels, series: [{ label: "Balance", values: t.values }] },
      };
    },
  },
  {
    id: "debt-snowball",
    fields: [DEBTS_FIELD, EXTRA_FIELD],
    compute(v, f) {
      const debts = debtRows(v);
      return payoffOutput(
        planDebtPayoff(debts, n(v, "extra"), "snowball"),
        planDebtPayoff(debts, n(v, "extra"), "avalanche"),
        "snowball",
        f.money,
        f.today,
      );
    },
  },
  {
    id: "debt-avalanche",
    fields: [DEBTS_FIELD, EXTRA_FIELD],
    compute(v, f) {
      const debts = debtRows(v);
      return payoffOutput(
        planDebtPayoff(debts, n(v, "extra"), "avalanche"),
        planDebtPayoff(debts, n(v, "extra"), "snowball"),
        "avalanche",
        f.money,
        f.today,
      );
    },
  },
  {
    id: "loan-repayment",
    fields: [
      { key: "principal", label: "Amount borrowed", kind: "money" },
      { key: "apr", label: "Yearly interest rate", kind: "rate" },
      { key: "years", label: "Loan length in years", kind: "years", initial: "3" },
    ],
    compute(v, f) {
      const principal = n(v, "principal");
      if (principal <= 0) return { ok: false, errors: { principal: "Enter an amount above 0." } };
      const months = n(v, "years") * 12;
      const pay = loanPayment(principal, n(v, "apr"), months);
      const r = payoffOne(principal, n(v, "apr"), pay);
      const interest = r ? r.interest : 0;
      const total = r ? r.paid : round2(pay * months);
      const yearly = r ? r.path.filter((_, i) => i % 12 === 0 || i === r.path.length - 1) : [];
      return {
        ok: true,
        headline: `About ${f.money(pay)} a month.`,
        stats: [
          { label: "Monthly payment", value: pay, format: "money" },
          { label: "Total interest", value: interest, format: "money", tone: interest > 0 ? "bad" : undefined },
          { label: "Total repaid", value: total, format: "money" },
        ],
        chart: r
          ? {
              kind: "line",
              title: "Balance left by year",
              labels: yearly.map((_, i) => (i === 0 ? "Now" : `Yr ${i}`)),
              series: [{ label: "Balance", values: yearly }],
            }
          : undefined,
        notes: ["Lenders may add fees or round differently, so their figure can differ a little."],
      };
    },
  },
  {
    id: "net-worth",
    fields: [
      { key: "cash", label: "Cash and savings", kind: "money", initial: "0" },
      { key: "investments", label: "Investments and pension", kind: "money", initial: "0" },
      { key: "property", label: "Home, car and other things you own", kind: "money", initial: "0" },
      { key: "cards", label: "Card balances", kind: "money", initial: "0" },
      { key: "loans", label: "Loans and money owed", kind: "money", initial: "0" },
      { key: "mortgage", label: "Mortgage", kind: "money", initial: "0" },
    ],
    compute(v, f) {
      const own = round2(n(v, "cash") + n(v, "investments") + n(v, "property"));
      const owe = round2(n(v, "cards") + n(v, "loans") + n(v, "mortgage"));
      const net = round2(own - owe);
      return {
        ok: true,
        headline: `Your net worth is ${f.money(net)}.`,
        tone: net >= 0 ? "good" : "bad",
        stats: [
          { label: "You own", value: own, format: "money" },
          { label: "You owe", value: owe, format: "money" },
          { label: "Net worth", value: net, format: "money", tone: net >= 0 ? "good" : "bad" },
        ],
        chart: { kind: "bars", title: "Own and owe", labels: ["You own", "You owe"], series: [{ label: "Amount", values: [own, owe] }] },
        notes:
          net < 0
            ? ["A negative number is common when you're starting out or paying off study loans. What matters is the direction over time."]
            : undefined,
      };
    },
  },
  {
    id: "retirement",
    fields: [
      { key: "age", label: "Your age now", kind: "age" },
      { key: "retireAge", label: "Age you'd like to retire", kind: "age", initial: "65" },
      { key: "saved", label: "Saved for retirement so far", kind: "money", initial: "0" },
      { key: "monthly", label: "Added each month", kind: "money", initial: "0" },
      RATE_FIELD,
      { key: "inflation", label: "Yearly inflation", kind: "rate", initial: "3", hint: "Used to show the total in today's money." },
    ],
    compute(v, f) {
      const years = n(v, "retireAge") - n(v, "age");
      if (years < 1) return { ok: false, errors: { retireAge: "Pick a retirement age above your age now." } };
      const g = growthPath(n(v, "saved"), n(v, "monthly"), n(v, "rate"), years);
      const real = round2(g.final / Math.pow(1 + n(v, "inflation") / 100, years));
      return {
        ok: true,
        headline: `About ${f.money(g.final)} by age ${n(v, "retireAge")}, or ${f.money(real)} in today's money.`,
        stats: [
          { label: "Hypothetical total", value: g.final, format: "money" },
          { label: "In today's money", value: real, format: "money" },
          { label: "You put in", value: g.contributed, format: "money" },
          { label: "Years to go", value: years, format: "number" },
        ],
        chart: {
          kind: "line",
          title: "Hypothetical balance by year",
          labels: yearLabels(years),
          series: [{ label: "Balance", values: g.balances }],
        },
        notes: [
          `A rough rule some people use is drawing about 4% a year, which here would be about ${f.money(round2((real * 0.04) / 12))} a month in today's money. It isn't a promise.`,
        ],
      };
    },
  },
  {
    id: "investment-growth",
    fields: [
      { key: "start", label: "Starting amount", kind: "money", initial: "0" },
      { key: "monthly", label: "Added each month", kind: "money", initial: "0" },
      { key: "years", label: "Years", kind: "years", initial: "10" },
      { key: "low", label: "Low-growth rate", kind: "rate", initial: "2" },
      { key: "mid", label: "Middle rate", kind: "rate", initial: "5" },
      { key: "high", label: "High-growth rate", kind: "rate", initial: "8" },
    ],
    compute(v, f) {
      const years = n(v, "years");
      const rates = [n(v, "low"), n(v, "mid"), n(v, "high")];
      if (!(rates[0] <= rates[1] && rates[1] <= rates[2]))
        return { ok: false, errors: { mid: "Put the rates in order: low, then middle, then high." } };
      const paths = rates.map((r) => growthPath(n(v, "start"), n(v, "monthly"), r, years));
      const names = ["Low", "Middle", "High"];
      return {
        ok: true,
        headline: `Between ${f.money(paths[0].final)} and ${f.money(paths[2].final)} after ${years} year${years === 1 ? "" : "s"}.`,
        stats: [
          ...paths.map((p, i) => ({ label: `${names[i]} (${rates[i]}%)`, value: p.final, format: "money" as const })),
          { label: "You put in", value: paths[0].contributed, format: "money" },
        ],
        chart: {
          kind: "line",
          title: "Three hypothetical paths",
          labels: yearLabels(years),
          series: paths.map((p, i) => ({ label: `${names[i]} ${rates[i]}%`, values: p.balances })),
        },
        notes: ["Real markets don't grow in a straight line. Some years fall, and the actual result could be below the low path."],
      };
    },
  },
  {
    id: "inflation",
    fields: [
      { key: "amount", label: "Amount today", kind: "money" },
      { key: "rate", label: "Yearly inflation", kind: "rate", initial: "3" },
      { key: "years", label: "Years from now", kind: "years", initial: "10" },
    ],
    compute(v, f) {
      const amount = n(v, "amount");
      const rate = n(v, "rate");
      const years = n(v, "years");
      const future = round2(amount * Math.pow(1 + rate / 100, years));
      const power = round2(amount / Math.pow(1 + rate / 100, years));
      const path = Array.from({ length: years + 1 }, (_, i) => round2(amount * Math.pow(1 + rate / 100, i)));
      return {
        ok: true,
        headline: `What costs ${f.money(amount)} today could cost ${f.money(future)} in ${years} year${years === 1 ? "" : "s"}.`,
        stats: [
          { label: "Future cost", value: future, format: "money" },
          { label: "Today's money buys then", value: power, format: "money" },
          { label: "Value lost", value: amount > 0 ? round2(100 - (power / amount) * 100) : 0, format: "percent" },
        ],
        chart: { kind: "line", title: "Cost by year", labels: yearLabels(years), series: [{ label: "Cost", values: path }] },
      };
    },
  },
  {
    id: "side-hustle",
    fields: [
      { key: "revenue", label: "Money coming in each month", kind: "money" },
      { key: "fees", label: "Platform and payment fees", kind: "percent", initial: "0", hint: "As a percent of sales, if any." },
      { key: "costs", label: "Monthly costs", kind: "money", initial: "0", hint: "Supplies, software, ads, data." },
      { key: "hours", label: "Hours worked each month", kind: "number", optional: true },
      { key: "tax", label: "Set aside for tax", kind: "percent", initial: "0", hint: "Check your local rules for the right amount." },
    ],
    compute(v, f) {
      const revenue = n(v, "revenue");
      const fees = round2((revenue * n(v, "fees")) / 100);
      const before = round2(revenue - fees - n(v, "costs"));
      const tax = before > 0 ? round2((before * n(v, "tax")) / 100) : 0;
      const profit = round2(before - tax);
      const hours = opt(v, "hours");
      if (hours !== null && hours < 0) return { ok: false, errors: { hours: "Enter hours of 0 or more." } };
      const perHour = hours && hours > 0 ? round2(profit / hours) : null;
      return {
        ok: true,
        headline: profit >= 0 ? `You keep about ${f.money(profit)} a month.` : `You're losing about ${f.money(-profit)} a month.`,
        tone: profit >= 0 ? "good" : "bad",
        stats: [
          { label: "Fees", value: fees, format: "money" },
          { label: "Tax set aside", value: tax, format: "money" },
          { label: "Profit", value: profit, format: "money", tone: profit >= 0 ? "good" : "bad" },
          ...(perHour !== null ? [{ label: "Per hour", value: perHour, format: "money" as const }] : []),
        ],
        chart: {
          kind: "bars",
          title: "Where the money goes",
          labels: ["Fees", "Costs", "Tax", "Profit"],
          series: [{ label: "Amount", values: [fees, n(v, "costs"), tax, Math.max(0, profit)] }],
        },
        notes: profit < 0 ? ["Costs are higher than sales. Look at prices, fees or the costs you could cut."] : undefined,
      };
    },
  },
  {
    id: "percentage",
    fields: [
      {
        key: "mode",
        label: "What do you want to work out?",
        kind: "choice",
        options: [
          { value: "of", label: "What is X% of Y?" },
          { value: "is", label: "X is what % of Y?" },
          { value: "change", label: "% change from X to Y" },
        ],
      },
      { key: "x", label: "X", kind: "number" },
      { key: "y", label: "Y", kind: "number" },
    ],
    compute(v) {
      const x = n(v, "x");
      const y = n(v, "y");
      if (v.mode === "of") {
        const r = round2((x / 100) * y);
        return { ok: true, headline: `${x}% of ${y} is ${r}.`, stats: [{ label: "Answer", value: r, format: "number" }] };
      }
      if (y === 0 && v.mode === "is") return { ok: false, errors: { y: "Y can't be 0 here." } };
      if (x === 0 && v.mode === "change") return { ok: false, errors: { x: "X can't be 0 for a percent change." } };
      if (v.mode === "is") {
        const r = round2((x / y) * 100);
        return { ok: true, headline: `${x} is ${r}% of ${y}.`, stats: [{ label: "Answer", value: r, format: "percent" }] };
      }
      const r = round2(((y - x) / Math.abs(x)) * 100);
      return {
        ok: true,
        headline: `From ${x} to ${y} is ${r >= 0 ? "a rise" : "a fall"} of ${Math.abs(r)}%.`,
        stats: [{ label: "Change", value: r, format: "percent", tone: r >= 0 ? "good" : "bad" }],
      };
    },
  },
  {
    id: "goal-timeline",
    fields: [
      { key: "goal", label: "Goal amount", kind: "money" },
      { key: "saved", label: "Saved so far", kind: "money", initial: "0" },
      { key: "monthly", label: "I can put in each month", kind: "money" },
      {
        key: "raise",
        label: "Raise my monthly amount each year by",
        kind: "percent",
        initial: "0",
        hint: "For example 5 if you'll add 5% more each year.",
      },
    ],
    compute(v, f) {
      const goal = n(v, "goal");
      let saved = n(v, "saved");
      let monthly = n(v, "monthly");
      if (goal <= 0) return { ok: false, errors: { goal: "Enter a goal above 0." } };
      if (saved >= goal)
        return {
          ok: true,
          headline: "You've already reached this goal.",
          tone: "good",
          stats: [{ label: "Saved", value: saved, format: "money", tone: "good" }],
        };
      const marks = [25, 50, 75, 100];
      const hit: (number | null)[] = marks.map((p) => (saved >= (goal * p) / 100 ? 0 : null));
      for (let m = 1; m <= MAX_MONTHS && hit[3] === null; m++) {
        if (m > 1 && (m - 1) % 12 === 0) monthly = monthly * (1 + n(v, "raise") / 100);
        saved += monthly;
        marks.forEach((p, i) => {
          if (hit[i] === null && saved >= (goal * p) / 100 - 0.005) hit[i] = m;
        });
      }
      if (hit[3] === null)
        return {
          ok: true,
          headline: monthly === 0 ? "Add a monthly amount to see your timeline." : "At this pace it takes more than 50 years.",
          tone: "bad",
          stats: [{ label: "Still to save", value: round2(goal - n(v, "saved")), format: "money" }],
        };
      return {
        ok: true,
        headline: `You'll reach your goal in ${describeMonths(hit[3])}.`,
        tone: "good",
        stats: marks.map((p, i) => ({
          label: p === 100 ? "Goal reached" : `${p}% there`,
          value: addMonthsIso(f.today, hit[i] as number),
          format: "date" as const,
        })),
        chart: {
          kind: "bars",
          title: "Months to each milestone",
          labels: marks.map((p) => `${p}%`),
          series: [{ label: "Months", values: hit.map((h) => h as number) }],
          unit: "count",
        },
      };
    },
  },
  ...BUSINESS_CALCS,
];

export const CALC_BY_ID: Record<string, CalcDef> = Object.fromEntries(CALCS.map((c) => [c.id, c]));

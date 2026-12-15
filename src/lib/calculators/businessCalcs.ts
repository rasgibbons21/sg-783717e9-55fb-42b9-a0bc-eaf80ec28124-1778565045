/**
 * Business calculators for the Income Academy. Each one only does arithmetic on the numbers she types:
 * nothing is predicted, and every result is a planning estimate, not a promise of income.
 */
import { round2, type CalcDef, type Values } from "./engine";

const n = (v: Values, k: string) => (typeof v[k] === "number" ? (v[k] as number) : 0);
const opt = (v: Values, k: string) => (typeof v[k] === "number" ? (v[k] as number) : null);

export const BUSINESS_CALCS: CalcDef[] = [
  {
    id: "startup-cost",
    fields: [
      { key: "equipment", label: "Equipment and tools (one-off)", kind: "money", initial: "0" },
      { key: "setup", label: "Registration, training and other setup (one-off)", kind: "money", initial: "0" },
      { key: "supplies", label: "First supplies or stock (one-off)", kind: "money", initial: "0" },
      { key: "monthly", label: "Monthly running costs", kind: "money", initial: "0", hint: "Software, data, transport, insurance." },
      { key: "months", label: "Months of running costs to plan for", kind: "number", initial: "3" },
      { key: "buffer", label: "Extra cushion for surprises", kind: "percent", initial: "10" },
    ],
    compute(v, f) {
      const months = n(v, "months");
      if (months < 0 || months > 36 || !Number.isInteger(months)) return { ok: false, errors: { months: "Enter whole months from 0 to 36." } };
      const oneOff = round2(n(v, "equipment") + n(v, "setup") + n(v, "supplies"));
      const running = round2(n(v, "monthly") * months);
      const cushion = round2(((oneOff + running) * n(v, "buffer")) / 100);
      const total = round2(oneOff + running + cushion);
      return {
        ok: true,
        headline: `Plan for about ${f.money(total)} to get started.`,
        stats: [
          { label: "One-off costs", value: oneOff, format: "money" },
          { label: `Running costs for ${months} months`, value: running, format: "money" },
          { label: "Cushion", value: cushion, format: "money" },
          { label: "Total to plan for", value: total, format: "money" },
        ],
        chart: { kind: "bars", title: "Where the startup money goes", labels: ["One-off", "Running", "Cushion"], series: [{ label: "Amount", values: [oneOff, running, cushion] }] },
        notes: total === 0 ? ["Starting with no costs is possible for many digital and service ideas. Your time is still an investment."] : undefined,
      };
    },
  },
  {
    id: "product-revenue",
    fields: [
      { key: "price", label: "Price per sale", kind: "money" },
      { key: "sales", label: "Sales you're planning for each month", kind: "number", hint: "A planning number, not a prediction." },
      { key: "fees", label: "Platform and payment fees", kind: "percent", initial: "10", hint: "Check your platform's current fee page." },
      { key: "perSale", label: "Fixed fee per sale", kind: "money", initial: "0", hint: "Some platforms charge a small amount per order." },
      { key: "monthly", label: "Monthly costs", kind: "money", initial: "0", hint: "Store plan, software, ads." },
    ],
    compute(v, f) {
      const sales = n(v, "sales");
      if (sales < 0 || !Number.isInteger(sales)) return { ok: false, errors: { sales: "Enter a whole number of sales, 0 or more." } };
      const gross = round2(n(v, "price") * sales);
      const fees = round2((gross * n(v, "fees")) / 100 + n(v, "perSale") * sales);
      const profit = round2(gross - fees - n(v, "monthly"));
      const perSaleKeep = round2(n(v, "price") * (1 - n(v, "fees") / 100) - n(v, "perSale"));
      const breakEven = perSaleKeep > 0 ? Math.ceil(n(v, "monthly") / perSaleKeep) : null;
      return {
        ok: true,
        headline: profit >= 0 ? `At ${sales} sales you'd keep about ${f.money(profit)} a month.` : `At ${sales} sales you'd be about ${f.money(-profit)} short each month.`,
        tone: profit >= 0 ? "good" : "bad",
        stats: [
          { label: "Sales total", value: gross, format: "money" },
          { label: "Fees", value: fees, format: "money" },
          { label: "You keep per sale", value: perSaleKeep, format: "money" },
          { label: "Sales to cover monthly costs", value: breakEven ?? "Not reachable at this price", format: breakEven === null ? "text" : "number" },
          { label: "Profit", value: profit, format: "money", tone: profit >= 0 ? "good" : "bad" },
        ],
        notes: ["This shows what your chosen numbers add up to. It doesn't predict how many sales you'll make."],
      };
    },
  },
  {
    id: "pricing",
    fields: [
      { key: "cost", label: "Cost to make or deliver one sale", kind: "money", initial: "0", hint: "Printing, materials, delivery. Often 0 for downloads." },
      { key: "hours", label: "Hours it took to create", kind: "number", initial: "0", optional: true },
      { key: "rate", label: "What your hour is worth to you", kind: "money", initial: "0", optional: true },
      { key: "sales", label: "Sales you'd spread that time over", kind: "number", initial: "50", optional: true },
      { key: "fees", label: "Platform and payment fees", kind: "percent", initial: "10" },
      { key: "margin", label: "Profit you'd like on top", kind: "percent", initial: "30" },
    ],
    compute(v, f) {
      const fees = n(v, "fees");
      if (fees >= 100) return { ok: false, errors: { fees: "Fees must be below 100%." } };
      const hours = opt(v, "hours") ?? 0;
      const rate = opt(v, "rate") ?? 0;
      const sales = opt(v, "sales") ?? 0;
      if (hours < 0) return { ok: false, errors: { hours: "Enter hours of 0 or more." } };
      if (hours * rate > 0 && sales <= 0) return { ok: false, errors: { sales: "Enter how many sales to spread your time over." } };
      const timeShare = sales > 0 ? round2((hours * rate) / sales) : 0;
      const base = round2(n(v, "cost") + timeShare);
      const withMargin = round2(base * (1 + n(v, "margin") / 100));
      const price = round2(withMargin / (1 - fees / 100));
      return {
        ok: true,
        headline: price > 0 ? `A price of about ${f.money(price)} covers your costs, time and the profit you chose.` : "Add your costs or time to get a suggested price.",
        stats: [
          { label: "Cost per sale", value: n(v, "cost"), format: "money" },
          { label: "Your time per sale", value: timeShare, format: "money" },
          { label: "Fees at that price", value: round2(price - withMargin), format: "money" },
          { label: "Suggested price", value: price, format: "money" },
        ],
        notes: ["Compare with similar products too. Customers decide on value, not only on your costs."],
      };
    },
  },
  {
    id: "pod-profit",
    fields: [
      { key: "price", label: "Your selling price", kind: "money" },
      { key: "base", label: "Print and product cost from the supplier", kind: "money" },
      { key: "shipping", label: "Shipping you pay (if not charged to the buyer)", kind: "money", initial: "0" },
      { key: "fees", label: "Marketplace and payment fees", kind: "percent", initial: "10" },
      { key: "perSale", label: "Fixed fee per order", kind: "money", initial: "0" },
      { key: "ads", label: "Ad spend per sale", kind: "money", initial: "0", optional: true },
    ],
    compute(v, f) {
      const price = n(v, "price");
      const fees = round2((price * n(v, "fees")) / 100 + n(v, "perSale"));
      const costs = round2(n(v, "base") + n(v, "shipping") + (opt(v, "ads") ?? 0));
      const profit = round2(price - fees - costs);
      const margin = price > 0 ? round2((profit / price) * 100) : 0;
      return {
        ok: true,
        headline: profit >= 0 ? `You'd keep about ${f.money(profit)} per item.` : `You'd lose about ${f.money(-profit)} per item.`,
        tone: profit >= 0 ? "good" : "bad",
        stats: [
          { label: "Fees", value: fees, format: "money" },
          { label: "Product, shipping and ads", value: costs, format: "money" },
          { label: "Profit per item", value: profit, format: "money", tone: profit >= 0 ? "good" : "bad" },
          { label: "Profit margin", value: margin, format: "percent" },
        ],
        chart: { kind: "bars", title: "Where each sale goes", labels: ["Fees", "Product", "Shipping", "Profit"], series: [{ label: "Amount", values: [fees, n(v, "base"), n(v, "shipping"), Math.max(0, profit)] }] },
        notes: profit < 0 ? ["The item costs more than it earns. Raise the price, choose a cheaper base product or cut ad spend."] : undefined,
      };
    },
  },
  {
    id: "freelance-rate",
    fields: [
      { key: "income", label: "Income you want each month, before tax", kind: "money" },
      { key: "costs", label: "Monthly business costs", kind: "money", initial: "0", hint: "Software, internet, equipment savings." },
      { key: "tax", label: "Set aside for tax", kind: "percent", initial: "20", hint: "Check your local rules." },
      { key: "hours", label: "Hours you can work each week", kind: "number", initial: "15" },
      { key: "billable", label: "Share of those hours you can charge for", kind: "percent", initial: "60", hint: "The rest goes on admin, marketing and finding clients." },
    ],
    compute(v, f) {
      const hours = n(v, "hours");
      const billable = n(v, "billable");
      if (hours <= 0 || hours > 80) return { ok: false, errors: { hours: "Enter hours from 1 to 80." } };
      if (billable <= 0) return { ok: false, errors: { billable: "Enter a share above 0%." } };
      if (n(v, "tax") >= 100) return { ok: false, errors: { tax: "Tax must be below 100%." } };
      const billableHours = round2(((hours * 52) / 12) * (billable / 100));
      const needed = round2((n(v, "income") + n(v, "costs")) / (1 - n(v, "tax") / 100));
      const rate = round2(needed / billableHours);
      return {
        ok: true,
        headline: `Aim to charge about ${f.money(rate)} an hour.`,
        stats: [
          { label: "Billable hours a month", value: billableHours, format: "number" },
          { label: "Monthly amount to charge", value: needed, format: "money" },
          { label: "Hourly rate", value: rate, format: "money" },
          { label: "A 5-hour project", value: round2(rate * 5), format: "money" },
        ],
        notes: ["Compare with what others in your field and area charge, then adjust as your experience grows."],
      };
    },
  },
  {
    id: "affiliate-sim",
    fields: [
      { key: "visitors", label: "People who see your content each month", kind: "number", hint: "A hypothetical number for planning." },
      { key: "ctr", label: "Share who click your link", kind: "percent", initial: "2" },
      { key: "conversion", label: "Share of clickers who buy", kind: "percent", initial: "3" },
      { key: "price", label: "Average order value", kind: "money" },
      { key: "commission", label: "Commission rate", kind: "percent", hint: "From the program's own terms." },
    ],
    compute(v, f) {
      const visitors = n(v, "visitors");
      if (visitors < 0) return { ok: false, errors: { visitors: "Enter 0 or more." } };
      const clicks = round2((visitors * n(v, "ctr")) / 100);
      const orders = round2((clicks * n(v, "conversion")) / 100);
      const commission = round2((orders * n(v, "price") * n(v, "commission")) / 100);
      return {
        ok: true,
        headline: `In this example, that would be about ${f.money(commission)} in commission a month.`,
        stats: [
          { label: "Clicks", value: clicks, format: "number" },
          { label: "Orders", value: orders, format: "number" },
          { label: "Commission", value: commission, format: "money" },
        ],
        notes: [
          "This is a hypothetical example using your own guesses, not a forecast. Real click and buying rates vary widely.",
          "Programs can change rates, reverse commissions on returns, and set payout minimums.",
        ],
      };
    },
  },
];

export const BUSINESS_CALC_IDS = BUSINESS_CALCS.map((c) => c.id);

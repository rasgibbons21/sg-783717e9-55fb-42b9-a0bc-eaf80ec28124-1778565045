// Payoff at expiry for simple option strategies. Every price here is typed in by
// the person, so nothing is quoted as market data. One contract covers 100 shares.

export type LegKind = "call" | "put" | "stock";
export type Side = "long" | "short";

export interface Leg {
  kind: LegKind;
  side: Side;
  /** Strike for an option; the buy price for stock. */
  strike: number;
  /** Premium per share for an option; 0 for stock. */
  premium: number;
  /** Contracts for an option, or lots of 100 shares for stock. */
  qty: number;
}

export const SHARES_PER_CONTRACT = 100;

/** Profit or loss of one leg at an expiry price, in dollars. */
export function legPayoff(leg: Leg, price: number): number {
  const sign = leg.side === "long" ? 1 : -1;
  const units = leg.qty * SHARES_PER_CONTRACT;
  if (leg.kind === "stock") return sign * (price - leg.strike) * units;
  const intrinsic = leg.kind === "call" ? Math.max(0, price - leg.strike) : Math.max(0, leg.strike - price);
  return sign * (intrinsic - leg.premium) * units;
}

export function payoff(legs: Leg[], price: number): number {
  return legs.reduce((sum, leg) => sum + legPayoff(leg, price), 0);
}

/** Money paid (positive) or received (negative) to open the option legs. */
export function netPremium(legs: Leg[]): number {
  return legs
    .filter((l) => l.kind !== "stock")
    .reduce((sum, l) => sum + (l.side === "long" ? 1 : -1) * l.premium * l.qty * SHARES_PER_CONTRACT, 0);
}

export interface PayoffSummary {
  /** null when the profit has no ceiling. */
  maxProfit: number | null;
  /** null when the loss has no floor (shown as unlimited). Negative number otherwise. */
  maxLoss: number | null;
  breakevens: number[];
  netPremium: number;
  points: { price: number; pnl: number }[];
  range: [number, number];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Payoff is piecewise linear with kinks only at strikes, so checking the kinks and
 * the slope past the last kink gives exact max profit, max loss and breakevens.
 */
export function summarize(legs: Leg[], spot: number): PayoffSummary | null {
  const valid = legs.filter((l) => l.qty > 0 && l.strike > 0 && l.premium >= 0);
  if (valid.length === 0 || !(spot > 0)) return null;

  const kinks = [...new Set([0, ...valid.map((l) => l.strike)])].sort((a, b) => a - b);
  const top = Math.max(spot, ...kinks) * 2 + 1;
  const evalAt = (p: number) => payoff(valid, p);

  // Slope beyond the highest strike decides whether the upside is capped.
  const last = kinks[kinks.length - 1];
  const slopeUp = evalAt(last + 1) - evalAt(last);

  const values = kinks.map(evalAt);
  let maxProfit: number | null = Math.max(...values);
  let maxLoss: number | null = Math.min(...values);
  if (slopeUp > 1e-9) maxProfit = null;
  if (slopeUp < -1e-9) maxLoss = null;

  // Breakevens: zero crossings between kinks, and past the last one.
  const xs = [...kinks, top];
  const breakevens: number[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i];
    const b = xs[i + 1];
    const fa = evalAt(a);
    const fb = evalAt(b);
    if (Math.abs(fa) < 1e-9 && a > 0) breakevens.push(a);
    else if (fa * fb < 0) breakevens.push(a + ((b - a) * -fa) / (fb - fa));
  }
  const unique = [...new Set(breakevens.map(round2))].filter((x) => x > 0);

  const lo = Math.max(0, Math.min(spot, ...valid.map((l) => l.strike)) * 0.7);
  const hi = Math.max(spot, ...valid.map((l) => l.strike)) * 1.3;
  const steps = 60;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const price = lo + ((hi - lo) * i) / steps;
    return { price: round2(price), pnl: round2(evalAt(price)) };
  });

  return {
    maxProfit: maxProfit === null ? null : round2(maxProfit),
    maxLoss: maxLoss === null ? null : round2(Math.min(0, maxLoss)),
    breakevens: unique,
    netPremium: round2(netPremium(valid)),
    points,
    range: [round2(lo), round2(hi)],
  };
}

export type StrategyId =
  | "long-call"
  | "long-put"
  | "covered-call"
  | "protective-put"
  | "bull-call-spread"
  | "bear-put-spread"
  | "bull-put-spread"
  | "bear-call-spread";

export interface StrategyInputs {
  spot: number;
  strikeA: number;
  premiumA: number;
  strikeB: number;
  premiumB: number;
  qty: number;
}

export interface StrategyInfo {
  id: StrategyId;
  name: string;
  /** Labels for the inputs this strategy uses. strikeB is unused when absent. */
  legA: string;
  legB?: string;
  usesStock?: boolean;
  view: string;
  risk: string;
}

export const STRATEGIES: StrategyInfo[] = [
  { id: "long-call", name: "Long call", legA: "Call you buy", view: "You expect the stock to rise above the strike plus the premium before expiry.", risk: "You can lose all of the premium if the stock stays at or below the strike." },
  { id: "long-put", name: "Long put", legA: "Put you buy", view: "You expect the stock to fall below the strike minus the premium before expiry.", risk: "You can lose all of the premium if the stock stays at or above the strike." },
  { id: "covered-call", name: "Covered call", legA: "Call you sell", usesStock: true, view: "You own 100 shares and collect a premium, accepting a cap on the upside.", risk: "Above the strike your shares can be called away. If the stock falls you still carry the loss on the shares, less the premium." },
  { id: "protective-put", name: "Protective put", legA: "Put you buy", usesStock: true, view: "You own 100 shares and buy a put as insurance against a fall.", risk: "The premium is a cost you pay either way. Your loss is limited to the drop down to the strike plus the premium." },
  { id: "bull-call-spread", name: "Bull call spread", legA: "Call you buy (lower strike)", legB: "Call you sell (higher strike)", view: "A debit spread for a moderate rise, cheaper than a call on its own.", risk: "You can lose the whole net cost. Profit stops at the higher strike." },
  { id: "bear-put-spread", name: "Bear put spread", legA: "Put you buy (higher strike)", legB: "Put you sell (lower strike)", view: "A debit spread for a moderate fall, cheaper than a put on its own.", risk: "You can lose the whole net cost. Profit stops at the lower strike." },
  { id: "bull-put-spread", name: "Bull put spread", legA: "Put you sell (higher strike)", legB: "Put you buy (lower strike)", view: "A credit spread: you collect a premium if the stock stays above the higher strike.", risk: "If the stock falls below the lower strike you lose the width of the spread less the credit. You may be assigned early." },
  { id: "bear-call-spread", name: "Bear call spread", legA: "Call you sell (lower strike)", legB: "Call you buy (higher strike)", view: "A credit spread: you collect a premium if the stock stays below the lower strike.", risk: "If the stock rises above the higher strike you lose the width of the spread less the credit. You may be assigned early." },
];

export function buildLegs(id: StrategyId, i: StrategyInputs): Leg[] {
  const q = i.qty;
  const opt = (kind: "call" | "put", side: Side, strike: number, premium: number): Leg => ({ kind, side, strike, premium, qty: q });
  const stock: Leg = { kind: "stock", side: "long", strike: i.spot, premium: 0, qty: q };
  switch (id) {
    case "long-call": return [opt("call", "long", i.strikeA, i.premiumA)];
    case "long-put": return [opt("put", "long", i.strikeA, i.premiumA)];
    case "covered-call": return [stock, opt("call", "short", i.strikeA, i.premiumA)];
    case "protective-put": return [stock, opt("put", "long", i.strikeA, i.premiumA)];
    case "bull-call-spread": return [opt("call", "long", i.strikeA, i.premiumA), opt("call", "short", i.strikeB, i.premiumB)];
    case "bear-put-spread": return [opt("put", "long", i.strikeA, i.premiumA), opt("put", "short", i.strikeB, i.premiumB)];
    case "bull-put-spread": return [opt("put", "short", i.strikeA, i.premiumA), opt("put", "long", i.strikeB, i.premiumB)];
    case "bear-call-spread": return [opt("call", "short", i.strikeA, i.premiumA), opt("call", "long", i.strikeB, i.premiumB)];
  }
}

/** A message when the strikes are the wrong way round for the chosen spread. */
export function strikeProblem(id: StrategyId, i: StrategyInputs): string | null {
  if (!i.strikeA || !i.strikeB) return null;
  const higherFirst = id === "bear-put-spread" || id === "bull-put-spread";
  const lowerFirst = id === "bull-call-spread" || id === "bear-call-spread";
  if (lowerFirst && i.strikeA >= i.strikeB) return "The first strike should be lower than the second.";
  if (higherFirst && i.strikeA <= i.strikeB) return "The first strike should be higher than the second.";
  return null;
}

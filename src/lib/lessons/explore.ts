/**
 * The maths behind the lesson sliders. Every figure is worked out from the numbers she sets,
 * at a steady assumed rate, so it explains an idea and never predicts a real return.
 */

/** Monthly contributions growing at a steady yearly rate, compounded monthly. */
export function compoundGrowth(monthly: number, years: number, ratePct: number) {
  const months = Math.round(years * 12);
  const r = ratePct / 100 / 12;
  let value = 0;
  const byYear: { year: number; contributed: number; value: number }[] = [];
  for (let m = 1; m <= months; m += 1) {
    value = (value + monthly) * (1 + r);
    if (m % 12 === 0) byYear.push({ year: m / 12, contributed: monthly * m, value });
  }
  const contributed = monthly * months;
  return { contributed, value, growth: value - contributed, byYear };
}

/** What one holding falling does to a portfolio split evenly across `holdings`. */
export function diversifyHit(holdings: number, dropPct: number) {
  const n = Math.max(1, Math.round(holdings));
  return { share: 100 / n, portfolioDrop: dropPct / n };
}

/** A lump sum grown at a steady rate, with and without a yearly fee taken from the balance. */
export function feeDrag(amount: number, years: number, ratePct: number, feePct: number) {
  const noFee = amount * Math.pow(1 + ratePct / 100, years);
  const withFee = amount * Math.pow((1 + ratePct / 100) * (1 - feePct / 100), years);
  return { noFee, withFee, lostToFees: noFee - withFee };
}

/** Position size from the amount she is willing to lose if the stop is hit. */
export function riskPerTrade(account: number, riskPct: number, entry: number, stop: number) {
  const atRisk = (account * riskPct) / 100;
  const perShare = Math.abs(entry - stop);
  const shares = perShare > 0 ? Math.floor(atRisk / perShare) : 0;
  return { atRisk, perShare, shares, positionValue: shares * entry };
}

/** The same monthly amount in savings at one rate and invested at another, both steady and assumed. */
export function savingVsInvesting(monthly: number, years: number, savingsPct: number, investPct: number) {
  return { saved: compoundGrowth(monthly, years, savingsPct), invested: compoundGrowth(monthly, years, investPct) };
}

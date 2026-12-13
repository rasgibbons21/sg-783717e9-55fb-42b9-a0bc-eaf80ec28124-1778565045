// Position size and risk/reward for a planned trade. Pure maths, no market data.

export interface TradePlanInput {
  account: number; // account size in dollars
  riskPercent: number; // % of the account you accept to lose if the stop is hit
  entry: number;
  stop: number;
  target?: number;
}

export interface TradePlan {
  direction: "long" | "short";
  riskPerShare: number;
  maxRisk: number; // dollars you accept to lose
  shares: number; // whole shares, rounded down
  positionValue: number;
  positionPercent: number; // position value as % of the account
  actualRisk: number; // dollars lost at the stop with the rounded share count
  reward?: number; // dollars made at the target
  rewardRatio?: number; // reward / risk, e.g. 2 means 2R
}

export type TradePlanResult = { ok: true; plan: TradePlan } | { ok: false; error: string };

const positive = (n: number) => Number.isFinite(n) && n > 0;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function planTrade(input: TradePlanInput): TradePlanResult {
  const { account, riskPercent, entry, stop, target } = input;
  if (!positive(account)) return { ok: false, error: "Enter your account size." };
  if (!positive(riskPercent) || riskPercent > 100) return { ok: false, error: "Risk per trade must be between 0 and 100%." };
  if (!positive(entry)) return { ok: false, error: "Enter an entry price." };
  if (!positive(stop)) return { ok: false, error: "Enter a stop price." };
  if (stop === entry) return { ok: false, error: "Your stop can't be the same as your entry." };

  const direction = stop < entry ? "long" : "short";
  if (target !== undefined && Number.isFinite(target) && target > 0) {
    if (direction === "long" && target <= entry) return { ok: false, error: "For a buy, the target should be above your entry." };
    if (direction === "short" && target >= entry) return { ok: false, error: "For a short, the target should be below your entry." };
  }

  const riskPerShare = Math.abs(entry - stop);
  const maxRisk = (account * riskPercent) / 100;
  const shares = Math.floor(maxRisk / riskPerShare);
  if (shares < 1) {
    return { ok: false, error: "Your stop is too far away for this risk. Move it closer or risk a little more." };
  }

  const positionValue = shares * entry;
  const plan: TradePlan = {
    direction,
    riskPerShare: round2(riskPerShare),
    maxRisk: round2(maxRisk),
    shares,
    positionValue: round2(positionValue),
    positionPercent: round2((positionValue / account) * 100),
    actualRisk: round2(shares * riskPerShare),
  };

  if (target !== undefined && Number.isFinite(target) && target > 0) {
    const rewardPerShare = Math.abs(target - entry);
    plan.reward = round2(shares * rewardPerShare);
    plan.rewardRatio = round2(rewardPerShare / riskPerShare);
  }

  return { ok: true, plan };
}

/** Accepts tickers like AAPL or exchange-prefixed ones like NASDAQ:AAPL, OANDA:XAUUSD. */
export function normalizeSymbol(raw: string | string[] | undefined): string | null {
  const value = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().toUpperCase();
  return /^([A-Z]{1,12}:)?[A-Z0-9.!_]{1,20}$/.test(value) ? value : null;
}

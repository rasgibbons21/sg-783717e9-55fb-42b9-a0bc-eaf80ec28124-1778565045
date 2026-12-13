import type { BrokerConfig } from "@/config/brokers";

export type BrokerCategory = "beginner" | "active" | "options" | "futures" | "international";

export const CATEGORIES: { id: BrokerCategory; label: string; blurb: string }[] = [
  { id: "beginner", label: "Beginner investing", blurb: "Marked beginner-friendly, with a practice account to learn on." },
  { id: "active", label: "Active trading", blurb: "Offer shares or share CFDs for frequent trading." },
  { id: "options", label: "Options", blurb: "List options among their products." },
  { id: "futures", label: "Futures", blurb: "List futures among their products." },
  { id: "international", label: "International", blurb: "Accept clients from many countries. Check that yours is one of them." },
];

export const CFD_WARNING =
  "CFDs are complex and carry a high risk of losing money quickly. Check the broker's own risk warning before you open an account.";

/** What each broker offers for stocks, in plain words. Members should confirm details on the broker's own site. */
export const STOCK_NOTES: Record<string, { offers: string; cfd: boolean }> = {
  webull: { offers: "Real US shares and ETFs, with a paper trading mode for practice.", cfd: false },
  xm: { offers: "CFDs on shares of large US companies, alongside indices and other markets, with a demo account.", cfd: true },
  icmarkets: { offers: "CFDs on US shares and indices, on MetaTrader, cTrader and TradingView. It now also goes by the name IC.", cfd: true },
  exness: { offers: "CFDs on shares of well-known US companies and on indices.", cfd: true },
  vantage: { offers: "CFDs on US shares and indices.", cfd: true },
  avatrade: { offers: "CFDs on US shares and indices, with educational material.", cfd: true },
  deriv: { offers: "CFDs on US shares and indices.", cfd: true },
  tradingview: { offers: "Not a broker. A popular charting platform for studying stock charts, which suits the skills in She Blooms Wealth's lessons.", cfd: false },
};

const ASSET_LABELS: Record<keyof BrokerConfig["supportedAssets"], string> = {
  stocks: "Stocks",
  etfs: "ETFs",
  fractionalShares: "Fractional shares",
  options: "Options",
  mutualFunds: "Mutual funds",
  forex: "Forex",
  cfds: "CFDs",
  crypto: "Crypto",
  commodities: "Commodities",
  futures: "Futures",
  bonds: "Bonds",
};

/** Categories come only from the broker's recorded facts, never from what it pays. */
export function categoriesOf(broker: BrokerConfig): BrokerCategory[] {
  if (broker.type !== "broker") return [];
  const a = broker.supportedAssets;
  const out: BrokerCategory[] = [];
  if (broker.beginnerFriendly && broker.paperTrading === true) out.push("beginner");
  if (a.stocks === true || a.cfds === true) out.push("active");
  if (a.options === true) out.push("options");
  if (a.futures === true) out.push("futures");
  if (broker.regions.includes("Global")) out.push("international");
  return out;
}

export function inCategory(brokers: BrokerConfig[], category: BrokerCategory | "all"): BrokerConfig[] {
  return category === "all" ? brokers : brokers.filter((broker) => categoriesOf(broker).includes(category));
}

/** The broker's own home page, from the domain recorded for it. */
export function officialUrl(broker: BrokerConfig): string | null {
  return broker.logoDomain ? `https://www.${broker.logoDomain}` : null;
}

const notChecked = (broker: BrokerConfig) => `Not checked yet. See ${broker.name}'s site.`;
const yesNo = (value: boolean | null, broker: BrokerConfig) => (value === null ? notChecked(broker) : value ? "Yes" : "No");

export function productsOf(broker: BrokerConfig): string[] {
  return (Object.keys(ASSET_LABELS) as (keyof BrokerConfig["supportedAssets"])[])
    .filter((key) => broker.supportedAssets[key] === true)
    .map((key) => ASSET_LABELS[key]);
}

function regionsText(broker: BrokerConfig): string {
  if (broker.regions.length === 1 && broker.regions[0] === "US") return "United States";
  if (broker.regions.includes("Global")) return "Many countries. Check that yours is accepted, and which company serves it.";
  return broker.regions.join(", ");
}

/** The facts shown on a broker's report and in the guide. Anything not on record says so instead of guessing. */
export function factsOf(broker: BrokerConfig): { label: string; value: string }[] {
  const products = productsOf(broker);
  return [
    { label: "Countries", value: regionsText(broker) },
    { label: "Products", value: products.length ? products.join(", ") : notChecked(broker) },
    { label: "Minimum deposit", value: broker.minimumDeposit ?? notChecked(broker) },
    { label: "Fees", value: broker.feeSummary ?? notChecked(broker) },
    { label: "Platforms", value: broker.platforms?.length ? broker.platforms.join(", ") : notChecked(broker) },
    { label: "Practice account", value: yesNo(broker.paperTrading, broker) },
    { label: "Options", value: yesNo(broker.supportedAssets.options, broker) },
    { label: "Education", value: broker.educationLevel ? { strong: "Strong", moderate: "Some", basic: "Basic" }[broker.educationLevel] : notChecked(broker) },
    { label: "Support", value: broker.supportChannels.length ? broker.supportChannels.join(", ") : notChecked(broker) },
  ];
}

export function isCfdBroker(broker: BrokerConfig): boolean {
  return STOCK_NOTES[broker.id]?.cfd === true || broker.supportedAssets.cfds === true;
}

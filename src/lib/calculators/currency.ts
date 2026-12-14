/** Currencies offered in the money tools. Any other three-letter code can be typed in. */
export const CURRENCIES: { code: string; name: string }[] = [
  { code: "USD", name: "US dollar" },
  { code: "JMD", name: "Jamaican dollar" },
  { code: "GBP", name: "British pound" },
  { code: "EUR", name: "Euro" },
  { code: "CAD", name: "Canadian dollar" },
  { code: "TTD", name: "Trinidad and Tobago dollar" },
  { code: "BBD", name: "Barbados dollar" },
  { code: "XCD", name: "East Caribbean dollar" },
  { code: "NGN", name: "Nigerian naira" },
  { code: "GHS", name: "Ghanaian cedi" },
  { code: "KES", name: "Kenyan shilling" },
  { code: "ZAR", name: "South African rand" },
  { code: "INR", name: "Indian rupee" },
  { code: "AUD", name: "Australian dollar" },
  { code: "NZD", name: "New Zealand dollar" },
];

export const CURRENCY_KEY = "sbw-currency";

/** A valid ISO-style code, or USD. */
export function cleanCurrency(code: unknown): string {
  if (typeof code !== "string") return "USD";
  const c = code.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(c)) return "USD";
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency: c });
    return c;
  } catch {
    return "USD";
  }
}

/** Formats an amount in a currency, with two decimals at most and the minus sign up front. */
export function formatAmount(n: number, currency: string): string {
  const code = cleanCurrency(currency);
  const value = Object.is(n, -0) ? 0 : n;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/** The symbol shown in front of an amount box, such as $ or £. */
export function currencySymbol(currency: string): string {
  const part = new Intl.NumberFormat("en-US", { style: "currency", currency: cleanCurrency(currency), currencyDisplay: "narrowSymbol" })
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? "$";
}

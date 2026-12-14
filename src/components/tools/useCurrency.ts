import { useEffect, useState } from "react";
import { CURRENCY_KEY, cleanCurrency, currencySymbol, formatAmount } from "@/lib/calculators/currency";

const CHANGE_EVENT = "sbw-currency-change";

/** The currency she picked in her journey answers, if this browser has them. */
function journeyCurrency(): string | null {
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith("sbw-journey-")) continue;
      const code = JSON.parse(window.localStorage.getItem(key) ?? "null")?.answers?.currency;
      if (typeof code === "string" && /^[A-Z]{3}$/.test(code)) return code;
    }
  } catch {
    // Unreadable storage just means no saved choice.
  }
  return null;
}

/** The currency used across the money tools, kept in this browser. */
export function useCurrency() {
  const [currency, setCurrencyState] = useState("USD");
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(CURRENCY_KEY);
    } catch {
      saved = null;
    }
    setCurrencyState(cleanCurrency(saved ?? journeyCurrency() ?? "USD"));
    const onChange = (e: Event) => setCurrencyState(cleanCurrency((e as CustomEvent<string>).detail));
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);
  const setCurrency = (code: string) => {
    const c = cleanCurrency(code);
    setCurrencyState(c);
    try {
      window.localStorage.setItem(CURRENCY_KEY, c);
    } catch {
      // The choice still holds for this visit.
    }
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: c }));
  };
  return { currency, setCurrency, money: (n: number) => formatAmount(n, currency), symbol: currencySymbol(currency) };
}

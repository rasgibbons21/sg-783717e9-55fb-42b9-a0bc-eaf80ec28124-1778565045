import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/router";
import { type Dictionary, type Locale, toLocale, translate } from "./core";

export * from "./core";

/** What the page needs to show the visitor's language. The server puts it in the page; see _document. */
export interface I18nPayload {
  dict: Dictionary;
  lessons: Dictionary;
}

interface I18nValue {
  locale: Locale;
  dict: Dictionary;
  lessons: Dictionary;
  setLessons: (d: Dictionary) => void;
}

const I18nContext = createContext<I18nValue>({ locale: "en", dict: {}, lessons: {}, setLessons: () => {} });

declare global {
  interface Window {
    __I18N__?: I18nPayload;
  }
}

export function I18nProvider({ children, payload }: { children: ReactNode; payload?: I18nPayload }) {
  const { locale } = useRouter();
  const [initial] = useState<I18nPayload>(() => (typeof window === "undefined" ? payload : window.__I18N__) ?? { dict: {}, lessons: {} });
  const [lessons, setLessons] = useState<Dictionary>(initial.lessons);
  const value = useMemo(() => ({ locale: toLocale(locale), dict: initial.dict, lessons, setLessons }), [locale, initial, lessons]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18nContext() {
  return useContext(I18nContext);
}

/** t("Hello {name}", { name }) gives the text in the visitor's language, or the English if it isn't translated yet. */
export function useT() {
  const { locale, dict } = useContext(I18nContext);
  const t = useCallback((text: string, values?: Record<string, string | number>) => translate(dict, text, values), [dict]);
  return { t, locale, dict };
}

/** <T>Some text</T> for text inside JSX. */
export function T({ children, values }: { children?: ReactNode; values?: Record<string, string | number> }) {
  const { t } = useT();
  if (typeof children === "string") return <>{t(children, values)}</>;
  if (typeof children === "number") return <>{children}</>;
  if (Array.isArray(children) && children.every((c) => typeof c === "string" || typeof c === "number")) {
    return <>{t(children.join(""), values)}</>;
  }
  return <>{children}</>;
}

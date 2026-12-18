/**
 * Language support. English is the source: every translation file maps the English text to its translation,
 * so anything not translated yet simply shows in English.
 */
export const LOCALES = ["en", "es", "fr", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  pt: "Português",
};

/** The language name Pansy is told to reply in. */
export const LOCALE_ENGLISH_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  pt: "Portuguese",
};

export type Dictionary = Record<string, string>;

export function toLocale(value: string | undefined | null): Locale {
  return (LOCALES as readonly string[]).includes(value ?? "") ? (value as Locale) : DEFAULT_LOCALE;
}

/** JSX folds runs of whitespace into one space, so keys are compared the same way. */
export function normalizeKey(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Fill {name} style slots. */
export function fill(text: string, values?: Record<string, string | number>): string {
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}

export function translate(dict: Dictionary | undefined, text: string, values?: Record<string, string | number>): string {
  if (!text) return text;
  const hit = dict?.[text] ?? dict?.[normalizeKey(text)];
  return fill(hit ?? text, values);
}

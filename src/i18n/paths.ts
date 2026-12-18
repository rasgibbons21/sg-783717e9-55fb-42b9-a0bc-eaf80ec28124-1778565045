/** Static pages need one copy per language, or /es/... would show "page not found". */
export function withLocales<P extends { params: Record<string, string> }>(paths: P[], locales?: string[]): (P & { locale?: string })[] {
  if (!locales?.length) return paths;
  return locales.flatMap((locale) => paths.map((p) => ({ ...p, locale })));
}

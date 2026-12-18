import { useEffect, useMemo } from "react";
import type { Dictionary } from "./core";
import { localizeDeep } from "./localize";

export { localizeDeep, NOT_WORDS } from "./localize";
import { useI18nContext } from "./index";

/**
 * The lesson in the visitor's language. Titles come from the app's main wording, the rest from the lesson file,
 * which the page brings in when it opens, or fetches when she arrives from another page.
 */
export function useLocalizedLesson<L>(lesson: L): L {
  const { locale, dict, lessons, setLessons } = useI18nContext();
  const missing = locale !== "en" && Object.keys(lessons).length === 0;

  useEffect(() => {
    if (!missing) return;
    let live = true;
    fetch(`/i18n/lessons/${locale}.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((d: Dictionary) => live && setLessons(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [missing, locale, setLessons]);

  return useMemo(() => (lesson && locale !== "en" ? localizeDeep(lesson, lessons, dict) : lesson), [lesson, locale, lessons, dict]);
}

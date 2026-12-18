import { type Dictionary, translate } from "./core";

/** Fields that are ids, settings or chart data, never words she reads. */
export const NOT_WORDS = new Set([
  "slug", "moduleId", "kind", "type", "stage", "href", "practiceHref", "id", "widget", "setup", "timeframe",
  "chart", "timeframes", "initial", "expectTimeframe", "focus", "direction", "answer", "highlight", "plan",
  "entryZone", "invalidation", "minRR", "correct", "index", "confirms", "good", "minutes",
]);

/** Returns a copy with every readable string swapped for its translation, where one exists. */
export function localizeDeep<V>(value: V, dict: Dictionary, fallback?: Dictionary): V {
  const walk = (v: unknown): unknown => {
    if (typeof v === "string") {
      const fromLesson = translate(dict, v);
      return fromLesson !== v || !fallback ? fromLesson : translate(fallback, v);
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, inner] of Object.entries(v)) out[k] = NOT_WORDS.has(k) ? inner : walk(inner);
      return out;
    }
    return v;
  };
  return walk(value) as V;
}

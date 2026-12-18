import { describe, expect, it } from "vitest";
import { fill, normalizeKey, toLocale, translate } from "./core";
import { localizeDeep } from "./localize";
import { withLocales } from "./paths";
import { LESSON_MESSAGES, UI_MESSAGES } from "./dictionaries";
import { languageNote } from "@/lib/pansy/language";
import { scrubDirectives } from "@/lib/outputFilter";

describe("translate", () => {
  it("falls back to the English when there's no translation", () => {
    expect(translate({}, "Start free")).toBe("Start free");
    expect(translate({ "Start free": "Empieza gratis" }, "Start free")).toBe("Empieza gratis");
  });
  it("matches across JSX whitespace and fills slots", () => {
    expect(translate({ "Hi there": "Hola" }, "  Hi\n   there ")).toBe("Hola");
    expect(fill("{name}, hello", { name: "Ana" })).toBe("Ana, hello");
    expect(normalizeKey(" a \n b ")).toBe("a b");
  });
  it("only accepts the four languages", () => {
    expect(toLocale("es")).toBe("es");
    expect(toLocale("de")).toBe("en");
    expect(toLocale(undefined)).toBe("en");
  });
});

describe("translation files", () => {
  const all = { ...UI_MESSAGES, ...{} };
  for (const [locale, dict] of Object.entries({ es: all.es, fr: all.fr, pt: all.pt, "lessons-es": LESSON_MESSAGES.es, "lessons-fr": LESSON_MESSAGES.fr, "lessons-pt": LESSON_MESSAGES.pt })) {
    it(`${locale} keeps every {slot} and has no empty lines`, () => {
      expect(Object.keys(dict).length).toBeGreaterThan(100);
      for (const [en, tr] of Object.entries(dict)) {
        expect(tr.trim().length, en).toBeGreaterThan(0);
        const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
        expect(slots(tr), en).toBe(slots(en));
      }
    });
  }
  it("translates the risk reminder in every language", () => {
    const risk = "She Blooms Wealth is for education only and isn't financial advice. Trading stocks involves risk, and you can lose money. Practice trades use simulated money, and practice results don't predict real results.";
    for (const l of ["es", "fr", "pt"] as const) expect(UI_MESSAGES[l][risk]).toBeTruthy();
  });
});

describe("localizeDeep", () => {
  it("translates words but leaves ids and chart settings alone", () => {
    const lesson = { slug: "what-is-investing", title: "What is investing?", blocks: [{ type: "quiz", q: "Q?", options: ["A", "B"], correct: 1 }], chart: { initial: "Q?" } };
    const out = localizeDeep(lesson, { "Q?": "¿P?", A: "Uno" }, { "What is investing?": "¿Qué es invertir?" });
    expect(out.slug).toBe("what-is-investing");
    expect(out.title).toBe("¿Qué es invertir?");
    expect(out.blocks[0]).toEqual({ type: "quiz", q: "¿P?", options: ["Uno", "B"], correct: 1 });
    expect(out.chart.initial).toBe("Q?");
  });
});

describe("withLocales", () => {
  it("makes one static page per language", () => {
    expect(withLocales([{ params: { slug: "a" } }], ["en", "es"])).toEqual([
      { params: { slug: "a" }, locale: "en" },
      { params: { slug: "a" }, locale: "es" },
    ]);
  });
});

describe("Pansy in other languages", () => {
  it("adds a language note that keeps the no-advice rules", () => {
    expect(languageNote("en")).toBe("");
    const note = languageNote("fr");
    expect(note).toContain("French");
    expect(note).toMatch(/no buy, sell or hold calls/);
  });
  it("catches a plain trade call in Spanish and answers in Spanish", () => {
    const out = scrubDirectives("Deberías comprar AAPL ahora.", "es");
    expect(out).toContain("No puedo darte recomendaciones");
  });
});

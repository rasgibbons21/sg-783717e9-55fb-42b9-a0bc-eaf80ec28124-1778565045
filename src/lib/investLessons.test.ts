import { describe, expect, it } from "vitest";
import { INVEST_LESSON_SLUGS, appAllows } from "@/lib/apps";
import { LEARNING_PATHS, getLesson } from "@/data/lessons-stocks";

describe("Bloom Invest lessons", () => {
  it("are exactly the long-term investing path, in order", () => {
    expect(INVEST_LESSON_SLUGS).toEqual(LEARNING_PATHS.find((path) => path.id === "investing")?.slugs);
  });

  it("each have a lesson page that Bloom Invest lets through", () => {
    for (const slug of INVEST_LESSON_SLUGS) {
      expect(getLesson(slug)).toBeDefined();
      expect(appAllows("invest", `/lessons/${slug}`)).toBe(true);
    }
  });
});

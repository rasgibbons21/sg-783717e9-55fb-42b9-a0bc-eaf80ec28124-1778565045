import { describe, expect, it } from "vitest";
import { ALL_LESSONS, LEARNING_PATHS, PATH_LESSONS, getLesson, hasFinishedCourse, nextLesson, pathLessons } from "./index";
import { GLOSSARY } from "@/data/glossary";

describe("learning paths", () => {
  it("every path lesson exists", () => {
    for (const path of LEARNING_PATHS) expect(pathLessons(path).length, path.id).toBe(path.slugs.length);
  });

  it("new lessons have a test and a correct answer in range", () => {
    for (const lesson of PATH_LESSONS) {
      const quizzes = lesson.blocks.filter((b) => b.type === "quiz");
      expect(quizzes.length, lesson.slug).toBeGreaterThanOrEqual(2);
      for (const q of quizzes) if (q.type === "quiz") expect(q.correct, lesson.slug).toBeLessThan(q.options.length);
    }
  });

  it("slugs are unique across the Academy", () => {
    const slugs = [...ALL_LESSONS, ...PATH_LESSONS].map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("keeps the chart course certificate unchanged", () => {
    expect(hasFinishedCourse(ALL_LESSONS.map((l) => l.slug))).toBe(true);
  });

  it("moves through a path in order", () => {
    expect(nextLesson("how-the-stock-market-works")?.slug).toBe("stocks-and-etfs");
    expect(nextLesson("options-risk")).toBeNull();
  });

  it("glossary lessons exist", () => {
    for (const item of GLOSSARY) if (item.lesson) expect(getLesson(item.lesson), item.term).toBeDefined();
  });
});

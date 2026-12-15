import { describe, expect, it } from "vitest";
import { getCourse } from "@/data/income-academy";
import {
  EMPTY_ACADEMY, academySummary, bloomStage, coursePercent, isCourseComplete, markLessonDone, nextLessonSlug,
  normalizeAcademy, readyForAssessment, recordAssessment, toggleSaved,
} from "./progress";

const course = getCourse("printables")!;
const doAll = () => course.lessons.reduce((s, l) => markLessonDone(s, course.slug, l.slug), EMPTY_ACADEMY);

describe("Income Academy progress", () => {
  it("marks lessons once and ignores unknown ones", () => {
    let s = markLessonDone(EMPTY_ACADEMY, "printables", course.lessons[0].slug);
    s = markLessonDone(s, "printables", course.lessons[0].slug);
    s = markLessonDone(s, "printables", "not-a-lesson");
    s = markLessonDone(s, "not-a-course", "x");
    expect(s.courses.printables.lessons).toEqual([course.lessons[0].slug]);
    expect(s.courses["not-a-course"]).toBeUndefined();
    expect(nextLessonSlug(s, "printables")).toBe(course.lessons[1].slug);
  });

  it("needs every lesson and a passed assessment to complete", () => {
    let s = doAll();
    expect(readyForAssessment(s, "printables")).toBe(true);
    expect(coursePercent(s, "printables")).toBe(90);
    expect(isCourseComplete(s, "printables")).toBe(false);
    s = recordAssessment(s, "printables", 5, 8);
    expect(s.courses.printables.assessment?.passed).toBe(false);
    expect(isCourseComplete(s, "printables")).toBe(false);
    s = recordAssessment(s, "printables", 6, 8);
    expect(isCourseComplete(s, "printables")).toBe(true);
    expect(s.courses.printables.completedAt).toBeTruthy();
    expect(coursePercent(s, "printables")).toBe(100);
    s = recordAssessment(s, "printables", 1, 8);
    expect(s.courses.printables.assessment?.passed).toBe(true);
  });

  it("summarises and saves", () => {
    let s = markLessonDone(EMPTY_ACADEMY, "amazon-kdp", getCourse("amazon-kdp")!.lessons[0].slug);
    s = toggleSaved(s, "online-courses");
    const sum = academySummary(s);
    expect(sum.inProgress).toEqual(["amazon-kdp"]);
    expect(sum.saved).toEqual(["online-courses"]);
    expect(sum.lessonsDone).toBe(1);
  });

  it("normalizes stored data safely", () => {
    const s = normalizeAcademy({
      courses: {
        printables: { lessons: [course.lessons[0].slug, "junk", course.lessons[0].slug], assessment: { score: 8, total: 8, passed: false, at: "x" }, saved: true },
        ghost: { lessons: ["a"] },
      },
      finder: { answers: { time: "lt5" }, results: ["printables", "ghost"], at: "now" },
    });
    expect(s.courses.printables.lessons).toEqual([course.lessons[0].slug]);
    expect(s.courses.printables.assessment?.passed).toBe(true);
    expect(s.courses.ghost).toBeUndefined();
    expect(s.finder?.results).toEqual(["printables"]);
    expect(normalizeAcademy(null)).toEqual({ courses: {} });
    expect(normalizeAcademy("bad")).toEqual({ courses: {} });
  });

  it("grows the bloom", () => {
    expect(bloomStage(0).current.name).toBe("Seed");
    expect(bloomStage(1).current.name).toBe("Sprout");
    expect(bloomStage(60).next).toBeNull();
  });
});

describe("finishing lessons after passing", () => {
  it("completes the course when the last lesson is marked after a pass", async () => {
    const { ALL_COURSES } = await import("@/data/income-academy");
    const { markLessonDone, recordAssessment, isCourseComplete, EMPTY_ACADEMY } = await import("./progress");
    const c = ALL_COURSES[0];
    let s = EMPTY_ACADEMY;
    for (const l of c.lessons.slice(0, -1)) s = markLessonDone(s, c.slug, l.slug);
    s = recordAssessment(s, c.slug, c.lessons.length, c.lessons.length);
    expect(isCourseComplete(s, c.slug)).toBe(false);
    expect(s.courses[c.slug].completedAt).toBeUndefined();
    s = markLessonDone(s, c.slug, c.lessons[c.lessons.length - 1].slug);
    expect(isCourseComplete(s, c.slug)).toBe(true);
    expect(s.courses[c.slug].completedAt).toBeTruthy();
  });
});

import { ALL_COURSES, PASS_MARK, getCourse } from "@/data/income-academy";

/** One course's progress. Lesson slugs are saved, so slugs must never be renamed. */
export interface CourseProgress {
  lessons: string[];
  lastLesson?: string;
  assessment?: { score: number; total: number; passed: boolean; at: string };
  completedAt?: string;
  saved?: boolean;
  startedAt?: string;
}

export interface FinderRecord {
  answers: Record<string, string | string[]>;
  results: string[];
  at: string;
}

export interface AcademyState {
  courses: Record<string, CourseProgress>;
  finder?: FinderRecord;
}

export const EMPTY_ACADEMY: AcademyState = { courses: {} };

const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

/** Cleans anything read from storage or the database, dropping unknown courses and lessons. */
export function normalizeAcademy(raw: unknown): AcademyState {
  if (!raw || typeof raw !== "object") return { courses: {} };
  const r = raw as Record<string, unknown>;
  const out: AcademyState = { courses: {} };
  const courses = (r.courses && typeof r.courses === "object" ? r.courses : {}) as Record<string, unknown>;
  for (const [slug, value] of Object.entries(courses)) {
    const course = getCourse(slug);
    if (!course || !value || typeof value !== "object") continue;
    const v = value as Record<string, unknown>;
    const known = new Set(course.lessons.map((l) => l.slug));
    const p: CourseProgress = { lessons: isStrArr(v.lessons) ? Array.from(new Set(v.lessons.filter((s) => known.has(s)))) : [] };
    if (typeof v.lastLesson === "string" && known.has(v.lastLesson)) p.lastLesson = v.lastLesson;
    if (typeof v.completedAt === "string") p.completedAt = v.completedAt;
    if (typeof v.startedAt === "string") p.startedAt = v.startedAt;
    if (v.saved === true) p.saved = true;
    const a = v.assessment as Record<string, unknown> | undefined;
    if (a && typeof a.score === "number" && typeof a.total === "number" && typeof a.at === "string") {
      p.assessment = { score: a.score, total: a.total, passed: a.total > 0 && a.score / a.total >= PASS_MARK, at: a.at };
    }
    out.courses[slug] = p;
  }
  const f = r.finder as Record<string, unknown> | undefined;
  if (f && isStrArr(f.results) && typeof f.at === "string" && f.answers && typeof f.answers === "object") {
    out.finder = { answers: f.answers as FinderRecord["answers"], results: f.results.filter((s) => !!getCourse(s)), at: f.at };
  }
  return out;
}

const touch = (s: AcademyState, slug: string): CourseProgress =>
  s.courses[slug] ?? { lessons: [], startedAt: new Date().toISOString() };

export function markLessonDone(s: AcademyState, courseSlug: string, lessonSlug: string): AcademyState {
  const course = getCourse(courseSlug);
  if (!course || !course.lessons.some((l) => l.slug === lessonSlug)) return s;
  const p = touch(s, courseSlug);
  const lessons = p.lessons.includes(lessonSlug) ? p.lessons : [...p.lessons, lessonSlug];
  const next: CourseProgress = { ...p, lessons, lastLesson: lessonSlug };
  // Passing the assessment first and finishing the last lesson after still completes the course.
  if (!next.completedAt && next.assessment?.passed && lessonsDone(next, courseSlug) === course.lessons.length) next.completedAt = new Date().toISOString();
  return { ...s, courses: { ...s.courses, [courseSlug]: next } };
}

export function setLastLesson(s: AcademyState, courseSlug: string, lessonSlug: string): AcademyState {
  if (!getCourse(courseSlug)) return s;
  const p = touch(s, courseSlug);
  if (p.lastLesson === lessonSlug && s.courses[courseSlug]) return s;
  return { ...s, courses: { ...s.courses, [courseSlug]: { ...p, lastLesson: lessonSlug } } };
}

export function toggleSaved(s: AcademyState, courseSlug: string): AcademyState {
  if (!getCourse(courseSlug)) return s;
  const p = touch(s, courseSlug);
  return { ...s, courses: { ...s.courses, [courseSlug]: { ...p, saved: !p.saved } } };
}

export function recordAssessment(s: AcademyState, courseSlug: string, score: number, total: number): AcademyState {
  const course = getCourse(courseSlug);
  if (!course || total <= 0) return s;
  const p = touch(s, courseSlug);
  const at = new Date().toISOString();
  const passed = score / total >= PASS_MARK;
  // A lower retake never replaces a pass.
  const keepOld = p.assessment?.passed && !passed;
  const assessment = keepOld ? p.assessment : { score, total, passed, at };
  const next: CourseProgress = { ...p, assessment };
  if (lessonsDone(next, courseSlug) === course.lessons.length && assessment?.passed && !next.completedAt) next.completedAt = at;
  return { ...s, courses: { ...s.courses, [courseSlug]: next } };
}

export function lessonsDone(p: CourseProgress | undefined, courseSlug: string): number {
  const course = getCourse(courseSlug);
  if (!course || !p) return 0;
  return course.lessons.filter((l) => p.lessons.includes(l.slug)).length;
}

/** 0 to 100. Lessons count for 90%, the passed assessment for the last 10%. */
export function coursePercent(s: AcademyState, courseSlug: string): number {
  const course = getCourse(courseSlug);
  const p = s.courses[courseSlug];
  if (!course || !p) return 0;
  const lessonsPart = (lessonsDone(p, courseSlug) / course.lessons.length) * 90;
  return Math.round(lessonsPart + (p.assessment?.passed ? 10 : 0));
}

export function isCourseComplete(s: AcademyState, courseSlug: string): boolean {
  const course = getCourse(courseSlug);
  const p = s.courses[courseSlug];
  return !!course && !!p && lessonsDone(p, courseSlug) === course.lessons.length && !!p.assessment?.passed;
}

export function readyForAssessment(s: AcademyState, courseSlug: string): boolean {
  const course = getCourse(courseSlug);
  return !!course && lessonsDone(s.courses[courseSlug], courseSlug) === course.lessons.length;
}

/** The next lesson to open: the first unfinished one, or null when all are done. */
export function nextLessonSlug(s: AcademyState, courseSlug: string): string | null {
  const course = getCourse(courseSlug);
  if (!course) return null;
  const done = s.courses[courseSlug]?.lessons ?? [];
  return course.lessons.find((l) => !done.includes(l.slug))?.slug ?? null;
}

export interface AcademySummary {
  started: number;
  completed: number;
  lessonsDone: number;
  inProgress: string[];
  saved: string[];
  completedSlugs: string[];
}

export function academySummary(s: AcademyState): AcademySummary {
  const inProgress: string[] = [];
  const saved: string[] = [];
  const completedSlugs: string[] = [];
  let total = 0;
  for (const c of ALL_COURSES) {
    const p = s.courses[c.slug];
    if (!p) continue;
    const n = lessonsDone(p, c.slug);
    total += n;
    if (isCourseComplete(s, c.slug)) completedSlugs.push(c.slug);
    else if (n > 0) inProgress.push(c.slug);
    if (p.saved) saved.push(c.slug);
  }
  return { started: inProgress.length + completedSlugs.length, completed: completedSlugs.length, lessonsDone: total, inProgress, saved, completedSlugs };
}

/** Bloom stages for the achievements section: grows with lessons finished across the academy. */
export const BLOOM_STAGES = [
  { at: 0, name: "Seed" },
  { at: 1, name: "Sprout" },
  { at: 6, name: "Seedling" },
  { at: 15, name: "Budding" },
  { at: 30, name: "Blooming" },
  { at: 60, name: "Full bloom" },
] as const;

export function bloomStage(lessons: number) {
  let current: (typeof BLOOM_STAGES)[number] = BLOOM_STAGES[0];
  for (const s of BLOOM_STAGES) if (lessons >= s.at) current = s;
  const next = BLOOM_STAGES.find((s) => s.at > lessons) ?? null;
  return { current, next };
}

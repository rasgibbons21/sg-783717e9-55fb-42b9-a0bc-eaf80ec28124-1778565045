import type { IncomeCourse, KnowledgeCheck, OpportunityTag } from "./types";
import { DIGITAL_PRODUCTS } from "./courses/digital-products";
import { PRINTABLES, CANVA_TEMPLATES, KDP, PRINT_ON_DEMAND } from "./courses/creative";
import { AFFILIATE, SOCIAL_MEDIA, FACELESS_YOUTUBE, UGC } from "./courses/marketing";
import { FREELANCE_WRITING, VIRTUAL_ASSISTANCE, AI_SERVICES, ONLINE_TUTORING, LOCAL_SERVICES, WEBSITE_SERVICES } from "./courses/services";
import { ONLINE_COURSES, AUDIO_PRODUCTS, DIGITAL_STORE } from "./courses/products";

export type { IncomeCourse, IncomeLesson, KnowledgeCheck, OpportunityTag } from "./types";

/** All 18 Income Academy pathways, in their numbered order. */
export const ALL_COURSES: IncomeCourse[] = [
  DIGITAL_PRODUCTS,
  PRINTABLES,
  CANVA_TEMPLATES,
  KDP,
  PRINT_ON_DEMAND,
  AFFILIATE,
  FREELANCE_WRITING,
  VIRTUAL_ASSISTANCE,
  SOCIAL_MEDIA,
  FACELESS_YOUTUBE,
  ONLINE_COURSES,
  AI_SERVICES,
  AUDIO_PRODUCTS,
  DIGITAL_STORE,
  UGC,
  ONLINE_TUTORING,
  LOCAL_SERVICES,
  WEBSITE_SERVICES,
].sort((a, b) => a.number - b.number);

export const FLAGSHIP_SLUG = "digital-products";

export function getCourse(slug: string): IncomeCourse | undefined {
  return ALL_COURSES.find((c) => c.slug === slug);
}

export function getLesson(courseSlug: string, lessonSlug: string) {
  const course = getCourse(courseSlug);
  if (!course) return undefined;
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (index < 0) return undefined;
  return {
    course,
    lesson: course.lessons[index],
    index,
    prev: course.lessons[index - 1],
    next: course.lessons[index + 1],
  };
}

/** The filter chips on the Explore section. "all" shows every course. */
export const FILTERS: { id: "all" | OpportunityTag; label: string }[] = [
  { id: "all", label: "All" },
  { id: "beginner", label: "Beginner friendly" },
  { id: "low-cost", label: "Low startup cost" },
  { id: "digital", label: "Digital products" },
  { id: "creative", label: "Creative" },
  { id: "service", label: "Service based" },
  { id: "content", label: "Content creation" },
  { id: "ecommerce", label: "E-commerce" },
  { id: "flexible", label: "Flexible schedule" },
  { id: "advanced", label: "Advanced skills" },
];

export function filterCourses(courses: IncomeCourse[], filter: "all" | OpportunityTag, query: string): IncomeCourse[] {
  const q = query.trim().toLowerCase();
  return courses.filter((c) => {
    if (filter !== "all" && !c.tags.includes(filter)) return false;
    if (!q) return true;
    return [c.title, c.pathway, c.blurb, c.description, c.tool.label].some((t) => t.toLowerCase().includes(q));
  });
}

/** The final assessment: the second check of every lesson, so it never repeats the in-lesson question. */
export function finalAssessment(course: IncomeCourse): (KnowledgeCheck & { lesson: string })[] {
  return course.lessons
    .map((l) => (l.checks[1] ? { ...l.checks[1], lesson: l.title } : null))
    .filter((c): c is KnowledgeCheck & { lesson: string } => c !== null);
}

export const PASS_MARK = 0.7;

export function formatCost(c: IncomeCourse): string {
  const { low, high } = c.startupCost;
  return low === 0 ? `$0 to $${high}` : `$${low} to $${high}`;
}

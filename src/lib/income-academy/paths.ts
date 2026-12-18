import type { GetStaticPaths, GetStaticProps } from "next";
import { ALL_COURSES } from "@/data/income-academy";
import { withLocales } from "@/i18n/paths";

/** Static paths for every course page. */
export const courseStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: withLocales(ALL_COURSES.map((c) => ({ params: { course: c.slug } })), locales),
  fallback: false,
});

export const courseStaticProps: GetStaticProps<{ slug: string }> = async ({ params }) => ({
  props: { slug: String(params?.course) },
});

/** Static paths for every lesson page. */
export const lessonStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: withLocales(ALL_COURSES.flatMap((c) => c.lessons.map((l) => ({ params: { course: c.slug, lesson: l.slug } }))), locales),
  fallback: false,
});

export const lessonStaticProps: GetStaticProps<{ slug: string; lesson: string }> = async ({ params }) => ({
  props: { slug: String(params?.course), lesson: String(params?.lesson) },
});

/** A short, stable reference made from the course, the learner and the day she finished. */
export function academyCertificateId(slug: string, who: string, completedAt: string): string {
  let h = 2166136261;
  for (const ch of `${slug}|${who}|${completedAt}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const initials = slug
    .split("-")
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return `SBW-IA-${initials}-${h.toString(36).toUpperCase().padStart(7, "0")}`;
}

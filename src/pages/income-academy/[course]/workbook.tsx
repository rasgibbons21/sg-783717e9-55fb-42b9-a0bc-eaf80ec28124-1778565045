import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { formatCost, getCourse } from "@/data/income-academy";
import { readNote } from "@/lib/income-academy/useIncomeAcademy";
import { courseStaticPaths, courseStaticProps } from "@/lib/income-academy/paths";

export const getStaticPaths = courseStaticPaths;
export const getStaticProps = courseStaticProps;

export default function WorkbookPage({ slug }: { slug: string }) {
  const course = getCourse(slug)!;
  const { userId } = useSubscription();
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    const out: Record<string, string> = {};
    for (const l of course.lessons) out[l.slug] = readNote(userId, `${slug}/${l.slug}`);
    setNotes(out);
  }, [userId, slug, course.lessons]);

  return (
    <>
      <SEO title={`${course.title} workbook`} description={`Assignments, checklist and project for ${course.title}.`} />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6 print:max-w-none print:p-0">
          <div className="flex items-center justify-between gap-3 print:hidden">
            <Link href={`/income-academy/${slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              <ArrowLeft className="h-4 w-4" aria-hidden /> {course.title}
            </Link>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              <Printer className="h-4 w-4" aria-hidden /> Print or save as PDF
            </button>
          </div>

          <header className="mt-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">SheBlooms Income Academy workbook</p>
            <h1 className="font-serif text-3xl font-semibold">{course.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {course.lessons.length} lessons · rough startup cost {formatCost(course)} ({course.startupCost.assumes})
            </p>
          </header>

          <section className="mt-6">
            <h2 className="font-serif text-xl font-semibold">Lesson assignments</h2>
            <ol className="mt-3 space-y-5">
              {course.lessons.map((l, i) => (
                <li key={l.slug} className="break-inside-avoid rounded-2xl border border-border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Lesson {i + 1}: {l.title}</p>
                  <p className="mt-1 font-semibold">{l.assignment.title}</p>
                  <p className="text-sm">{l.assignment.prompt}</p>
                  {notes[l.slug] ? (
                    <p className="mt-2 whitespace-pre-wrap rounded-xl bg-secondary p-3 text-sm">{notes[l.slug]}</p>
                  ) : (
                    <div className="mt-2 space-y-5 pt-2" aria-hidden>
                      <div className="border-b border-dashed border-border" />
                      <div className="border-b border-dashed border-border" />
                      <div className="border-b border-dashed border-border" />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-8 break-inside-avoid">
            <h2 className="font-serif text-xl font-semibold">Startup checklist</h2>
            <ul className="mt-2 space-y-1.5">
              {course.checklist.map((c) => (
                <li key={c} className="flex gap-2 text-sm">
                  <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-foreground/40" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 break-inside-avoid">
            <h2 className="font-serif text-xl font-semibold">Recommended tools</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {course.tools.map((t) => (
                <li key={t.name}>
                  <strong>{t.name}</strong> ({t.cost}): {t.use}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 break-inside-avoid">
            <h2 className="font-serif text-xl font-semibold">Practical project: {course.project.title}</h2>
            <p className="mt-1 text-sm">{course.project.brief}</p>
            <ul className="mt-2 space-y-1.5">
              {course.project.deliverables.map((d) => (
                <li key={d} className="flex gap-2 text-sm">
                  <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-foreground/40" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          </section>

          <p className="mt-8 text-xs text-muted-foreground">
            Educational material from She Blooms Wealth. It teaches skills and steps; it does not promise any income. Your answers are taken from this device.
          </p>
        </div>
      </Layout>
    </>
  );
}

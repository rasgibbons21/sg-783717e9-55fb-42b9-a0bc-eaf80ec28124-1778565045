import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { GLOSSARY } from "@/data/glossary";
import { getLesson } from "@/data/lessons-stocks";

export default function GlossaryPage() {
  const [query, setQuery] = useState("");
  const terms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...GLOSSARY]
      .sort((a, b) => a.term.localeCompare(b.term))
      .filter((item) => !q || item.term.toLowerCase().includes(q) || item.meaning.toLowerCase().includes(q));
  }, [query]);

  return (
    <>
      <SEO title="Trading glossary - She Blooms Wealth" description="Stock, ETF and options terms explained in plain words." />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <p className="text-sm font-semibold text-muted-foreground">Bloom Academy</p>
          <h1 className="mt-1 text-3xl font-semibold text-foreground">Glossary</h1>
          <p className="mt-2 text-base text-muted-foreground">Trading words in plain English. Tap a lesson to learn more.</p>

          <label className="mt-5 flex h-12 items-center gap-2 rounded-full border border-border bg-card px-4">
            <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">Search the glossary</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a word"
              className="h-full flex-1 bg-transparent text-base text-foreground outline-none"
            />
          </label>

          <dl className="mt-6 space-y-3">
            {terms.map((item) => {
              const lesson = item.lesson ? getLesson(item.lesson) : undefined;
              return (
                <div key={item.term} className="rounded-2xl border border-border bg-card p-4">
                  <dt className="text-lg font-semibold text-foreground">{item.term}</dt>
                  <dd className="mt-1 text-base leading-relaxed text-muted-foreground">{item.meaning}</dd>
                  {lesson && (
                    <dd className="mt-2">
                      <Link href={`/lessons/${lesson.slug}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                        Lesson: {lesson.title}
                      </Link>
                    </dd>
                  )}
                </div>
              );
            })}
            {terms.length === 0 && <p className="text-base text-muted-foreground">No word matches that yet.</p>}
          </dl>
        </div>
      </Layout>
    </>
  );
}

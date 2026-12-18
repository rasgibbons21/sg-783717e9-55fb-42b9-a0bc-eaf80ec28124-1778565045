import { useEffect, useState } from "react";
import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import { ArrowLeft, Printer, RotateCcw } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { getCourse } from "@/data/income-academy";
import { PLANNERS, getPlanner, type PlannerValues } from "@/data/income-academy/planners";
import { withLocales } from "@/i18n/paths";

export const getStaticPaths: GetStaticPaths = async ({ locales }) => ({ paths: withLocales(PLANNERS.map((p) => ({ params: { id: p.id } })), locales), fallback: false });
export const getStaticProps: GetStaticProps<{ id: string }> = async ({ params }) => ({ props: { id: String(params?.id) } });

const storageKey = (userId: string | null, id: string) => `sbw-planner-${id}-${userId ?? "guest"}`;

function fmt(n: number, format: "money" | "number" | "hours") {
  if (format === "money") return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
  if (format === "hours") return `${n.toLocaleString(undefined, { maximumFractionDigits: 1 })} hrs`;
  return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

export default function PlannerPage({ id }: { id: string }) {
  const def = getPlanner(id)!;
  const course = getCourse(def.course);
  const { userId } = useSubscription();
  const [values, setValues] = useState<PlannerValues>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(userId, id));
      setValues(raw ? (JSON.parse(raw) as PlannerValues) : {});
    } catch {
      setValues({});
    }
    setReady(true);
  }, [userId, id]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey(userId, id), JSON.stringify(values));
    } catch {
      /* storage full or blocked: the page still works, it just won't remember */
    }
  }, [values, ready, userId, id]);

  const set = (field: string, v: string) => setValues((s) => ({ ...s, [field]: v.slice(0, 2000) }));

  return (
    <>
      <SEO title={def.title} description={def.intro} />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <div className="flex items-center justify-between gap-3 print:hidden">
            {course ? (
              <Link href={`/income-academy/${course.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                <ArrowLeft className="h-4 w-4" aria-hidden /> {course.title}
              </Link>
            ) : (
              <Link href="/income-academy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                <ArrowLeft className="h-4 w-4" aria-hidden /> Income Academy
              </Link>
            )}
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1.5 text-sm font-semibold text-primary">
              <Printer className="h-4 w-4" aria-hidden /> Print
            </button>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold">{def.title}</h1>
          <p className="mt-1 text-muted-foreground">{def.intro}</p>

          <form className="mt-6 space-y-6" onSubmit={(e) => e.preventDefault()}>
            {def.sections.map((sec) => (
              <fieldset key={sec.heading} className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] break-inside-avoid">
                <legend className="px-1 font-serif text-lg font-semibold">{sec.heading}</legend>
                <div className="mt-2 space-y-4">
                  {sec.fields.map((f) => {
                    const inputId = `${def.id}-${f.id}`;
                    const common = "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";
                    return (
                      <div key={f.id}>
                        <label htmlFor={inputId} className="block text-sm font-semibold">
                          {f.label}
                        </label>
                        {f.hint && <p className="text-xs text-muted-foreground">{f.hint}</p>}
                        {f.kind === "text" && <input id={inputId} className={`${common} mt-1`} value={values[f.id] ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.id, e.target.value)} />}
                        {f.kind === "textarea" && <textarea id={inputId} rows={3} className={`${common} mt-1`} value={values[f.id] ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.id, e.target.value)} />}
                        {f.kind === "list" && (
                          <textarea id={inputId} rows={f.rows} className={`${common} mt-1`} value={values[f.id] ?? ""} placeholder={f.placeholder ? `${f.placeholder}\n…` : "One per line"} onChange={(e) => set(f.id, e.target.value)} />
                        )}
                        {f.kind === "number" && (
                          <div className="mt-1 flex items-center gap-2">
                            {f.prefix && <span className="text-sm text-muted-foreground">{f.prefix}</span>}
                            <input id={inputId} inputMode="decimal" className={`${common} max-w-[10rem]`} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value.replace(/[^0-9.,]/g, ""))} />
                            {f.suffix && <span className="text-sm text-muted-foreground">{f.suffix}</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </form>

          {def.totals && def.totals.length > 0 && (
            <section aria-labelledby="totals" className="mt-6 rounded-2xl bg-secondary p-4" aria-live="polite">
              <h2 id="totals" className="font-semibold">
                Your numbers
              </h2>
              <dl className="mt-2 space-y-1 text-sm">
                {def.totals.map((t) => {
                  const v = t.value(values);
                  return (
                    <div key={t.label} className="flex justify-between gap-3">
                      <dt>{t.label}</dt>
                      <dd className="font-semibold">{v === null ? "Fill in the numbers above" : fmt(v, t.format)}</dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">Worked out only from what you typed. It isn&apos;t a forecast of what you&apos;ll earn.</p>
            </section>
          )}

          <div className="mt-6">
            <PansySays pose="laptop">{def.tip}</PansySays>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm print:hidden">
            <span className="text-muted-foreground">Saved on this device as you type.</span>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Clear everything on this planner?")) setValues({});
              }}
              className="inline-flex items-center gap-1 font-semibold text-primary"
            >
              <RotateCcw className="h-4 w-4" aria-hidden /> Start over
            </button>
          </div>
        </div>
      </Layout>
    </>
  );
}

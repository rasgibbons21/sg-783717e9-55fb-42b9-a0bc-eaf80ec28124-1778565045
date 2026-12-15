import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { buildCalendar } from "@/lib/business/contentCalendar";
import { downloadCsv, useDeviceState } from "@/lib/business/localStore";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarData {
  month: string;
  days: number[];
  pillars: string;
  ideas: Record<string, string>;
  done: Record<string, boolean>;
}

const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function ContentCalendarPage() {
  const { userId } = useSubscription();
  const [data, setData] = useDeviceState<CalendarData>(`sbw-content-calendar-${userId ?? "guest"}`, {
    month: thisMonth(),
    days: [1, 3, 5],
    pillars: "Helpful tip\nBehind the scenes\nCustomer question\nYour offer",
    ideas: {},
    done: {},
  });

  const slots = useMemo(() => buildCalendar({ month: data.month, days: data.days, pillars: data.pillars.split("\n") }), [data.month, data.days, data.pillars]);
  const doneCount = slots.filter((s) => data.done[s.date]).length;

  const toggleDay = (d: number) => setData((p) => ({ ...p, days: p.days.includes(d) ? p.days.filter((x) => x !== d) : [...p.days, d].sort() }));

  return (
    <>
      <SEO title="Content calendar" description="Plan a month of posts in a few minutes. Saved on your device." />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="flex items-center justify-between gap-3 print:hidden">
            <Link href="/income-academy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Income Academy
            </Link>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => downloadCsv(`content-calendar-${data.month}.csv`, [["Date", "Theme", "Post idea", "Posted"], ...slots.map((s) => [s.date, s.pillar, data.ideas[s.date] ?? "", data.done[s.date] ? "yes" : "no"])])}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1.5 text-sm font-semibold text-primary"
              >
                <Download className="h-4 w-4" aria-hidden /> CSV
              </button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1.5 text-sm font-semibold text-primary">
                <Printer className="h-4 w-4" aria-hidden /> Print
              </button>
            </div>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold">Content calendar</h1>
          <p className="text-muted-foreground">Choose your posting days and themes, then fill in one idea per day.</p>

          <section className="mt-5 grid gap-4 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] sm:grid-cols-2 print:hidden">
            <label className="block text-sm font-semibold">
              Month
              <input type="month" value={data.month} onChange={(e) => setData((p) => ({ ...p, month: e.target.value }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal" />
            </label>
            <fieldset>
              <legend className="text-sm font-semibold">Posting days</legend>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {WEEKDAYS.map((w, i) => (
                  <button key={w} type="button" aria-pressed={data.days.includes(i)} onClick={() => toggleDay(i)} className={`rounded-full px-3 py-1.5 text-sm ${data.days.includes(i) ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    {w}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm font-semibold sm:col-span-2">
              Themes to rotate (one per line)
              <textarea rows={4} value={data.pillars} onChange={(e) => setData((p) => ({ ...p, pillars: e.target.value.slice(0, 1000) }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal" />
            </label>
          </section>

          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            {slots.length} posts planned · {doneCount} posted
          </p>
          {slots.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-card p-6 text-center text-muted-foreground">Pick at least one posting day to see your calendar.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {slots.map((s) => {
                const d = new Date(`${s.date}T12:00:00Z`);
                return (
                  <li key={s.date} className="flex items-start gap-3 rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)] break-inside-avoid">
                    <div className="w-14 shrink-0 text-center">
                      <p className="text-xs uppercase text-muted-foreground">{WEEKDAYS[d.getUTCDay()]}</p>
                      <p className="font-serif text-xl font-semibold">{d.getUTCDate()}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{s.pillar}</p>
                      <input
                        aria-label={`Post idea for ${s.date}`}
                        value={data.ideas[s.date] ?? ""}
                        placeholder="Your post idea"
                        onChange={(e) => setData((p) => ({ ...p, ideas: { ...p.ideas, [s.date]: e.target.value.slice(0, 300) } }))}
                        className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
                      />
                    </div>
                    <label className="flex shrink-0 items-center gap-1 pt-5 text-xs">
                      <input type="checkbox" checked={!!data.done[s.date]} onChange={(e) => setData((p) => ({ ...p, done: { ...p.done, [s.date]: e.target.checked } }))} />
                      Posted
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-6 print:hidden">
            <PansySays pose="laptop">Three good posts a week you can keep up beats daily posts you abandon by week two.</PansySays>
          </div>
          <p className="mt-3 text-xs text-muted-foreground print:hidden">Saved on this device as you type.</p>
        </div>
      </Layout>
    </>
  );
}

import Link from "next/link";
import { ArrowLeft, ExternalLink, Printer } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { LAUNCH_STAGES } from "@/data/income-academy/launchSteps";
import { useDeviceState } from "@/lib/business/localStore";

interface LaunchData {
  business: string;
  target: string;
  done: Record<string, boolean>;
  notes: Record<string, string>;
}

export default function LaunchPlannerPage() {
  const { userId } = useSubscription();
  const [data, setData] = useDeviceState<LaunchData>(`sbw-launch-planner-${userId ?? "guest"}`, { business: "", target: "", done: {}, notes: {} });
  const total = LAUNCH_STAGES.reduce((n, s) => n + s.steps.length, 0);
  const done = LAUNCH_STAGES.reduce((n, s) => n + s.steps.filter((st) => data.done[`${s.id}.${st.id}`]).length, 0);
  const daysLeft = data.target ? Math.ceil((new Date(`${data.target}T00:00:00`).getTime() - Date.now()) / 86400000) : null;

  return (
    <>
      <SEO title="Business launch planner" description="A checklist from idea to first customer, saved on your device." />
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-6">
          <div className="flex items-center justify-between print:hidden">
            <Link href="/income-academy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Income Academy
            </Link>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1.5 text-sm font-semibold text-primary">
              <Printer className="h-4 w-4" aria-hidden /> Print
            </button>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold">Business launch planner</h1>

          <section className="mt-4 grid gap-3 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Business or product
              <input value={data.business} onChange={(e) => setData((p) => ({ ...p, business: e.target.value.slice(0, 120) }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal" />
            </label>
            <label className="text-sm font-semibold">
              Target launch date
              <input type="date" value={data.target} onChange={(e) => setData((p) => ({ ...p, target: e.target.value }))} className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 font-normal" />
            </label>
            <div className="sm:col-span-2">
              <ProgressBar value={done / total} label={`${done} of ${total} steps done${daysLeft !== null ? ` · ${daysLeft >= 0 ? `${daysLeft} days to launch` : "launch date has passed"}` : ""}`} />
            </div>
          </section>

          {LAUNCH_STAGES.map((stage, si) => (
            <section key={stage.id} className="mt-6 break-inside-avoid">
              <h2 className="font-serif text-xl font-semibold">
                {si + 1}. {stage.title}
              </h2>
              <ul className="mt-2 space-y-2">
                {stage.steps.map((st) => {
                  const key = `${stage.id}.${st.id}`;
                  return (
                    <li key={key} className="rounded-2xl bg-card p-3 shadow-[var(--bloom-shadow)]">
                      <label className="flex items-start gap-3">
                        <input type="checkbox" className="mt-1 h-4 w-4" checked={!!data.done[key]} onChange={(e) => setData((p) => ({ ...p, done: { ...p.done, [key]: e.target.checked } }))} />
                        <span className={`flex-1 text-sm ${data.done[key] ? "text-muted-foreground line-through" : ""}`}>{st.text}</span>
                      </label>
                      {st.href && (
                        <Link href={st.href} className="ml-7 mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary print:hidden">
                          Open the tool <ExternalLink className="h-3 w-3" aria-hidden />
                        </Link>
                      )}
                      <input
                        aria-label={`Notes for: ${st.text}`}
                        placeholder="Notes"
                        value={data.notes[key] ?? ""}
                        onChange={(e) => setData((p) => ({ ...p, notes: { ...p.notes, [key]: e.target.value.slice(0, 500) } }))}
                        className="ml-7 mt-2 w-[calc(100%-1.75rem)] rounded-lg border border-border bg-background px-2 py-1 text-xs"
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <div className="mt-6 print:hidden">
            <PansySays pose="encouraging">You don&apos;t need everything perfect to launch. You need it working, honest and clear.</PansySays>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Saved on this device as you go.</p>
        </div>
      </Layout>
    </>
  );
}

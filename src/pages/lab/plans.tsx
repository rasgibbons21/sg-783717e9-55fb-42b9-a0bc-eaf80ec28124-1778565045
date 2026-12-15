import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Check, Sprout } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { SeedLoader } from "@/components/lab/LabBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { usePaymentProvider } from "@/lib/payments/usePaymentProvider";
import { practiceFetch } from "@/lib/practice/api";
import { LAB_PLANS, type LabPlanId } from "@/lib/lab/plans";
import { useLabPlan } from "@/lib/lab/useLabPlan";

const ORDER: LabPlanId[] = ["free", "pro", "founding"];

export default function LabPlans() {
  const router = useRouter();
  const { userId } = useSubscription();
  const { canShowExternalPayment } = usePaymentProvider();
  const { plan, checkout, loaded, refresh } = useLabPlan();
  const [busy, setBusy] = useState<LabPlanId | null>(null);
  const [error, setError] = useState("");
  const status = typeof router.query.checkout === "string" ? router.query.checkout : "";

  // After a successful checkout the webhook can take a few seconds, so look again a few times.
  useEffect(() => {
    if (status !== "success") return;
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      void refresh();
      if (n >= 6) clearInterval(t);
    }, 3000);
    return () => clearInterval(t);
  }, [status, refresh]);

  const buy = async (id: "pro" | "founding") => {
    setBusy(id);
    setError("");
    const r = await practiceFetch<{ url?: string }>("/api/lab/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: id }),
    });
    if (r.ok && r.data.url) {
      window.location.href = r.data.url;
      return;
    }
    setError(r.data.error || "Checkout couldn't start. Please try again.");
    setBusy(null);
  };

  const open = canShowExternalPayment && (checkout === "test" || checkout === "live");

  return (
    <>
      <SEO title="Plans | Bloom Product Lab" description="Bloom Product Lab plans: start free, or go further with Pro or a Founding Member lifetime plan." />
      <Layout>
        <div className="mx-auto max-w-5xl px-4 py-6">
          <Link href="/lab" className="inline-block text-sm font-semibold text-primary hover:underline">← Back to the Lab</Link>
          <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-primary">
            <Sprout className="h-4 w-4" aria-hidden /> Bloom Product Lab plans
          </p>
          <h1 className="font-serif text-3xl font-semibold">Start free. Grow when you're ready.</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Every plan includes the Income Academy. The Lab helps you research and build; it can't promise sales or income.</p>

          {checkout === "test" && open && (
            <p className="mt-4 rounded-xl bg-secondary p-3 text-sm" role="status">
              Test mode: checkout uses Stripe's test system and no real money is charged.
            </p>
          )}
          {status === "success" && (
            <p className="mt-4 rounded-xl bg-secondary p-3 text-sm" role="status">
              {plan === "free" ? "Thank you! Your plan is being set up and will show here in a moment." : `You're on ${LAB_PLANS[plan].name}. Thank you!`}
            </p>
          )}
          {status === "cancelled" && <p className="mt-4 rounded-xl bg-secondary p-3 text-sm" role="status">Checkout was cancelled. Nothing was charged.</p>}
          {error && <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive" role="alert">{error}</p>}

          {!loaded ? (
            <SeedLoader />
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {ORDER.map((id) => {
                const p = LAB_PLANS[id];
                const current = plan === id;
                const covered = plan === "founding" && id === "pro";
                return (
                  <section key={id} className={`flex flex-col rounded-2xl bg-card p-5 shadow-[var(--bloom-shadow)] ${id === "founding" ? "ring-2 ring-primary" : ""}`}>
                    <h2 className="font-serif text-xl font-semibold">{p.name}</h2>
                    <p className="mt-1 text-2xl font-semibold">{p.price}</p>
                    <ul className="mt-4 flex-1 space-y-2 text-sm">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />{f}</li>
                      ))}
                    </ul>
                    <div className="mt-5">
                      {current ? (
                        <p className="rounded-full bg-secondary px-4 py-2 text-center text-sm font-semibold">Your plan</p>
                      ) : id === "free" || covered ? null : !userId ? (
                        <Link href="/onboarding?mode=login" className="block rounded-full border border-primary px-4 py-2 text-center font-semibold text-primary">Sign in to choose</Link>
                      ) : !canShowExternalPayment ? (
                        <p className="text-center text-sm text-muted-foreground">Plans can't be bought in the app yet.</p>
                      ) : !open ? (
                        <p className="text-center text-sm text-muted-foreground">Opening soon.</p>
                      ) : (
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => void buy(id as "pro" | "founding")}
                          className="w-full rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60"
                        >
                          {busy === id ? "Opening checkout…" : id === "pro" ? "Choose Pro" : "Become a Founding Member"}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
          <p className="mt-6 text-xs text-muted-foreground">Payments are handled securely by Stripe. Pro renews monthly until you cancel. Idea session limits keep the Lab fair and affordable for everyone.</p>
        </div>
      </Layout>
    </>
  );
}

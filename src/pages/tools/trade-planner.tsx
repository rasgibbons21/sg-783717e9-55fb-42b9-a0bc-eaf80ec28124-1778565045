import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { normalizeSymbol, planTrade } from "@/lib/tradePlanner";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

function Field({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
        className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-3 text-base text-foreground outline-none focus:border-primary"
      />
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export default function TradePlannerPage() {
  const router = useRouter();
  const symbol = router.isReady ? normalizeSymbol(router.query.symbol) : null;
  const [account, setAccount] = useState("500");
  const [risk, setRisk] = useState("1");
  const [entry, setEntry] = useState("");
  const [stop, setStop] = useState("");
  const [target, setTarget] = useState("");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("sbw-planner-account") : null;
    if (saved) setAccount(saved);
  }, []);
  useEffect(() => {
    if (account) window.localStorage.setItem("sbw-planner-account", account);
  }, [account]);

  const result = useMemo(() => {
    if (!entry || !stop) return null;
    return planTrade({ account: Number(account), riskPercent: Number(risk), entry: Number(entry), stop: Number(stop), target: target ? Number(target) : undefined });
  }, [account, risk, entry, stop, target]);

  return (
    <>
      <SEO title="Trade planner - She Blooms Wealth" description="Work out position size, risk and reward before any trade. Free." />
      <Layout>
        <div className="mx-auto max-w-xl px-4 py-6">
          <h1 className="text-3xl font-semibold leading-tight text-foreground">Trade planner</h1>
          <p className="mt-1 text-base text-muted-foreground">
            {symbol ? `Planning ${symbol.replace(/^.*:/, "")}. ` : ""}Decide your risk first, then let the maths set your size.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Field label="Account size ($)" value={account} onChange={setAccount} />
            <Field label="Risk per trade (%)" value={risk} onChange={setRisk} hint="Many traders keep this at 1% or less." />
            <Field label="Entry price" value={entry} onChange={setEntry} />
            <Field label="Stop price" value={stop} onChange={setStop} hint="Where you're proven wrong." />
            <div className="col-span-2">
              <Field label="Target price (optional)" value={target} onChange={setTarget} />
            </div>
          </div>

          {!result && <p className="mt-5 text-sm text-muted-foreground">Enter an entry and a stop to see your size.</p>}
          {result && result.ok === false && <p className="mt-5 rounded-xl border border-border bg-card p-4 text-sm text-destructive">{result.error}</p>}
          {result && result.ok && (
            <section className="mt-5 rounded-2xl border border-border bg-card p-5" aria-live="polite">
              <p className="text-sm text-muted-foreground">{result.plan.direction === "long" ? "Buy" : "Short"} up to</p>
              <p className="text-4xl font-semibold text-primary">{result.plan.shares.toLocaleString()} shares</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-muted-foreground">Lose at stop</dt><dd className="font-semibold text-foreground">{money(result.plan.actualRisk)}</dd></div>
                <div><dt className="text-muted-foreground">Position value</dt><dd className="font-semibold text-foreground">{money(result.plan.positionValue)}</dd></div>
                <div><dt className="text-muted-foreground">Share of account</dt><dd className="font-semibold text-foreground">{result.plan.positionPercent}%</dd></div>
                {result.plan.reward !== undefined && (
                  <div><dt className="text-muted-foreground">Gain at target</dt><dd className="font-semibold text-foreground">{money(result.plan.reward)} ({result.plan.rewardRatio}R)</dd></div>
                )}
              </dl>
              {result.plan.positionPercent > 100 && (
                <p className="mt-3 text-sm text-muted-foreground">This is more than your account, so it would need margin. Most beginners skip trades like this.</p>
              )}
              {result.plan.rewardRatio !== undefined && result.plan.rewardRatio < 1 && (
                <p className="mt-3 text-sm text-muted-foreground">You'd risk more than you could make here. Many traders look for at least 2R.</p>
              )}
            </section>
          )}

          <Link href="/practice" className="mt-5 block rounded-2xl bg-primary p-4 text-center font-semibold text-primary-foreground">
            Try it in the practice trader
          </Link>
          <p className="mt-4 text-xs text-muted-foreground">A calculator for learning. It doesn't place trades or tell you what to buy.</p>
        </div>
      </Layout>
    </>
  );
}

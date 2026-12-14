import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { PansyPose } from "@/components/brand/PansyPose";
import { useDeviceState } from "@/components/tools/ToolBits";
import { TINT_BG } from "@/config/homeBlocks";
import { CALC_GROUPS, CALC_INFO, CALC_INFO_BY_ID, EDUCATION_NOTE } from "@/lib/calculators/catalog";
import { SAVED_KEY, readSaved, removeSaved, type SavedResult } from "@/lib/calculators/saved";

export default function CalculatorLibrary() {
  const [savedRaw, setSaved] = useDeviceState<SavedResult[]>(SAVED_KEY, []);
  const saved = readSaved(savedRaw);

  return (
    <>
      <SEO
        title="Money calculators - She Blooms Wealth"
        description="15 free money calculators: budget, savings, emergency fund, debt payoff, loans, net worth, retirement, inflation and more."
      />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <Link href="/tools" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Tools
          </Link>

          <header className="mt-3 flex items-end gap-3 overflow-hidden rounded-3xl bg-[var(--tile-butter)] px-5 pt-5">
            <div className="flex-1 pb-5">
              <h1 className="text-3xl leading-tight text-foreground">Money calculators</h1>
              <p className="mt-1 text-base text-foreground/80">
                Plain numbers for real decisions, in your own currency. What you type stays on this device.
              </p>
            </div>
            <PansyPose pose="calculator" width={112} decorative priority className="shrink-0" />
          </header>

          {saved.length > 0 && (
            <section className="mt-5" aria-labelledby="saved-heading">
              <h2 id="saved-heading" className="text-xl text-foreground">
                Saved results
              </h2>
              <ul className="mt-2 space-y-2">
                {saved.map((s) => {
                  const info = CALC_INFO_BY_ID[s.calcId];
                  if (!info) return null;
                  return (
                    <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                      <BloomIcon name={info.icon} size={36} />
                      <Link href={`/tools/calculators/${s.calcId}?saved=${s.id}`} className="min-w-0 flex-1">
                        <span className="block text-xs text-muted-foreground">
                          {info.title} · {new Date(s.at).toLocaleDateString("en-US", { day: "numeric", month: "short" })} · {s.currency}
                        </span>
                        <span className="block truncate font-semibold text-foreground">{s.headline}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSaved(removeSaved(saved, s.id))}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary"
                        aria-label={`Delete saved ${info.title} result`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {CALC_GROUPS.map((group) => (
            <section key={group} className="mt-6" aria-labelledby={`g-${group}`}>
              <h2 id={`g-${group}`} className="text-xl text-foreground">
                {group}
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {CALC_INFO.filter((c) => c.group === group).map((c) => (
                  <Link
                    key={c.id}
                    href={`/tools/calculators/${c.id}`}
                    className="flex flex-col rounded-2xl p-4 transition-transform active:scale-[0.98]"
                    style={{ background: TINT_BG[c.tint] }}
                  >
                    <BloomIcon name={c.icon} size={52} />
                    <span className="mt-2 font-semibold leading-snug text-foreground">{c.title}</span>
                    <span className="mt-0.5 text-xs text-foreground/75">{c.blurb}</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}

          <p className="mt-8 text-xs text-muted-foreground">
            {EDUCATION_NOTE} Growth projections are hypothetical, and returns are not guaranteed.
          </p>
        </div>
      </Layout>
    </>
  );
}

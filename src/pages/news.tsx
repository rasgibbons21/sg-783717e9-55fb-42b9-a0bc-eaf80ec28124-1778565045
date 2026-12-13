import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { TradingViewWidget } from "@/components/markets/TradingViewWidget";
import { cn } from "@/lib/utils";

const VIEWS = [
  { key: "stories", label: "Top stories" },
  { key: "calendar", label: "Economic calendar" },
] as const;

export default function NewsPage() {
  const [view, setView] = useState<(typeof VIEWS)[number]["key"]>("stories");

  return (
    <>
      <SEO title="Market news - She Blooms Wealth" description="Top market stories and the economic calendar, each with its source and time. Free." />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <h1 className="text-3xl leading-tight text-foreground">Market news</h1>
          <p className="mt-1 text-base text-muted-foreground">Each story shows its source and when it was published.</p>

          <div className="mt-4 flex gap-1 rounded-full bg-secondary p-1">
            {VIEWS.map((v) => (
              <button key={v.key} type="button" onClick={() => setView(v.key)} className={cn("h-10 flex-1 rounded-full text-sm font-semibold", view === v.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>
                {v.label}
              </button>
            ))}
          </div>

          <section className="mt-4 rounded-2xl border border-border bg-card p-2">
            {view === "stories" ? (
              <TradingViewWidget widget="timeline" height={640} config={{ feedMode: "all_symbols", displayMode: "regular" }} />
            ) : (
              <TradingViewWidget widget="events" height={640} config={{ importanceFilter: "0,1", countryFilter: "us,eu,gb,jp,cn,ca" }} />
            )}
          </section>
          <p className="mt-3 text-xs text-muted-foreground">
            News and calendar come from TradingView and its news partners. Headlines are not advice, and a story can be out of date by the time you read it.
          </p>
        </div>
      </Layout>
    </>
  );
}

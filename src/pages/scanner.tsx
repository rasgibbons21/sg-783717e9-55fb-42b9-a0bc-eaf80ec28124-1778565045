import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { DataSourceNote, TradingViewWidget } from "@/components/markets/TradingViewWidget";

export default function ScannerPage() {
  return (
    <>
      <SEO title="Stock scanner - She Blooms Wealth" description="Filter US stocks by price, volume, size and more. Free." />
      <Layout>
        <div className="mx-auto max-w-5xl px-4 py-6">
          <h1 className="text-3xl font-semibold leading-tight text-foreground">Stock scanner</h1>
          <p className="mt-1 text-base text-muted-foreground">
            Sort and filter US stocks to find ones worth studying. A stock on this list is something to learn from, not something to buy.
          </p>
          <section className="mt-5 rounded-2xl border border-border bg-card p-2">
            <TradingViewWidget
              widget="screener"
              height={620}
              config={{ defaultColumn: "overview", defaultScreen: "most_capitalized", market: "america", showToolbar: true }}
            />
          </section>
          <div className="mt-4">
            <DataSourceNote />
          </div>
        </div>
      </Layout>
    </>
  );
}

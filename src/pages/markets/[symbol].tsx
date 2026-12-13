import Link from "next/link";
import { useRouter } from "next/router";
import { Calculator } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { DataSourceNote, TradingViewWidget } from "@/components/markets/TradingViewWidget";
import { normalizeSymbol } from "@/lib/tradePlanner";

export default function SymbolPage() {
  const router = useRouter();
  const symbol = router.isReady ? normalizeSymbol(router.query.symbol) : null;
  const label = symbol?.replace(/^.*:/, "") ?? "";
  const isStock = symbol ? !/^(OANDA|FX|FOREXCOM|BITSTAMP|BINANCE|COINBASE|TVC|CAPITALCOM):/.test(symbol) : false;

  return (
    <>
      <SEO title={`${label || "Stock"} chart - She Blooms Wealth`} description="Study the live chart and company facts. Free." />
      <Layout>
        <div className="mx-auto max-w-5xl px-4 py-6">
          {router.isReady && !symbol && (
            <div className="rounded-2xl border border-border bg-card p-6 text-center">
              <p className="text-foreground">That ticker doesn't look right.</p>
              <Link href="/markets" className="mt-3 inline-block font-semibold text-primary">Back to Markets</Link>
            </div>
          )}

          {symbol && (
            <>
              <TradingViewWidget widget="symbol-info" height={190} config={{ symbol }} />

              <section className="mt-4 rounded-2xl border border-border bg-card p-2">
                <TradingViewWidget
                  widget="advanced-chart"
                  height={480}
                  config={{ symbol, interval: "D", timezone: "Etc/UTC", style: "1", allow_symbol_change: false, hide_side_toolbar: true, withdateranges: true, calendar: false, support_host: "https://www.tradingview.com" }}
                />
              </section>

              <Link
                href={`/tools/trade-planner?symbol=${encodeURIComponent(symbol)}`}
                className="mt-4 flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground"
              >
                <Calculator className="h-5 w-5" aria-hidden="true" />
                <span className="font-semibold">Plan a practice trade on {label}</span>
              </Link>

              {isStock && (
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <section className="rounded-2xl border border-border bg-card p-2">
                    <TradingViewWidget widget="symbol-profile" height={420} config={{ symbol }} />
                  </section>
                  <section className="rounded-2xl border border-border bg-card p-2">
                    <TradingViewWidget widget="financials" height={420} config={{ symbol, displayMode: "regular" }} />
                  </section>
                </div>
              )}

              <section className="mt-4 rounded-2xl border border-border bg-card p-2">
                <h2 className="px-2 pt-2 text-lg text-foreground">{label} news</h2>
                <TradingViewWidget widget="timeline" height={420} config={{ feedMode: "symbol", symbol, displayMode: "regular" }} />
              </section>

              <div className="mt-4">
                <DataSourceNote />
              </div>
            </>
          )}
        </div>
      </Layout>
    </>
  );
}

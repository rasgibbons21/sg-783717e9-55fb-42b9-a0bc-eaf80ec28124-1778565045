import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowRight, Search } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { DataSourceNote, TradingViewWidget } from "@/components/markets/TradingViewWidget";
import { MARKET_OVERVIEW_TABS, POPULAR_SYMBOLS, TICKER_TAPE } from "@/config/markets";
import { normalizeSymbol } from "@/lib/tradePlanner";

export default function MarketsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const open = (e: FormEvent) => {
    e.preventDefault();
    const symbol = normalizeSymbol(query);
    if (!symbol) return setError("Type a ticker like AAPL or NASDAQ:NVDA.");
    setError("");
    router.push(`/markets/${encodeURIComponent(symbol)}`);
  };

  return (
    <>
      <SEO title="Markets - She Blooms Wealth" description="Follow US stocks and indices with charts from TradingView. Free." />
      <Layout>
        <TradingViewWidget widget="ticker-tape" height={46} config={{ symbols: TICKER_TAPE, showSymbolLogo: true, displayMode: "adaptive" }} />
        <div className="mx-auto max-w-5xl px-4 py-6">
          <h1 className="text-3xl font-semibold leading-tight text-foreground">Markets</h1>
          <p className="mt-1 text-base text-muted-foreground">See what's moving, then open any stock to study its chart.</p>

          <form onSubmit={open} className="mt-5 flex gap-2">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3">
              <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a ticker, e.g. AAPL"
                className="h-11 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
                aria-label="Ticker"
                autoCapitalize="characters"
              />
            </label>
            <button type="submit" className="rounded-xl bg-primary px-4 font-semibold text-primary-foreground">Open</button>
          </form>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {POPULAR_SYMBOLS.map((s) => (
              <Link key={s} href={`/markets/${encodeURIComponent(s)}`} className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground hover:text-foreground">
                {s.replace(/^.*:/, "")}
              </Link>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-2">
              <TradingViewWidget
                widget="market-overview"
                height={460}
                config={{ tabs: MARKET_OVERVIEW_TABS, showChart: true, showSymbolLogo: true, dateRange: "1D", plotLineColorGrowing: "#2EBD85", plotLineColorFalling: "#E5626A" }}
              />
            </section>
            <section className="rounded-2xl border border-border bg-card p-2">
              <TradingViewWidget
                widget="stock-heatmap"
                height={460}
                config={{ dataSource: "SPX500", grouping: "sector", blockSize: "market_cap_basic", blockColor: "change", hasTopBar: false, isZoomEnabled: true, hasSymbolTooltip: true }}
              />
            </section>
          </div>

          <Link href="/scanner" className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-card p-4">
            <span>
              <span className="block font-semibold text-foreground">Stock scanner</span>
              <span className="block text-sm text-muted-foreground">Filter US stocks by price, volume and size.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
          </Link>
          <Link href="/news" className="mt-3 flex items-center justify-between rounded-2xl border border-border bg-card p-4">
            <span>
              <span className="block font-semibold text-foreground">Market news</span>
              <span className="block text-sm text-muted-foreground">Top stories and the economic calendar.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
          </Link>

          <div className="mt-4">
            <DataSourceNote />
          </div>
        </div>
      </Layout>
    </>
  );
}

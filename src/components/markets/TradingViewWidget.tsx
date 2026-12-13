import { memo, useEffect, useRef } from "react";

// Embeds one of TradingView's free widgets. Prices and timing come from TradingView,
// with its own branding kept, so we never show numbers we can't stand behind.
interface Props {
  widget: string; // e.g. "market-overview", "screener", "advanced-chart"
  config: Record<string, unknown>;
  height?: number;
  className?: string;
}

function TradingViewWidgetBase({ widget, config, height = 400, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const configKey = JSON.stringify(config);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    el.innerHTML = "";
    const inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget";
    inner.style.height = "100%";
    el.appendChild(inner);

    const script = document.createElement("script");
    script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${widget}.js`;
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      colorTheme: "light",
      isTransparent: true,
      locale: "en",
      width: "100%",
      height: "100%",
      ...JSON.parse(configKey),
    });
    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, [widget, configKey]);

  return (
    <div className={className} style={{ height }}>
      <div ref={host} className="tradingview-widget-container" style={{ height: "100%", width: "100%" }} />
    </div>
  );
}

export const TradingViewWidget = memo(TradingViewWidgetBase);

export function DataSourceNote() {
  return (
    <p className="text-xs text-muted-foreground">
      Prices and charts come from TradingView. Some markets are delayed, and each panel shows its own timing. For learning only, not advice.
    </p>
  );
}

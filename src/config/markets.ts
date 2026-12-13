// Symbols shown on the Markets tab. The app stays on US stocks; TradingView supplies every price.
export const TICKER_TAPE = [
  { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
  { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
  { proName: "NASDAQ:AAPL", title: "Apple" },
  { proName: "NASDAQ:NVDA", title: "Nvidia" },
  { proName: "NASDAQ:MSFT", title: "Microsoft" },
];

export const MARKET_OVERVIEW_TABS = [
  {
    title: "Indices",
    symbols: [
      { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
      { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
      { s: "FOREXCOM:DJI", d: "Dow 30" },
    ],
  },
  {
    title: "Stocks",
    symbols: [
      { s: "NASDAQ:AAPL", d: "Apple" },
      { s: "NASDAQ:MSFT", d: "Microsoft" },
      { s: "NASDAQ:NVDA", d: "Nvidia" },
      { s: "NASDAQ:AMZN", d: "Amazon" },
      { s: "NASDAQ:TSLA", d: "Tesla" },
      { s: "NASDAQ:META", d: "Meta" },
    ],
  },
];

export const POPULAR_SYMBOLS = ["AAPL", "NVDA", "TSLA", "MSFT", "AMZN", "META"];

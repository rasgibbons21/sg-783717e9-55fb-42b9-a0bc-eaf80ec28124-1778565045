import { PremiumGate } from "@/components/PremiumGate";
import { useMemo } from "react";
import { Layers } from "lucide-react";
import { Card, Field, Stat, ToolPage, money, num, useDeviceState } from "@/components/tools/ToolBits";
import { STRATEGIES, buildLegs, strikeProblem, summarize, type PayoffSummary, type StrategyId } from "@/lib/optionsPayoff";
import { cn } from "@/lib/utils";

function PayoffChart({ s, spot }: { s: PayoffSummary; spot: number }) {
  const w = 320;
  const h = 170;
  const pad = { l: 8, r: 8, t: 10, b: 22 };
  const [lo, hi] = s.range;
  const pnls = s.points.map((p) => p.pnl);
  const top = Math.max(0, ...pnls);
  const bottom = Math.min(0, ...pnls);
  const span = top - bottom || 1;
  const x = (price: number) => pad.l + ((price - lo) / (hi - lo || 1)) * (w - pad.l - pad.r);
  const y = (pnl: number) => pad.t + ((top - pnl) / span) * (h - pad.t - pad.b);
  const line = s.points.map((p, i) => `${i ? "L" : "M"}${x(p.price).toFixed(1)},${y(p.pnl).toFixed(1)}`).join(" ");
  const zero = y(0);
  const area = `${line} L${x(hi).toFixed(1)},${zero} L${x(lo).toFixed(1)},${zero} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Profit or loss at expiry across stock prices">
      <defs>
        <clipPath id="above"><rect x="0" y="0" width={w} height={zero} /></clipPath>
        <clipPath id="below"><rect x="0" y={zero} width={w} height={h - zero} /></clipPath>
      </defs>
      <path d={area} fill="var(--bloom-sage)" opacity="0.18" clipPath="url(#above)" />
      <path d={area} fill="var(--bloom-alert)" opacity="0.14" clipPath="url(#below)" />
      <line x1={pad.l} x2={w - pad.r} y1={zero} y2={zero} stroke="var(--bloom-muted)" strokeWidth="1" opacity="0.5" />
      <line x1={x(spot)} x2={x(spot)} y1={pad.t} y2={h - pad.b} stroke="var(--bloom-plum)" strokeDasharray="3 3" strokeWidth="1" />
      <path d={line} fill="none" stroke="var(--bloom-ink)" strokeWidth="2" />
      {s.breakevens.filter((b) => b >= lo && b <= hi).map((b) => (
        <circle key={b} cx={x(b)} cy={zero} r="3.5" fill="var(--bloom-gold)" stroke="var(--bloom-ink)" strokeWidth="1" />
      ))}
      <text x={pad.l} y={h - 6} fontSize="10" fill="var(--bloom-muted)">${lo.toFixed(0)}</text>
      <text x={x(spot)} y={h - 6} fontSize="10" fill="var(--bloom-plum)" textAnchor="middle">Now ${spot}</text>
      <text x={w - pad.r} y={h - 6} fontSize="10" fill="var(--bloom-muted)" textAnchor="end">${hi.toFixed(0)}</text>
    </svg>
  );
}

export default function OptionsToolPage() {
  const [strategy, setStrategy] = useDeviceState<StrategyId>("sbw-opt-strategy", "long-call");
  const [spot, setSpot] = useDeviceState("sbw-opt-spot", "");
  const [strikeA, setStrikeA] = useDeviceState("sbw-opt-strike-a", "");
  const [premiumA, setPremiumA] = useDeviceState("sbw-opt-prem-a", "");
  const [strikeB, setStrikeB] = useDeviceState("sbw-opt-strike-b", "");
  const [premiumB, setPremiumB] = useDeviceState("sbw-opt-prem-b", "");
  const [qty, setQty] = useDeviceState("sbw-opt-qty", "1");

  const info = STRATEGIES.find((s) => s.id === strategy) ?? STRATEGIES[0];
  const inputs = { spot: num(spot), strikeA: num(strikeA), premiumA: num(premiumA), strikeB: num(strikeB), premiumB: num(premiumB), qty: Math.max(1, Math.round(num(qty))) };
  const problem = info.legB ? strikeProblem(info.id, inputs) : null;
  const ready = inputs.spot > 0 && inputs.strikeA > 0 && (!info.legB || inputs.strikeB > 0) && !problem;
  const summary = useMemo(() => (ready ? summarize(buildLegs(info.id, inputs), inputs.spot) : null), [ready, info.id, inputs.spot, inputs.strikeA, inputs.premiumA, inputs.strikeB, inputs.premiumB, inputs.qty]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ToolPage
      title="Options payoff"
      intro="Pick a strategy, type the prices from your broker, and see what you could make or lose at expiry."
      seo="A free options payoff calculator: risk chart, breakeven, max profit and max loss for calls, puts, covered calls, protective puts and spreads."
      icon={Layers}
      tint="lavender"
    >
      <PremiumGate feature="optionsTool">
      <Card>
        <p className="text-sm font-medium text-foreground">Strategy</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {STRATEGIES.map((s) => (
            <button key={s.id} type="button" onClick={() => setStrategy(s.id)} className={cn("rounded-full border px-3 py-1.5 text-sm font-medium", strategy === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground")}>
              {s.name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{info.view}</p>
      </Card>

      <Card>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Stock price now" prefix="$" value={spot} onChange={setSpot} hint={info.usesStock ? "Also your buy price for the 100 shares." : undefined} />
          <Field label="Contracts" value={qty} onChange={setQty} hint="Each one covers 100 shares." />
        </div>
        <p className="mt-4 text-sm font-semibold text-foreground">{info.legA}</p>
        <div className="mt-1 grid grid-cols-2 gap-3">
          <Field label="Strike" prefix="$" value={strikeA} onChange={setStrikeA} />
          <Field label="Premium per share" prefix="$" value={premiumA} onChange={setPremiumA} />
        </div>
        {info.legB && (
          <>
            <p className="mt-4 text-sm font-semibold text-foreground">{info.legB}</p>
            <div className="mt-1 grid grid-cols-2 gap-3">
              <Field label="Strike" prefix="$" value={strikeB} onChange={setStrikeB} />
              <Field label="Premium per share" prefix="$" value={premiumB} onChange={setPremiumB} />
            </div>
          </>
        )}
        {problem && <p className="mt-3 text-sm text-[var(--bloom-alert)]">{problem}</p>}
        <p className="mt-3 text-xs text-muted-foreground">Use the bid and ask your broker shows. We don&apos;t show live option prices.</p>
      </Card>

      {summary && (
        <Card className="bg-[var(--tile-lavender)]">
          <PayoffChart s={summary} spot={inputs.spot} />
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Stat label={summary.netPremium >= 0 ? "You pay" : "You receive"} value={money(Math.abs(summary.netPremium))} />
            <Stat label="Breakeven" value={summary.breakevens.length ? summary.breakevens.map((b) => money(b)).join(" and ") : "None"} />
            <Stat label="Max profit" value={summary.maxProfit === null ? "No cap" : money(summary.maxProfit)} tone="good" />
            <Stat label="Max loss" value={summary.maxLoss === null ? "No floor" : money(Math.abs(summary.maxLoss))} tone="bad" />
          </div>
          <p className="mt-4 text-sm text-foreground">{info.risk}</p>
        </Card>
      )}

      <Card>
        <h2 className="text-xl text-foreground">Before you trade options</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-foreground">
          <li>The chart shows the result at expiry only. Before then the price also moves with time and volatility.</li>
          <li>Time decay works against buyers: an option loses value every day, faster near expiry.</li>
          <li>A drop in implied volatility can shrink an option&apos;s price even when the stock moves your way.</li>
          <li>When you buy an option you can lose the entire premium.</li>
          <li>Sellers can be assigned early, and fees are not included here.</li>
        </ul>
      </Card>
      <p className="text-xs text-muted-foreground">What you type stays on this device.</p>
      </PremiumGate>
    </ToolPage>
  );
}

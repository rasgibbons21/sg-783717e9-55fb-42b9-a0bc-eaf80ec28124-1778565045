import { useState } from "react";
import type { LessonBlock } from "@/data/lessons-stocks/types";
import { compoundGrowth, diversifyHit, feeDrag, riskPerTrade, savingVsInvesting } from "@/lib/lessons/explore";

type Data = Extract<LessonBlock, { type: "explore" }>;

const money = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;
const money2 = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Slider({
  label,
  value,
  shown,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  shown: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="mt-4 block text-sm text-foreground">
      {label}: <strong>{shown}</strong>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--bloom-plum)]"
      />
    </label>
  );
}

function Bar({ parts, total }: { parts: { label: string; value: number; colour: string }[]; total: number }) {
  return (
    <div>
      <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-secondary" aria-hidden>
        {parts.map((p) => (
          <span key={p.label} style={{ width: `${total > 0 ? Math.max(0, (p.value / total) * 100) : 0}%`, background: p.colour }} />
        ))}
      </div>
      <ul className="mt-3 space-y-1 text-sm text-foreground">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full" style={{ background: p.colour }} aria-hidden />
            {p.label}: <strong>{money(p.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PLUM = "var(--bloom-plum)";
const SAGE = "rgba(143,160,136,0.9)";
const BLUSH = "var(--bloom-blush)";

function Compound() {
  const [monthly, setMonthly] = useState(100);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(6);
  const g = compoundGrowth(monthly, years, rate);
  return (
    <>
      <Slider label="Each month" value={monthly} shown={money(monthly)} min={25} max={500} step={25} onChange={setMonthly} />
      <Slider label="Years" value={years} shown={`${years}`} min={1} max={40} step={1} onChange={setYears} />
      <Slider label="Assumed yearly growth" value={rate} shown={`${rate}%`} min={0} max={10} step={0.5} onChange={setRate} />
      <p className="mt-5 font-serif text-2xl text-foreground">
        After {years} years: {money(g.value)}
      </p>
      <Bar
        total={g.value}
        parts={[
          { label: "What you put in", value: g.contributed, colour: PLUM },
          { label: "Growth on top", value: g.growth, colour: SAGE },
        ]}
      />
    </>
  );
}

function SavingVsInvesting() {
  const [monthly, setMonthly] = useState(100);
  const [years, setYears] = useState(20);
  const r = savingVsInvesting(monthly, years, 2, 6);
  return (
    <>
      <Slider label="Each month" value={monthly} shown={money(monthly)} min={25} max={500} step={25} onChange={setMonthly} />
      <Slider label="Years" value={years} shown={`${years}`} min={1} max={40} step={1} onChange={setYears} />
      <ul className="mt-5 space-y-2 text-base text-foreground">
        <li>
          You put in: <strong>{money(r.saved.contributed)}</strong>
        </li>
        <li>
          In savings at an assumed 2% a year: <strong>{money(r.saved.value)}</strong>
        </li>
        <li>
          Invested at an assumed 6% a year: <strong>{money(r.invested.value)}</strong>
        </li>
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">
        Savings rates and investment returns both change. Investments can also fall, and a steady 6% is never promised.
      </p>
    </>
  );
}

function Diversify() {
  const [holdings, setHoldings] = useState(1);
  const [drop, setDrop] = useState(50);
  const hit = diversifyHit(holdings, drop);
  return (
    <>
      <Slider label="Companies you hold, in equal amounts" value={holdings} shown={`${holdings}`} min={1} max={20} step={1} onChange={setHoldings} />
      <Slider label="One company falls by" value={drop} shown={`${drop}%`} min={10} max={100} step={10} onChange={setDrop} />
      <p className="mt-5 font-serif text-2xl text-foreground">Your whole portfolio falls {hit.portfolioDrop.toFixed(1)}%</p>
      <div className="mt-4 h-4 overflow-hidden rounded-full bg-secondary" aria-hidden>
        <span className="block h-full" style={{ width: `${hit.portfolioDrop}%`, background: BLUSH }} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Each company is {hit.share.toFixed(1)}% of your money. Spreading out softens one company&apos;s fall, but it can&apos;t stop the whole market
        falling together.
      </p>
    </>
  );
}

function Fees() {
  const [fee, setFee] = useState(1);
  const [years, setYears] = useState(30);
  const f = feeDrag(10000, years, 6, fee);
  return (
    <>
      <p className="text-sm text-muted-foreground">$10,000 invested once, at an assumed 6% a year before fees.</p>
      <Slider label="Yearly fee" value={fee} shown={`${fee.toFixed(2)}%`} min={0.05} max={2} step={0.05} onChange={setFee} />
      <Slider label="Years" value={years} shown={`${years}`} min={5} max={40} step={1} onChange={setYears} />
      <p className="mt-5 font-serif text-2xl text-foreground">Fees take {money(f.lostToFees)}</p>
      <Bar
        total={f.noFee}
        parts={[
          { label: "What you keep", value: f.withFee, colour: PLUM },
          { label: "Lost to fees", value: f.lostToFees, colour: BLUSH },
        ]}
      />
    </>
  );
}

function RiskPerTrade() {
  const [account, setAccount] = useState(2000);
  const [risk, setRisk] = useState(1);
  const [stopGap, setStopGap] = useState(0.5);
  const entry = 20;
  const r = riskPerTrade(account, risk, entry, entry - stopGap);
  return (
    <>
      <Slider label="Practice account" value={account} shown={money(account)} min={500} max={20000} step={500} onChange={setAccount} />
      <Slider label="Risk on this trade" value={risk} shown={`${risk}%`} min={0.5} max={5} step={0.5} onChange={setRisk} />
      <Slider label="Stop below a $20 entry by" value={stopGap} shown={money2(stopGap)} min={0.1} max={2} step={0.1} onChange={setStopGap} />
      <ul className="mt-5 space-y-2 text-base text-foreground">
        <li>
          You&apos;d lose about <strong>{money2(r.atRisk)}</strong> if the stop is hit
        </li>
        <li>
          That allows <strong>{r.shares} shares</strong>, worth {money(r.positionValue)}
        </li>
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">A gap or a fast market can fill past a stop, so a real loss can be bigger than planned.</p>
    </>
  );
}

const WIDGETS: Record<Data["widget"], () => React.ReactElement> = {
  compound: Compound,
  savingVsInvesting: SavingVsInvesting,
  diversify: Diversify,
  fees: Fees,
  riskPerTrade: RiskPerTrade,
};

/** A hands-on explanation. Nothing here is scored, and every figure comes from what she sets. */
export function ExploreBlock({ block }: { block: Data }) {
  const Widget = WIDGETS[block.widget];
  return (
    <div>
      <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Try it yourself</p>
      <h2 className="mt-1 text-2xl font-semibold leading-snug text-foreground">{block.title}</h2>
      <div className="mt-3 rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
        <Widget />
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Illustration only, not a forecast</p>
      </div>
      <p className="mt-4 text-base leading-relaxed text-foreground">{block.caption}</p>
    </div>
  );
}

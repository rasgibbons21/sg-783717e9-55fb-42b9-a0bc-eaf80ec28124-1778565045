import type { Chart } from "@/lib/calculators/engine";

const COLORS = ["var(--bloom-plum, #5b0e3c)", "var(--bloom-sage, #7fa685)", "var(--bloom-gold, #d9a441)"];
const BAR_COLORS = ["#c78fd6", "#7fa685", "#e9b949", "#e8a598", "#8cb8d9", "#5b0e3c"];

function shortNumber(n: number, unit: Chart["unit"], currency: string) {
  if (unit === "count") return String(Math.round(n));
  if (unit === "percent") return `${n}%`;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(n);
  } catch {
    return String(Math.round(n));
  }
}

/** A simple line or bar chart, with the numbers in a table underneath for screen readers and anyone who prefers them. */
export function CalcChart({ chart, money, currency }: { chart: Chart; money: (n: number) => string; currency: string }) {
  const fmt = (n: number) => (chart.unit === "count" ? String(n) : chart.unit === "percent" ? `${n}%` : money(n));
  const W = 320;
  const H = 170;
  const pad = { l: 8, r: 8, t: 12, b: 24 };
  const all = chart.series.flatMap((s) => s.values);
  const max = Math.max(0, ...all);
  const min = Math.min(0, ...all);
  const span = max - min || 1;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - (v - min) / span);
  const plotW = W - pad.l - pad.r;

  return (
    <figure className="mt-4">
      <figcaption className="text-sm font-semibold text-foreground">{chart.title}</figcaption>
      <div className="mt-2 flex items-start gap-2">
        <div className="flex h-[150px] flex-col justify-between py-1 text-right text-[11px] text-muted-foreground" aria-hidden="true">
          <span>{shortNumber(max, chart.unit, currency)}</span>
          {min < 0 && <span>{shortNumber(min, chart.unit, currency)}</span>}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${chart.title}. The numbers are in the table below.`}>
          <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="currentColor" className="text-border" strokeWidth={1} />
          {chart.kind === "line" &&
            chart.series.map((s, si) => {
              const step = s.values.length > 1 ? plotW / (s.values.length - 1) : 0;
              const pts = s.values.map((v, i) => `${pad.l + i * step},${y(v)}`).join(" ");
              return (
                <g key={s.label}>
                  {si === 0 && chart.series.length === 1 && (
                    <polygon
                      points={`${pad.l},${y(0)} ${pts} ${pad.l + (s.values.length - 1) * step},${y(0)}`}
                      fill={COLORS[0]}
                      opacity={0.12}
                    />
                  )}
                  <polyline
                    points={pts}
                    fill="none"
                    stroke={COLORS[si % COLORS.length]}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          {chart.kind === "bars" &&
            chart.series[0].values.map((v, i, arr) => {
              const slot = plotW / arr.length;
              const w = Math.min(48, slot * 0.6);
              const x = pad.l + slot * i + (slot - w) / 2;
              const top = Math.min(y(v), y(0));
              return (
                <g key={chart.labels[i]}>
                  <rect
                    x={x}
                    y={top}
                    width={w}
                    height={Math.max(1, Math.abs(y(v) - y(0)))}
                    rx={6}
                    fill={BAR_COLORS[i % BAR_COLORS.length]}
                  />
                  <text x={x + w / 2} y={H - 8} textAnchor="middle" className="fill-muted-foreground" fontSize={10}>
                    {chart.labels[i].length > 12 ? `${chart.labels[i].slice(0, 11)}…` : chart.labels[i]}
                  </text>
                </g>
              );
            })}
          {chart.kind === "line" && (
            <>
              <text x={pad.l} y={H - 6} className="fill-muted-foreground" fontSize={10}>
                {chart.labels[0]}
              </text>
              <text x={W - pad.r} y={H - 6} textAnchor="end" className="fill-muted-foreground" fontSize={10}>
                {chart.labels[chart.labels.length - 1]}
              </text>
            </>
          )}
        </svg>
      </div>
      {chart.series.length > 1 && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {chart.series.map((s, i) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-medium text-primary">See the numbers</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-secondary text-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {chart.kind === "line" ? "When" : "Item"}
                </th>
                {chart.series.map((s) => (
                  <th key={s.label} scope="col" className="px-3 py-2 text-right font-semibold">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.labels.map((label, i) => (
                <tr key={`${label}-${i}`} className="border-t border-border">
                  <th scope="row" className="px-3 py-1.5 font-normal text-muted-foreground">
                    {label}
                  </th>
                  {chart.series.map((s) => (
                    <td key={s.label} className="px-3 py-1.5 text-right tabular-nums text-foreground">
                      {fmt(s.values[i])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

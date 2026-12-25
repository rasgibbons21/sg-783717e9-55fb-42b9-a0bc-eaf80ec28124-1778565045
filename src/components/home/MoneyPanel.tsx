import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { T } from "@/i18n";

export interface PanelFigure {
  key: string;
  label: string;
  /** Already formatted. Null shows the action instead of an invented figure. */
  value: string | null;
  action: string;
  href?: string;
}

const HIDDEN = "••••";

/**
 * The one number that matters, first: what's left to spend until payday, then three supporting figures.
 * Used with her own data on Home and with labelled example numbers on the front page.
 */
export function MoneyPanel({
  amount,
  detail,
  spentPct,
  spentLabel,
  figures,
  example = false,
  hidden = false,
  onToggleHidden,
  headingId,
  setupHref = "/budget/setup",
}: {
  amount: string | null;
  detail?: React.ReactNode;
  /** 0 to 100: how much of this pay period's spending money is used. */
  spentPct?: number;
  spentLabel?: React.ReactNode;
  figures: PanelFigure[];
  example?: boolean;
  hidden?: boolean;
  onToggleHidden?: () => void;
  headingId?: string;
  setupHref?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(spentPct ?? 0)));
  return (
    <div className="overflow-hidden rounded-3xl bg-primary text-primary-foreground">
      <div className="p-5 sm:p-6">
        <div className="flex min-h-[32px] items-center justify-between gap-3">
          <h2 id={headingId} className="!font-sans text-base !font-semibold !tracking-normal">
            <T>{amount === null ? "What's safe to spend?" : "Left to spend until payday"}</T>
          </h2>
          {example && (
            <span className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold">
              <T>Example</T>
            </span>
          )}
          {onToggleHidden && (
            <button
              type="button"
              onClick={onToggleHidden}
              aria-pressed={hidden}
              aria-label={hidden ? "Show amounts" : "Hide amounts"}
              className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-white"
            >
              {hidden ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
            </button>
          )}
        </div>
        {amount === null ? (
          <>
            <p className="mt-2 max-w-md text-base leading-relaxed text-white/85">
              <T>Add your pay and bills, and this shows what you can spend before the next payday. It takes about five minutes.</T>
            </p>
            <Link
              href={setupHref}
              className="bloom-cta mt-4 inline-flex h-12 items-center rounded-xl px-5 text-base font-bold focus-visible:outline-white"
            >
              <T>Set up my budget</T>
            </Link>
          </>
        ) : (
          <>
            <p className="mt-1 font-serif text-5xl font-extrabold leading-none tracking-tight tabular-nums sm:text-6xl">
              {hidden ? HIDDEN : amount}
            </p>
            {detail && <p className="mt-3 text-base text-white/85">{hidden ? <T>Amounts are hidden</T> : detail}</p>}
            {spentPct !== undefined && !hidden && (
              <>
                <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/20" aria-hidden>
                  <div className="h-full rounded-full bg-[var(--bloom-sun)]" style={{ width: `${pct}%` }} />
                </div>
                {spentLabel && <p className="mt-2 text-sm text-white/85">{spentLabel}</p>}
              </>
            )}
          </>
        )}
      </div>
      <dl className="grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 bg-[var(--bloom-burgundy)]">
        {figures.map((f) => {
          const body = (
            <>
              <dt className="text-xs leading-tight text-white/80 sm:text-sm">
                <T>{f.label}</T>
              </dt>
              <dd
                className={cn("mt-1 font-bold tabular-nums", f.value === null ? "text-sm text-[var(--bloom-sun)]" : "text-base sm:text-lg")}
              >
                {f.value === null ? <T>{f.action}</T> : hidden ? HIDDEN : f.value}
              </dd>
            </>
          );
          const cls = "relative flex min-h-[72px] flex-col justify-between px-3 py-3 sm:px-5";
          return (
            <div key={f.key} className={cn(cls, f.href && "hover:bg-white/5")}>
              {body}
              {f.href && (
                <Link
                  href={f.href}
                  aria-label={f.label}
                  className="absolute inset-0 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
                />
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}

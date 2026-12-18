import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bell, ChevronRight } from "lucide-react";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { dayKey, inboxItems } from "@/lib/dashboard/dashboard";
import { useStoredValue } from "@/lib/dashboard/useStoredValue";
import { nextStep } from "@/lib/journey/logic";
import { useJourney } from "@/lib/journey/useJourney";
import type { Bill } from "@/lib/moneyTools";
import { T } from "@/i18n";

/** The header bell. It lists in-app reminders built from her own data; nothing is ever sent to her phone or email. */
export function NotificationBell() {
  const { userId } = useSubscription();
  const { state, loaded } = useJourney(userId);
  const bills = useStoredValue<Bill[]>("sbw-bills", []);
  const [open, setOpen] = useState(false);
  const [now] = useState(() => new Date());
  const box = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    if (!loaded) return [];
    const next = nextStep(state);
    return inboxItems({
      today: now,
      hasAnswers: state.answers !== null,
      bills: Array.isArray(bills) ? bills : [],
      next: next ? { label: next.step.label, href: `/journey?task=${next.step.id}` } : null,
      challengeDone: state.challengesDone.includes(dayKey(now)),
    });
  }, [loaded, state, bills, now]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={items.length ? `Reminders, ${items.length} new` : "Reminders"}
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground transition-transform active:scale-95"
      >
        <Bell className="h-5 w-5" aria-hidden />
        {items.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--bloom-blush)] px-1 text-[11px] font-bold text-[var(--bloom-plum)]">
            <T>{items.length}</T>
          </span>
        )}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Reminders"
          className="absolute right-0 top-12 z-[60] w-[min(20rem,calc(100vw-2rem))] rounded-3xl border border-border bg-card p-3 shadow-[var(--bloom-shadow-lift)]"
        >
          <p className="px-2 pb-2 pt-1 font-serif text-lg font-semibold text-foreground"><T>Reminders</T></p>
          {items.length === 0 ? (
            <p className="px-2 pb-2 text-sm text-muted-foreground"><T>You&apos;re all caught up.</T></p>
          ) : (
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-secondary"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground"><T>{item.title}</T></span>
                      <span className="block text-xs text-muted-foreground"><T>{item.body}</T></span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 px-2 text-[11px] text-muted-foreground"><T>These show here only. Nothing is sent to your phone or email.</T></p>
        </div>
      )}
    </div>
  );
}

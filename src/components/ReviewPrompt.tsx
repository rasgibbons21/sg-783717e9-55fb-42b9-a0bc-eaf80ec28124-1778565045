import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { X } from "lucide-react";
import { useT } from "@/i18n";
import {
  PLAY_REVIEWS_URL,
  markDone,
  markShown,
  parseReviewState,
  plainPath,
  recordVisit,
  shouldShowReview,
  type ReviewState,
} from "@/lib/reviewPrompt";

const KEY = "sbw.reviewPrompt.v1";
/** The old card's key: someone it already asked in the last 60 days isn't asked again straight away. */
const OLD_KEY = "bloom-review-prompted";
/** Seconds on a page before the card slides up, so it never lands on someone mid-tap. */
const DELAY_MS = 25_000;

function load(): ReviewState {
  const raw = window.localStorage.getItem(KEY);
  if (raw) return parseReviewState(raw);
  const old = Number(window.localStorage.getItem(OLD_KEY)) || 0;
  return old ? { ...parseReviewState(null), lastShown: old, shown: 1 } : parseReviewState(null);
}
function save(s: ReviewState) {
  window.localStorage.setItem(KEY, JSON.stringify(s));
}

/**
 * A small card at the bottom of the screen asking Android members who keep coming back to review
 * She Blooms Wealth on Google Play. The same ask for everyone, honest reviews either way, no reward.
 * Mounted once in _app, so it works the same on shebloomswealth.app and in every Bloom app.
 */
export function ReviewPrompt() {
  const { t } = useT();
  const { asPath } = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Preview deployments only: ?showReview=1 opens the card at once, so it can be checked on any device.
    if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" && /[?&]showReview=1/.test(asPath)) {
      setOpen(true);
      return;
    }
    let state: ReviewState;
    try {
      state = recordVisit(load(), new Date().toISOString().slice(0, 10));
      save(state);
    } catch {
      return; // Storage blocked: we can't keep it rare, so we don't ask.
    }
    if (!shouldShowReview(state, Date.now(), plainPath(asPath), navigator.userAgent)) return;
    const timer = window.setTimeout(() => {
      // Another dialog or the install banner is open: wait for the next visit.
      if (document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open], [data-install-prompt]')) return;
      try {
        save(markShown(load(), Date.now()));
      } catch {
        return;
      }
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [asPath]);

  if (!open) return null;
  return (
    <aside
      aria-label={t("Review She Blooms Wealth on Google Play")}
      className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-md rounded-2xl border border-border bg-card p-4 text-foreground shadow-2xl lg:bottom-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold">{t("Got a minute for a review?")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Reviews on Google Play help other women find She Blooms Wealth. Tell people what you honestly think, good or bad.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("Close")}
          className="-m-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={PLAY_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          onClick={() => {
            try {
              save(markDone(load()));
            } catch {
              // Nothing to remember it in; the 60-day gap still applies from markShown.
            }
            setOpen(false);
          }}
        >
          {t("Write a review")}
        </a>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground"
        >
          {t("Not now")}
        </button>
      </div>
    </aside>
  );
}

import { useEffect } from "react";
import { useRouter } from "next/router";
import { BloomMark } from "@/components/brand/BloomMark";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import type { Lesson } from "@/data/lessons-stocks/types";
import { lessonsInModule, nextLesson } from "@/data/lessons-stocks";
import { RiskNote } from "@/components/RiskNote";
import { useBrokerNotice } from "@/hooks/useBrokerNotice";
import { POINTS } from "@/lib/engagement/engine";
import { T } from "@/i18n";
import { cheerPansy } from "@/lib/mascot/engine";
import { useAppId } from "@/lib/useAppId";

interface Props {
  lesson: Lesson;
  saveState: "saving" | "saved" | "failed";
  isNew: boolean;
  onRetrySave: () => void;
}

export function LessonComplete({ lesson, saveState, isNew, onRetrySave }: Props) {
  const notice = useBrokerNotice();
  const router = useRouter();
  const appId = useAppId();
  // Bloom Invest has no points or leaderboard, and its lessons always follow the investing path.
  const inInvest = appId === "invest";
  const pathId = typeof router.query.path === "string" ? router.query.path : inInvest ? "investing" : undefined;
  const next = nextLesson(lesson.slug, pathId);
  const practiceHref = lesson.practiceHref ?? "/practice";
  const moduleLessons = lessonsInModule(lesson.moduleId);
  const finishedModule = moduleLessons[moduleLessons.length - 1]?.slug === lesson.slug;

  useEffect(() => {
    cheerPansy();
    try {
      navigator?.vibrate?.([12, 40, 18]);
    } catch {
      // Vibration isn't available on every device.
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.45 },
      colors: ["#0E5A4A", "#F3EEE4", "#8FA088", "#D9B8AE"],
      scalar: 0.85,
    });
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-8 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14 }}>
        <div className="mx-auto w-fit"><BloomMark size={56} app={appId} /></div>
      </motion.div>
      <h1 className="mt-2 text-3xl font-semibold text-foreground"><T>Well done</T></h1>
      <p className="mt-2 text-base text-muted-foreground">
        <T>You finished</T> <strong className="text-foreground"><T>{lesson.title}</T></strong>
      </p>

      {saveState === "saved" && isNew && !inInvest && (
        <p className="mt-3 inline-block rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-foreground">
          +<T>{POINTS.lesson}</T> <T>Bloom Points</T>
        </p>
      )}
      {saveState === "saving" && (
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> <T>Saving your progress...</T>
        </p>
      )}
      {saveState === "failed" && (
        <div className="mt-3 rounded-2xl bg-accent/70 p-4 text-sm text-foreground" role="alert">
          <p><T>We couldn&apos;t save your progress just now, but it&apos;s kept on this device and we&apos;ll keep trying.</T></p>
          <button onClick={onRetrySave} className="mt-2 h-10 rounded-full bg-primary px-4 font-semibold text-primary-foreground">
            <T>Try saving again</T>
          </button>
        </div>
      )}

      <div className="mt-6 space-y-3 text-left">
        {next && (
          <Link
            href={pathId ? `/lessons/${next.slug}?path=${pathId}` : `/lessons/${next.slug}`}
            className="flex items-center justify-between rounded-3xl bg-primary p-5 text-primary-foreground transition-transform active:scale-[0.98]"
          >
            <span>
              <span className="block text-sm opacity-80"><T>Next lesson</T></span>
              <span className="block font-serif text-lg font-semibold"><T>{next.title}</T></span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" />
          </Link>
        )}

        <Link href={practiceHref} className="block rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] transition-transform active:scale-[0.98]">
          <span className="block font-serif text-lg font-semibold text-foreground"><T>{practiceHref === "/practice" ? "Practise this, safely" : "Try it next"}</T></span>
          <span className="mt-1 block text-base text-muted-foreground"><T>{lesson.practiceHint}</T></span>
        </Link>

        {inInvest ? (
          <Link href="/invest/lessons" className="block rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] transition-transform active:scale-[0.98]">
            <span className="block font-serif text-lg font-semibold text-foreground"><T>{next ? "See all your lessons" : "You finished all 12 lessons"}</T></span>
            <span className="mt-1 block text-base text-muted-foreground">
              <T>{next ? "Your progress and your certificate are on the lessons page." : "Your certificate is ready on the lessons page."}</T>
            </span>
          </Link>
        ) : (
          <Link href="/leaderboard" className="block rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)] transition-transform active:scale-[0.98]">
            <span className="block font-serif text-lg font-semibold text-foreground"><T>See your place</T></span>
            <span className="mt-1 block text-base text-muted-foreground"><T>Every lesson moves you up the learning leaderboard.</T></span>
          </Link>
        )}

        {finishedModule && notice === "general" && (
          <Link href="/brokers" className="block rounded-3xl border border-[var(--bloom-rule)] p-5 transition-transform active:scale-[0.98]">
            <span className="block font-serif text-lg font-semibold text-foreground"><T>You&apos;ve finished this module</T></span>
            <span className="mt-1 block text-base text-muted-foreground">
              <T>When you feel ready, see where you could practise for real in your country. There&apos;s no rush.</T>
            </span>
          </Link>
        )}
      </div>

      <div className="mt-6 text-left">
        <RiskNote />
      </div>
    </div>
  );
}

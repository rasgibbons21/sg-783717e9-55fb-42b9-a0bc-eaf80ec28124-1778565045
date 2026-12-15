import { useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Check, Clock, Coins, Wrench, X } from "lucide-react";
import { TINT_BG } from "@/config/homeBlocks";
import { formatCost, type IncomeCourse, type KnowledgeCheck } from "@/data/income-academy";
import type { BloomIconName } from "@/config/icons";
import { BloomIcon } from "@/components/brand/BloomIcon";

/** Which of the brand icons stands for each pathway. */
export const COURSE_ICON: Record<string, BloomIconName> = {
  "digital-products": "increase-your-income",
  printables: "plant-the-seed",
  "canva-templates": "goals",
  "amazon-kdp": "learn",
  "print-on-demand": "side-hustles",
  "affiliate-marketing": "net-worth",
  "freelance-writing": "academy",
  "virtual-assistance": "bill-tracker",
  "social-media-management": "my-journey",
  "faceless-youtube": "learn-to-invest-and-trade",
  "online-courses": "learn",
  "ai-business-services": "calculators",
  "audio-products": "pansy",
  "digital-store": "budget",
  "ugc-creation": "in-full-bloom",
  "online-tutoring": "grow-your-roots",
  "local-services": "home",
  "website-services": "build-your-safety-net",
};

/** Renders a lesson body: blank-line paragraphs, and "- " lines as a list. */
export function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="my-2 list-disc space-y-1 pl-5">
              {lines.map((l, j) => (
                <li key={j}>{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        const intro = lines.filter((l) => !l.startsWith("- "));
        const items = lines.filter((l) => l.startsWith("- "));
        return (
          <div key={i}>
            {intro.length > 0 && <p className="my-2 leading-relaxed">{intro.join(" ")}</p>}
            {items.length > 0 && (
              <ul className="my-2 list-disc space-y-1 pl-5">
                {items.map((l, j) => (
                  <li key={j}>{l.slice(2)}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </>
  );
}

export function CourseCard({
  course,
  percent,
  started,
  saved,
  onToggleSave,
}: {
  course: IncomeCourse;
  percent: number;
  started: boolean;
  saved?: boolean;
  onToggleSave?: () => void;
}) {
  return (
    <article className="flex h-full flex-col rounded-3xl bg-card p-4 shadow-[var(--bloom-shadow)]">
      <div className="flex items-start gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl" style={{ background: TINT_BG[course.tint] }}>
          <BloomIcon name={COURSE_ICON[course.slug] ?? "side-hustles"} size={40} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {course.flagship ? "Flagship course" : `Pathway ${course.number}`} · {course.difficulty}
          </p>
          <h3 className="font-serif text-lg font-semibold leading-tight">{course.title}</h3>
        </div>
        {onToggleSave && (
          <button
            type="button"
            onClick={onToggleSave}
            className="rounded-full p-2 text-primary hover:bg-secondary"
            aria-pressed={!!saved}
            aria-label={saved ? `Remove ${course.title} from saved` : `Save ${course.title} for later`}
          >
            {saved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
          </button>
        )}
      </div>
      <p className="mt-3 text-sm leading-snug text-muted-foreground">{course.blurb}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <Coins className="h-3.5 w-3.5 text-primary" aria-hidden />
          <dt className="sr-only">Startup cost</dt>
          <dd title={course.startupCost.assumes}>{formatCost(course)} to start</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-primary" aria-hidden />
          <dt className="sr-only">Time</dt>
          <dd>
            {course.lessons.length} lessons · about {course.hours} hrs
          </dd>
        </div>
      </dl>
      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">Cost assumes: {course.startupCost.assumes}</p>
      <div className="mt-auto pt-3">
        {started && (
          <div className="mb-2 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${course.title} progress`}>
            <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        )}
        <Link
          href={`/income-academy/${course.slug}`}
          className="flex w-full items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          {percent >= 100 ? "Review course" : started ? `Continue · ${percent}%` : "Start"}
        </Link>
      </div>
    </article>
  );
}

/** One multiple-choice question. Shows the explanation once she answers. */
export function CheckQuestion({
  check,
  index,
  onAnswer,
  locked,
}: {
  check: KnowledgeCheck;
  index?: number;
  onAnswer?: (correct: boolean) => void;
  locked?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  return (
    <fieldset className="rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)]">
      <legend className="sr-only">Question {index !== undefined ? index + 1 : ""}</legend>
      <p className="font-semibold">
        {index !== undefined && <span className="mr-1 text-muted-foreground">{index + 1}.</span>}
        {check.q}
      </p>
      <div className="mt-3 space-y-2">
        {check.options.map((o, i) => {
          const isRight = i === check.correct;
          const isPicked = picked === i;
          const state = !answered ? "idle" : isRight ? "right" : isPicked ? "wrong" : "idle";
          return (
            <button
              key={i}
              type="button"
              disabled={answered || locked}
              onClick={() => {
                setPicked(i);
                onAnswer?.(isRight);
              }}
              className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${
                state === "right"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                  : state === "wrong"
                    ? "border-rose-400 bg-rose-50 text-rose-900"
                    : "border-border bg-background hover:border-primary"
              }`}
            >
              {state === "right" && <Check className="h-4 w-4 shrink-0" aria-label="Right answer" />}
              {state === "wrong" && <X className="h-4 w-4 shrink-0" aria-label="Not quite" />}
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <p className="mt-3 text-sm" role="status">
          <strong>{picked === check.correct ? "That's right. " : "Not quite. "}</strong>
          {check.explanation}
        </p>
      )}
    </fieldset>
  );
}

export function ToolLink({ course }: { course: IncomeCourse }) {
  return (
    <Link href={course.tool.href} className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-[var(--bloom-shadow)] hover:ring-2 hover:ring-primary/30">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary">
        <Wrench className="h-5 w-5 text-primary" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Practical tool</span>
        <span className="block font-semibold">{course.tool.label}</span>
      </span>
    </Link>
  );
}

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, ArrowRight, Check, Clock, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { StageIcon } from "@/components/journey/StageIcon";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { applicableSteps, applyAnswers, firstSteps, matchingStages, recommendReason, setStartStage } from "@/lib/journey/logic";
import {
  EMPTY_ANSWERS,
  QUESTIONS,
  STAGES,
  getStage,
  type Answers,
  type HelpTopic,
  type QuestionKey,
  type StageId,
} from "@/lib/journey/stages";
import { GOAL_PICK_KEY } from "@/lib/journey/goalPick";
import { useJourney } from "@/lib/journey/useJourney";
import { T } from "@/i18n";

const DRAFT_KEY = "sbw-journey-draft";

/** Homepage goal cards map onto the first question's answers. */
const GOAL_TO_HELP: Record<string, HelpTopic> = { manage: "money", debt: "debt", save: "saving", invest: "invest" };

interface Draft {
  index: number;
  answers: Answers;
}

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    if (typeof d.index !== "number" || !d.answers || !Array.isArray(d.answers.help)) return null;
    return { index: Math.max(0, Math.min(QUESTIONS.length - 1, d.index)), answers: { ...EMPTY_ANSWERS, ...d.answers } };
  } catch {
    return null;
  }
}

const PROMPTS: Record<QuestionKey, string> = {
  help: "I'm so happy you're here! Let's create a financial journey that works for you. Pick as many as you like.",
  situation: "Thank you. There are no wrong answers here.",
  experience: "That helps me pitch things at the right level.",
  currency: "I'll show amounts in the currency you use.",
  incomeFrequency: "This helps me plan around your paydays.",
  time: "Small steps count. Any amount of time is enough.",
  goal: "Last one. What would make the biggest difference for you?",
};

export default function JourneyStartPage() {
  const router = useRouter();
  const { userId, userName, isLoggedIn, isLoading } = useSubscription();
  const { state, loaded, update } = useJourney(userId);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [finished, setFinished] = useState(false);
  const [picking, setPicking] = useState(false);
  const [otherCurrency, setOtherCurrency] = useState("");
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;

  // Resume a half-finished assessment, or start from the goal she picked on the homepage.
  useEffect(() => {
    const draft = readDraft();
    if (draft) {
      setIndex(draft.index);
      setAnswers(draft.answers);
      return;
    }
    try {
      const goal = window.localStorage.getItem(GOAL_PICK_KEY);
      const topic = goal ? GOAL_TO_HELP[goal] : undefined;
      if (topic) setAnswers((a) => ({ ...a, help: [topic] }));
    } catch {
      /* private mode: start fresh */
    }
  }, []);

  useEffect(() => {
    if (finished) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ index, answers }));
    } catch {
      /* ignore */
    }
  }, [index, answers, finished]);

  const q = QUESTIONS[index];
  const value = q ? answers[q.key] : null;

  const set = (key: QuestionKey, v: string) =>
    setAnswers((a) => ({ ...a, [key]: v, ...(key === "goal" && v !== "own" ? { goalCustom: null } : {}) }));
  const toggleHelp = (v: HelpTopic) =>
    setAnswers((a) => ({ ...a, help: a.help.includes(v) ? a.help.filter((h) => h !== v) : [...a.help, v] }));

  const finish = (final: Answers) => {
    update((s) => applyAnswers(s, final));
    try {
      window.localStorage.removeItem(DRAFT_KEY);
      window.localStorage.removeItem(GOAL_PICK_KEY);
    } catch {
      /* ignore */
    }
    setFinished(true);
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    if (index < QUESTIONS.length - 1) setIndex((i) => i + 1);
    else finish(answers);
  };
  const skip = () => {
    if (!q) return;
    const cleared = { ...answers, [q.key]: null, ...(q.key === "goal" ? { goalCustom: null } : {}) };
    setAnswers(cleared);
    if (index < QUESTIONS.length - 1) setIndex((i) => i + 1);
    else finish(cleared);
  };

  const canContinue = !q
    ? false
    : q.key === "help"
      ? answers.help.length > 0
      : q.key === "goal" && value === "own"
        ? Boolean(answers.goalCustom?.trim())
        : Boolean(value);

  const start = state.startStage ? getStage(state.startStage) : null;
  const others = useMemo(
    () => (state.answers ? matchingStages(state.answers).filter((id) => id !== state.startStage) : []),
    [state.answers, state.startStage],
  );

  const choose = (id: StageId) => {
    update((s) => setStartStage(s, id));
    setPicking(false);
  };

  return (
    <>
      <SEO
        title="Start your journey - She Blooms Wealth"
        description="Answer seven quick questions and Pansy will suggest where to start."
      />
      <Layout>
        <div className="mx-auto max-w-xl space-y-5 px-4 py-6">
          {isLoading || (isLoggedIn && !loaded) ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !isLoggedIn ? (
            <div className="space-y-4">
              <PansySays pose="welcome"><T>Create a free account first, then I&apos;ll ask you a few quick questions.</T></PansySays>
              <Link
                href="/onboarding"
                className="flex h-12 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
              >
                <T>Start My Free Journey</T>
              </Link>
            </div>
          ) : !finished && q ? (
            <>
              <ProgressBar value={(index + 1) / QUESTIONS.length} label={`Question ${index + 1} of ${QUESTIONS.length}`} />
              <PansySays pose="thinking"><T>{index === 0 && firstName ? `Hi ${firstName}! ${PROMPTS.help}` : PROMPTS[q.key]}</T></PansySays>
              <section className="rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
                <h1 className="text-2xl leading-tight text-foreground"><T>{q.text}</T></h1>
                {q.key === "currency" ? (
                  <>
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {q.options.map((o) => (
                        <OptionButton key={o.value} selected={value === o.value} onClick={() => set("currency", o.value)} center>
                          <T>{o.label}</T>
                        </OptionButton>
                      ))}
                    </div>
                    <label className="mt-3 block text-sm text-muted-foreground">
                      <T>Another currency (3-letter code)</T>
                      <input
                        value={otherCurrency}
                        maxLength={3}
                        onChange={(e) => {
                          const code = e.target.value.toUpperCase().replace(/[^A-Z]/g, "");
                          setOtherCurrency(code);
                          if (code.length === 3) set("currency", code);
                        }}
                        className="mt-1 h-12 w-full rounded-2xl border border-border bg-background px-4 text-base uppercase text-foreground"
                        placeholder="e.g. XCD"
                        aria-label="Other currency code"
                      />
                    </label>
                  </>
                ) : (
                  <div className="mt-4 space-y-2">
                    {q.options.map((o) =>
                      q.key === "help" ? (
                        <OptionButton
                          key={o.value}
                          selected={answers.help.includes(o.value as HelpTopic)}
                          onClick={() => toggleHelp(o.value as HelpTopic)}
                          multi
                        >
                          <T>{o.label}</T>
                        </OptionButton>
                      ) : (
                        <OptionButton key={o.value} selected={value === o.value} onClick={() => set(q.key, o.value)}>
                          <T>{o.label}</T>
                        </OptionButton>
                      ),
                    )}
                    {q.key === "goal" && value === "own" && (
                      <input
                        autoFocus
                        value={answers.goalCustom ?? ""}
                        maxLength={120}
                        onChange={(e) => setAnswers((a) => ({ ...a, goalCustom: e.target.value }))}
                        className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-base text-foreground"
                        placeholder="In your own words"
                        aria-label="Your goal in your own words"
                      />
                    )}
                  </div>
                )}
              </section>

              <button
                type="button"
                onClick={next}
                disabled={!canContinue}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-50"
              >
                <T>{index === QUESTIONS.length - 1 ? "See my journey" : "Continue"}</T> <ArrowRight className="h-4 w-4" />
              </button>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                {index > 0 ? (
                  <button type="button" onClick={() => setIndex((i) => i - 1)} className="inline-flex min-h-[44px] items-center gap-1">
                    <ArrowLeft className="h-4 w-4" /> <T>Back</T>
                  </button>
                ) : (
                  <span />
                )}
                {q.skippable && (
                  <button type="button" onClick={skip} className="min-h-[44px] underline underline-offset-2">
                    <T>{q.key === "situation" ? "I'd prefer not to say" : "Skip this question"}</T>
                  </button>
                )}
              </div>
              <p className="text-center text-xs text-muted-foreground">
                <T>Your answers are saved as you go, so you can come back and finish later.</T>
              </p>
            </>
          ) : (
            start &&
            state.answers && (
              <>
                <h1 className="text-3xl leading-tight text-foreground"><T>Your Financial Journey Is Ready!</T></h1>
                <PansySays pose="celebrating">
                  <T values={{ name: firstName ?? "" }}>{firstName ? "{name}, based on what you've shared, I recommend starting with" : "Based on what you've shared, I recommend starting with"}</T>{" "}
                  <strong><T>{start.title}</T></strong>. <T>{recommendReason(state.answers, start.id)}</T>
                </PansySays>

                <section className="rounded-3xl p-5 shadow-[var(--bloom-shadow)]" style={{ background: start.bg }}>
                  <div className={`flex items-center gap-3 ${start.dark ? "text-white" : "text-foreground"}`}>
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-card">
                      <StageIcon name={start.icon} size={42} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide opacity-80"><T>Stage</T> <T>{start.number}</T> <T>· Your starting point</T></p>
                      <p className="font-serif text-2xl font-semibold leading-tight"><T>{start.title}</T></p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl bg-card p-4 text-foreground">
                    <p className="text-sm font-semibold"><T>Your first 3 tasks</T></p>
                    <ol className="mt-2 space-y-1 text-base">
                      {firstSteps(state, start).map((s, i) => (
                        <li key={s.id}>
                          <T>{i + 1}</T>. <T>{s.label}</T>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" /> <T>About</T> {applicableSteps(state, start).reduce((m, s) => m + s.minutes, 0)} <T>minutes for the whole stage, at your own pace</T>
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      <strong className="text-foreground"><T>What you&apos;ll gain:</T></strong> <T>{start.outcome}</T>
                    </p>
                  </div>
                </section>

                {others.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    <T>Also a good fit for you later:</T> {others.map((id) => getStage(id).title).join(", ")}<T>. Every stage stays open, so you can explore any of them.</T>
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const first = firstSteps(state, start, 1)[0];
                    void router.push(first ? `/journey?task=${first.id}` : "/journey");
                  }}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
                >
                  <T>Begin My First Step</T> <ArrowRight className="h-4 w-4" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/journey"
                    className="flex min-h-[48px] items-center justify-center rounded-full border-2 border-primary px-3 text-center text-sm font-semibold text-primary"
                  >
                    <T>Explore All Stages</T>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPicking((p) => !p)}
                    className="min-h-[48px] rounded-full bg-secondary px-3 text-sm font-semibold text-foreground"
                  >
                    <T>Change My Starting Point</T>
                  </button>
                </div>

                {picking && (
                  <div className="space-y-2 rounded-3xl bg-card p-4 shadow-[var(--bloom-shadow)]">
                    <p className="text-sm font-semibold text-foreground"><T>Where would you like to start?</T></p>
                    {STAGES.map((s) => (
                      <OptionButton key={s.id} selected={s.id === start.id} onClick={() => choose(s.id)}>
                        <span className="flex items-center gap-3">
                          <StageIcon name={s.icon} size={28} />
                          <T>Stage</T> <T>{s.number}</T>: <T>{s.title}</T>
                        </span>
                      </OptionButton>
                    ))}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  <T>Pansy is an AI companion. Her suggestions are for learning and planning, not financial advice.</T>
                </p>
              </>
            )
          )}
        </div>
      </Layout>
    </>
  );
}

function OptionButton({
  selected,
  onClick,
  children,
  multi,
  center,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  multi?: boolean;
  center?: boolean;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={`flex min-h-[48px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-2 text-base text-foreground transition ${
        center ? "justify-center" : "text-left"
      } ${selected ? "border-primary bg-accent" : "border-border hover:border-primary/50"}`}
    >
      {multi && (
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
        >
          {selected && <Check className="h-3.5 w-3.5" />}
        </span>
      )}
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}

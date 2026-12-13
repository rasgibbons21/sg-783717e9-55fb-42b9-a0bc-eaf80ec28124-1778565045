import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { PansySays, ProgressBar } from "@/components/journey/JourneyBits";
import { TINT_BG } from "@/config/homeBlocks";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { applyAnswers, recommendReason, recommendStart } from "@/lib/journey/logic";
import { QUESTIONS, getStage, type AnswerKey, type Answers } from "@/lib/journey/stages";
import { useJourney } from "@/lib/journey/useJourney";

export default function JourneyStartPage() {
  const router = useRouter();
  const { userId, userName, isLoggedIn, isLoading } = useSubscription();
  const { loaded, update } = useJourney(userId);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Partial<Answers>>({});
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;

  const finished = index >= QUESTIONS.length;
  const answers = finished ? (picked as Answers) : null;
  const start = answers ? getStage(recommendStart(answers)) : null;

  const choose = (key: AnswerKey, value: string) => {
    setPicked((p) => ({ ...p, [key]: value }));
    setIndex((i) => i + 1);
  };

  const begin = () => {
    if (!answers) return;
    update((s) => applyAnswers(s, answers));
    void router.push("/journey");
  };

  return (
    <>
      <SEO title="Start your journey - She Blooms Wealth" description="Answer six quick questions and Pansy will suggest where to start." />
      <Layout>
        <div className="mx-auto max-w-xl space-y-5 px-4 py-6">
          {isLoading || (isLoggedIn && !loaded) ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !isLoggedIn ? (
            <div className="space-y-4">
              <PansySays>Create a free account first, then I'll ask you a few quick questions.</PansySays>
              <Link href="/onboarding" className="flex h-12 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                Start my journey
              </Link>
            </div>
          ) : !finished ? (
            <>
              <PansySays>
                {index === 0
                  ? `${firstName ? `Hi ${firstName}! ` : ""}Let's get to know your money. There are no wrong answers, and your answers stay private to your account.`
                  : "Thank you. Next one:"}
              </PansySays>
              <ProgressBar value={index / QUESTIONS.length} label={`Question ${index + 1} of ${QUESTIONS.length}`} />
              <section className="rounded-3xl bg-card p-5 shadow-[var(--bloom-shadow)]">
                <h1 className="text-2xl leading-tight text-foreground">{QUESTIONS[index].text}</h1>
                <div className="mt-4 space-y-2">
                  {QUESTIONS[index].options.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => choose(QUESTIONS[index].key, o.value)}
                      className={`w-full rounded-2xl border px-4 py-3 text-left text-base text-foreground transition hover:border-primary ${
                        picked[QUESTIONS[index].key] === o.value ? "border-primary bg-accent" : "border-border"
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </section>
              {index > 0 && (
                <button type="button" onClick={() => setIndex((i) => i - 1)} className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              )}
            </>
          ) : (
            start &&
            answers && (
              <>
                <PansySays>
                  Thank you for sharing{firstName ? `, ${firstName}` : ""}. I suggest we start with{" "}
                  <strong>{start.title.toLowerCase()}</strong>. {recommendReason(answers, start.id)}
                </PansySays>
                <section className="rounded-3xl p-5" style={{ background: TINT_BG[start.tint] }}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Stage {start.number} • Your starting point
                  </p>
                  <p className="mt-1 text-2xl text-foreground">
                    {start.emoji} {start.title}
                  </p>
                  <ul className="mt-3 space-y-1 text-base text-foreground">
                    {start.steps.map((s) => (
                      <li key={s.id}>• {s.label}</li>
                    ))}
                  </ul>
                </section>
                <button
                  type="button"
                  onClick={begin}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
                >
                  Start my journey <ArrowRight className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setIndex(QUESTIONS.length - 1)} className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <ArrowLeft className="h-4 w-4" /> Change an answer
                </button>
                <p className="text-xs text-muted-foreground">Pansy's suggestions are for learning and planning, not financial advice.</p>
              </>
            )
          )}
        </div>
      </Layout>
    </>
  );
}

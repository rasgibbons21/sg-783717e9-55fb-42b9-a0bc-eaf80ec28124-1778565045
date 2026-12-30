import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Check, Loader2 } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { EngagementPage, card } from "@/components/engagement/EngagementBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { supabase as typedClient } from "@/integrations/supabase/client";
import { CERTIFICATES, certificateProgress, type CertificateType } from "@/lib/certificates/catalog";
import { formatIssued } from "@/lib/certificates/artwork";
import { useJourney } from "@/lib/journey/useJourney";
import { useAppId } from "@/lib/useAppId";

/** Bloom Invest has one certificate: the long-term investing path. */
const INVEST_CERTIFICATE = "investment-fundamentals";

const db = typedClient as unknown as SupabaseClient;

interface Issued {
  course_id: string;
  certificate_id: string;
  issued_date: string | null;
}

/** Where to go to keep working towards a certificate. */
function workHref(cert: CertificateType, inInvest: boolean): string {
  if (inInvest) return "/invest/lessons";
  switch (cert.rule.kind) {
    case "path":
      return `/lessons?path=${cert.rule.path}`;
    case "chart":
      return "/lessons?path=chart";
    default:
      return "/journey";
  }
}

export default function CertificatesPage() {
  const { userId, isLoggedIn, isLoading } = useSubscription();
  const { completed, loading } = useLearningProgress();
  const { state, loaded } = useJourney(userId);
  const inInvest = useAppId() === "invest";
  const shown = inInvest ? CERTIFICATES.filter((cert) => cert.id === INVEST_CERTIFICATE) : CERTIFICATES;
  const [issued, setIssued] = useState<Issued[]>([]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    db.from("certificates_issued")
      .select("course_id, certificate_id, issued_date")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (active) setIssued((data ?? []) as Issued[]);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const ready = !isLoading && (!isLoggedIn || (loaded && !loading));
  const records = { lessons: completed, journey: state };

  return (
    <EngagementPage
      title={inInvest ? "My certificate" : "My certificates"}
      intro={
        inInvest
          ? "A free educational certificate of completion, earned when you finish all 12 investing lessons."
          : "Educational certificates of completion, earned from the lessons and journey stages you finish. Each one is free."
      }
      seo="Earn free educational certificates of completion for the She Blooms Wealth journey stages and learning paths."
      tint="lavender"
      pose="certificate"
      back={inInvest ? { href: "/invest/lessons", label: "Lessons" } : { href: "/lessons", label: "Academy" }}
    >
      {!ready ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" />
        </div>
      ) : !isLoggedIn ? (
        <div className={`${card} mt-6 text-center`}>
          <p className="text-base text-foreground">Join free to save your progress and earn certificates as you learn.</p>
          <Link href="/onboarding?returnTo=%2Fcertificates" className="mt-4 inline-flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
            Start free
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {shown.map((cert) => {
            const mine = issued.find((row) => row.course_id === cert.id);
            const progress = certificateProgress(cert, records);
            const claimHref = `/app/certificate?course=${cert.id}`;
            return (
              <section key={cert.id} className={card} aria-labelledby={`cert-${cert.id}`}>
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${mine || progress.earned ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}
                  >
                    {mine ? <Check className="h-5 w-5" aria-label="Issued" /> : <Award className="h-5 w-5" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id={`cert-${cert.id}`} className="text-lg font-semibold text-foreground">
                      {cert.title}
                    </h2>
                    {mine ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        Issued {formatIssued(mine.issued_date)} · {mine.certificate_id}
                      </p>
                    ) : (
                      <>
                        <p className="mt-1 text-sm text-muted-foreground">{cert.requirement}</p>
                        {progress.total > 0 && (
                          <>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden>
                              <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }} />
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {progress.done} of {progress.total} done
                            </p>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  {mine ? (
                    <Link href={claimHref} className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
                      View and download
                    </Link>
                  ) : progress.earned ? (
                    <Link href={claimHref} className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
                      Claim my certificate
                    </Link>
                  ) : (
                    <Link href={workHref(cert, inInvest)} className="inline-flex h-10 items-center rounded-full border border-primary px-5 text-sm font-semibold text-foreground">
                      Keep going
                    </Link>
                  )}
                </div>
              </section>
            );
          })}
          <p className="pt-2 text-sm text-muted-foreground">
            These are educational certificates of completion. They are not professional qualifications, licences or accreditation, and they don&apos;t
            qualify anyone to give financial advice.
          </p>
        </div>
      )}
    </EngagementPage>
  );
}

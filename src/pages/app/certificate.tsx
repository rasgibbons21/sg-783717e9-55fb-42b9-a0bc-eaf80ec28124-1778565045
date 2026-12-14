import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { CertificateGenerator } from "@/components/CertificateGenerator";
import { supabase } from "@/integrations/supabase/client";
import { getCertificate } from "@/lib/certificates/catalog";
import { formatIssued } from "@/lib/certificates/artwork";

interface IssuedCertificate {
  certificate_id: string;
  issued_date: string | null;
}

/** Issues (once) and shows one certificate. The server checks her records before anything is issued. */
export default function CertificatePage() {
  const router = useRouter();
  const cert = getCertificate(router.query.course);
  const [loading, setLoading] = useState(true);
  const [issued, setIssued] = useState<IssuedCertificate | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [defaultName, setDefaultName] = useState("");
  const [certName, setCertName] = useState("");
  const [nameConfirmed, setNameConfirmed] = useState(false);

  useEffect(() => {
    if (!router.isReady) return;
    if (!cert) {
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace(`/onboarding?returnTo=${encodeURIComponent(`/app/certificate?course=${cert.id}`)}`);
        return;
      }
      const { data } = await supabase.from("profiles").select("full_name").eq("id", session.user.id).maybeSingle();
      const name = (data?.full_name ?? "").trim();
      const res = await fetch("/api/certificate/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ course_id: cert.id }),
      });
      const result = await res.json().catch(() => ({}));
      if (!active) return;
      setDefaultName(name);
      setCertName(name);
      if (res.ok && result.certificate_id) setIssued({ certificate_id: result.certificate_id, issued_date: result.issued_date ?? null });
      else setProblem(result.error ?? "We couldn't open your certificate just now. Please try again.");
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [router, router.isReady, cert]);

  return (
    <>
      <SEO title="Your certificate - She Blooms Wealth" description="Your She Blooms Wealth educational certificate of completion." />
      <Layout>
        <div className="mx-auto max-w-4xl px-4 py-6">
          <Link href="/certificates" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> My certificates
          </Link>

          {loading ? (
            <div className="flex min-h-[40vh] items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" />
            </div>
          ) : !cert ? (
            <p className="mt-8 text-base text-foreground">We don&apos;t recognise that certificate. Your certificates are all listed on My certificates.</p>
          ) : problem || !issued ? (
            <div className="mx-auto mt-8 max-w-md rounded-3xl bg-card p-6 text-center shadow-[var(--bloom-shadow)]">
              <h1 className="text-2xl text-foreground">{cert.title}</h1>
              <p className="mt-3 text-base text-foreground">{problem}</p>
              <Link href="/certificates" className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
                See my progress
              </Link>
            </div>
          ) : !nameConfirmed ? (
            <div className="mx-auto mt-8 max-w-md text-center">
              <h1 className="text-3xl text-foreground">Congratulations</h1>
              <p className="mt-2 text-base text-muted-foreground">
                You&apos;ve completed <strong className="text-foreground">{cert.title}</strong>. Type the name you&apos;d like on your certificate.
              </p>
              <input
                type="text"
                value={certName}
                maxLength={60}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Your name"
                aria-label="Name on the certificate"
                className="mt-6 h-14 w-full rounded-2xl border border-border bg-card px-4 text-center font-serif text-xl text-foreground outline-none focus:border-primary"
              />
              <button
                onClick={() => setNameConfirmed(true)}
                disabled={!certName.trim()}
                className="mt-4 h-12 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-50"
              >
                Show my certificate
              </button>
              {defaultName && defaultName !== certName && (
                <button onClick={() => setCertName(defaultName)} className="mt-3 text-sm text-muted-foreground underline">
                  Use my account name: {defaultName}
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6">
              <h1 className="text-center text-3xl text-foreground">Your certificate</h1>
              <p className="mt-1 text-center text-sm text-muted-foreground">Turn your phone sideways for a bigger view.</p>
              <div className="mt-5">
                <CertificateGenerator
                  userName={certName.trim()}
                  courseTitle={cert.title}
                  completionDate={formatIssued(issued.issued_date) || formatIssued(new Date().toISOString())}
                  certificateId={issued.certificate_id}
                  pansyMessage={cert.pansy}
                  fileName={`sbw-${cert.id}-certificate.pdf`}
                />
              </div>
              <div className="mt-4 text-center">
                <button onClick={() => setNameConfirmed(false)} className="text-sm text-muted-foreground underline">
                  Change the name
                </button>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}

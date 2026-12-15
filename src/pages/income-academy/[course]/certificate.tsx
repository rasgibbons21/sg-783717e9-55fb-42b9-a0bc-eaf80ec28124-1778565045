import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { CertificateGenerator } from "@/components/CertificateGenerator";
import { PansySays } from "@/components/journey/JourneyBits";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { getCourse } from "@/data/income-academy";
import { formatIssued } from "@/lib/certificates/artwork";
import { isCourseComplete, lessonsDone } from "@/lib/income-academy/progress";
import { useIncomeAcademy } from "@/lib/income-academy/useIncomeAcademy";
import { academyCertificateId, courseStaticPaths, courseStaticProps } from "@/lib/income-academy/paths";

export const getStaticPaths = courseStaticPaths;
export const getStaticProps = courseStaticProps;

export default function CourseCertificatePage({ slug }: { slug: string }) {
  const course = getCourse(slug)!;
  const { userId, userName } = useSubscription();
  const { state, loaded } = useIncomeAcademy(userId);
  const p = state.courses[slug];
  const complete = isCourseComplete(state, slug);
  const [name, setName] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (userName && !name) setName(userName.trim());
  }, [userName, name]);

  const completedAt = p?.completedAt ?? p?.assessment?.at ?? new Date().toISOString();
  const left = course.lessons.length - lessonsDone(p, slug);

  return (
    <>
      <SEO title={`${course.title} certificate`} description={`Certificate of completion for ${course.title}.`} />
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-6">
          <Link href={`/income-academy/${slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> {course.title}
          </Link>

          {!loaded ? (
            <p className="mt-6 text-muted-foreground">Loading your progress…</p>
          ) : !complete ? (
            <div className="mt-6 space-y-4">
              <h1 className="font-serif text-3xl font-semibold">Your certificate is waiting</h1>
              <PansySays pose="encouraging">
                {left > 0
                  ? `Finish the last ${left} lesson${left === 1 ? "" : "s"} and pass the final assessment, and your certificate will be ready here.`
                  : "Pass the final assessment and your certificate will be ready here."}
              </PansySays>
              <Link href={left > 0 ? `/income-academy/${slug}` : `/income-academy/${slug}/assessment`} className="inline-flex rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
                {left > 0 ? "Back to the lessons" : "Take the final assessment"}
              </Link>
            </div>
          ) : !confirmed ? (
            <div className="mx-auto mt-6 max-w-md rounded-3xl bg-card p-6 shadow-[var(--bloom-shadow)]">
              <h1 className="font-serif text-2xl font-semibold">What name goes on your certificate?</h1>
              <label className="mt-4 block text-sm font-semibold">
                Full name
                <input
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 font-normal focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <button type="button" onClick={() => setConfirmed(true)} disabled={!name.trim()} className="mt-4 h-12 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-50">
                Show my certificate
              </button>
            </div>
          ) : (
            <div className="mt-6">
              <h1 className="text-center font-serif text-3xl font-semibold">Your certificate</h1>
              <p className="mt-1 text-center text-sm text-muted-foreground">Turn your phone sideways for a bigger view.</p>
              <div className="mt-5">
                <CertificateGenerator
                  userName={name.trim()}
                  courseTitle={`${course.title} · SheBlooms Income Academy`}
                  completionDate={formatIssued(completedAt)}
                  certificateId={academyCertificateId(slug, userId ?? name.trim(), completedAt)}
                  pansyMessage="You showed up, did the work and planted something real. I'm so proud of you. Keep growing."
                  fileName={`sbw-income-academy-${slug}-certificate.pdf`}
                />
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm">
                <button type="button" onClick={() => setConfirmed(false)} className="text-muted-foreground underline">
                  Change the name
                </button>
                <Link href={course.flagship ? "/lab" : course.nextStep.href} className="font-semibold text-primary underline">
                  {course.flagship ? "Launch Bloom Product Lab" : course.nextStep.label}
                </Link>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}

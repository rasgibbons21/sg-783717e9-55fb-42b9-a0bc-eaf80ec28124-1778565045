import type { GetStaticPaths, GetStaticProps } from "next";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { ALL_LESSONS, getLesson } from "@/data/lessons-stocks";

export default function LessonPage({ slug }: { slug: string }) {
  const { isLoggedIn, isLoading } = useSubscription();
  const lesson = getLesson(slug);

  return (
    <>
      <SEO title={`${lesson?.title ?? "Lesson"} - Bloom`} description={lesson?.subtitle ?? "A free interactive lesson from Bloom."} />
      <Layout>
        {isLoggedIn && lesson ? (
          <LessonPlayer lesson={lesson} />
        ) : isLoading ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" />
          </div>
        ) : (
          <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-6 py-12 text-center">
            <div aria-hidden="true" className="mb-5 rounded-full bg-accent p-4 text-3xl text-primary">✿</div>
            <h1 className="text-4xl text-foreground">Keep your place as you learn</h1>
            <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">Create your free account to open this interactive lesson, practise on the chart and save your progress.</p>
            <Link href={`/onboarding?returnTo=${encodeURIComponent(`/lessons/${slug}`)}`} className="mt-7 inline-flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground shadow-[var(--bloom-shadow)]">Start free</Link>
            <Link href={`/onboarding?mode=login&returnTo=${encodeURIComponent(`/lessons/${slug}`)}`} className="mt-4 text-sm font-medium text-primary underline underline-offset-4">Already have an account? Sign in</Link>
          </div>
        )}
      </Layout>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: ALL_LESSONS.map((lesson) => ({ params: { slug: lesson.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => ({
  props: { slug: params?.slug as string },
});

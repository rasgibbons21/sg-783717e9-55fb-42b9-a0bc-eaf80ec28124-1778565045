import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import { ArrowLeft, Check, TriangleAlert } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { WORK_FROM_HOME, getWorkFromHomeTutorial } from "@/data/work-from-home";
import { withLocales } from "@/i18n/paths";
import { T } from "@/i18n";

export default function WorkFromHomeTutorialPage({ slug }: { slug: string }) {
  const tutorial = getWorkFromHomeTutorial(slug);
  if (!tutorial) return null;
  const { title, blurb, icon: Icon, minutes, needs, steps, watchOut } = tutorial;
  const index = WORK_FROM_HOME.findIndex((t) => t.slug === slug);
  const next = WORK_FROM_HOME[(index + 1) % WORK_FROM_HOME.length];

  return (
    <>
      <SEO title={`${title} from home - She Blooms Wealth`} description={blurb} />
      <Layout>
        <article className="mx-auto max-w-2xl px-4 py-6">
          <Link href="/work-from-home" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <T>All tutorials</T>
          </Link>

          <header className="mt-4 rounded-3xl bg-secondary p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-primary">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-3 text-3xl font-semibold leading-tight text-foreground"><T>{title}</T></h1>
            <p className="mt-2 text-base text-muted-foreground"><T>{blurb}</T></p>
            <p className="mt-2 text-sm text-muted-foreground"><T>{minutes}</T> <T>min read</T></p>
          </header>

          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold text-foreground"><T>What you need</T></h2>
            <ul className="mt-2 space-y-2">
              {needs.map((need) => (
                <li key={need} className="flex gap-2 text-base text-foreground">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <T>{need}</T>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h2 className="text-lg font-semibold text-foreground"><T>Step by step</T></h2>
            <ol className="mt-3 space-y-3">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    <T>{i + 1}</T>
                  </span>
                  <span>
                    <span className="block font-semibold text-foreground"><T>{step.title}</T></span>
                    <span className="mt-1 block text-base text-muted-foreground"><T>{step.body}</T></span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-6 rounded-2xl border border-border bg-accent/40 p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <TriangleAlert className="h-5 w-5 text-primary" aria-hidden="true" />
              <T>Watch out for</T>
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-base text-foreground">
              {watchOut.map((item) => (
                <li key={item}><T>{item}</T></li>
              ))}
            </ul>
          </section>

          <p className="mt-6 text-sm text-muted-foreground">
            <T>Earnings depend on your skills, time and market, and nothing here promises income.</T>
          </p>

          <Link href={`/work-from-home/${next.slug}`} className="mt-4 flex items-center justify-between rounded-2xl bg-primary p-5 text-primary-foreground">
            <span>
              <span className="block text-sm opacity-80"><T>Next tutorial</T></span>
              <span className="mt-0.5 block text-lg font-semibold"><T>{next.title}</T></span>
            </span>
            <ArrowLeft className="h-5 w-5 rotate-180" aria-hidden="true" />
          </Link>
        </article>
      </Layout>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: withLocales(WORK_FROM_HOME.map((t) => ({ params: { slug: t.slug } })), locales),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => ({
  props: { slug: String(params?.slug) },
});

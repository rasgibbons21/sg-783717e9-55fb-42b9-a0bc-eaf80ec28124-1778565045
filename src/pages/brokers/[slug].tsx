import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import { Download, ExternalLink, Info } from "lucide-react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { RiskNote } from "@/components/RiskNote";
import { brokers } from "@/config/brokers";
import { useBrokerNotice } from "@/hooks/useBrokerNotice";
import { canShowOpenButton } from "@/lib/brokers/region";
import { CATEGORIES, CFD_WARNING, STOCK_NOTES, categoriesOf, factsOf, isCfdBroker, officialUrl } from "@/lib/brokers/directory";
import { recordBrokerClick } from "@/lib/brokers/track";
import { withLocales } from "@/i18n/paths";

export default function BrokerReport({ slug }: { slug: string }) {
  const notice = useBrokerNotice();
  const broker = brokers.find((b) => b.slug === slug)!;
  const official = officialUrl(broker);
  const showAffiliate = canShowOpenButton(broker, notice) && broker.relationshipType === "affiliate";
  const cfd = isCfdBroker(broker);
  const usBlocked = notice === "us" && !broker.regions.includes("US");
  const suits = categoriesOf(broker).map((id) => CATEGORIES.find((c) => c.id === id)!);
  const source = `/brokers/${broker.slug}`;

  return (
    <>
      <SEO title={`${broker.name} broker report - She Blooms Wealth`} description={`What ${broker.name} offers, what to check before opening an account, and who it may suit.`} />
      <Layout>
        <div className="mx-auto max-w-2xl space-y-6 px-4 py-6">
          <header className="rounded-3xl border border-[var(--bloom-rule)] bg-card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Broker report</p>
            <h1 className="mt-2 text-4xl leading-tight text-foreground">{broker.name}</h1>
            <p className="mt-3 text-base leading-relaxed text-foreground">{STOCK_NOTES[broker.id]?.offers ?? broker.shortDescription}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              {broker.verifiedAt ? `Details last checked on ${broker.verifiedAt}.` : "These details haven't been checked against the broker's site yet."} Fees and rules change, so confirm them with {broker.name} before you open an account.
            </p>
          </header>

          {usBlocked && (
            <section role="note" className="flex gap-3 rounded-3xl bg-accent p-5">
              <Info className="mt-1 h-5 w-5 shrink-0 text-[var(--bloom-gold)]" />
              <p className="text-base leading-relaxed text-foreground">{broker.name} doesn&apos;t generally accept US residents, so this report is for information only.</p>
            </section>
          )}
          {cfd && <p className="rounded-2xl bg-accent p-4 text-sm leading-relaxed text-foreground">{CFD_WARNING}</p>}

          <section aria-labelledby="facts">
            <h2 id="facts" className="text-2xl text-foreground">The facts</h2>
            <dl className="mt-3 divide-y divide-[var(--bloom-rule)] rounded-3xl border border-[var(--bloom-rule)] bg-card">
              {factsOf(broker).map((fact) => (
                <div key={fact.label} className="grid grid-cols-[8rem_1fr] gap-3 p-4">
                  <dt className="text-sm font-semibold text-muted-foreground">{fact.label}</dt>
                  <dd className="text-base text-foreground">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {(broker.strengths.length > 0 || broker.limitations.length > 0) && (
            <section className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-[var(--bloom-rule)] p-5">
                <h2 className="text-xl text-foreground">Strengths</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-base text-foreground">
                  {broker.strengths.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-3xl border border-[var(--bloom-rule)] p-5">
                <h2 className="text-xl text-foreground">Limits to know</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-base text-foreground">
                  {broker.limitations.length ? broker.limitations.map((item) => <li key={item}>{item}</li>) : <li>None recorded yet. Read the broker&apos;s terms.</li>}
                </ul>
              </div>
            </section>
          )}

          {suits.length > 0 && (
            <section className="rounded-3xl border border-[var(--bloom-rule)] p-5">
              <h2 className="text-xl text-foreground">Who it may suit</h2>
              <ul className="mt-2 space-y-2 text-base text-foreground">
                {suits.map((c) => (
                  <li key={c.id}>
                    <strong>{c.label}:</strong> {c.blurb}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="space-y-3 rounded-3xl border border-[var(--bloom-rule)] p-5">
            <h2 className="text-xl text-foreground">Links</h2>
            {official && (
              <a
                href={official}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => recordBrokerClick(broker, source, false)}
                className="flex h-11 items-center gap-2 text-base font-semibold text-foreground underline-offset-4 hover:underline"
              >
                {broker.name}&apos;s official website <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {showAffiliate && (
              <>
                <a
                  href={broker.affiliateUrl}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  onClick={() => recordBrokerClick(broker, source, true)}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-primary px-5 text-sm font-semibold text-foreground"
                >
                  Open an account with {broker.name} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <p className="text-xs text-muted-foreground">Affiliate link. She Blooms Wealth may earn a commission if you open an account through it, at no extra cost to you.</p>
              </>
            )}
            {broker.sourceNotes && <p className="text-xs text-muted-foreground">Source: {broker.sourceNotes}</p>}
          </section>

          <div className="flex flex-wrap gap-2">
            <Link href="/brokers/guide" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              <Download className="h-4 w-4" aria-hidden="true" /> Download the broker guide
            </Link>
            <Link href="/brokers" className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground">
              All brokers
            </Link>
          </div>

          <RiskNote />
        </div>
      </Layout>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: withLocales(brokers.filter((b) => b.active).map((b) => ({ params: { slug: b.slug } })), locales),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => ({ props: { slug: params?.slug as string } });

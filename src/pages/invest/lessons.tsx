import { InvestLessons, INVEST_LESSONS } from "@/components/bloom/InvestLessons";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";

/** All twelve Bloom Invest lessons, with her progress and the certificate. */
export default function BloomInvestLessons() {
  return (
    <>
      <SEO
        title="Lessons - Bloom Invest"
        description="Twelve short, free lessons on how investing works, from what investing is to fees, risk and retirement."
        url="https://invest.shebloomswealth.app/invest/lessons"
      />
      <Layout>
        <section aria-labelledby="lessons-title" className="mx-auto max-w-[880px] px-4 py-10 sm:px-6 md:py-16">
          <h1 id="lessons-title" className="text-[32px] leading-[36px] sm:text-[40px] sm:leading-[44px] lg:text-[52px] lg:leading-[56px]">
            Your {INVEST_LESSONS.length} investing lessons
          </h1>
          <p className="mt-4 max-w-[620px] text-[18px] leading-[28px] text-[var(--bloom-quiet)]">
            Take them in order, a few minutes at a time. Each one ends with a short quiz. Finish all {INVEST_LESSONS.length} for a free
            certificate of completion.
          </p>
          <div className="mt-8">
            <InvestLessons compact />
          </div>
        </section>
      </Layout>
    </>
  );
}

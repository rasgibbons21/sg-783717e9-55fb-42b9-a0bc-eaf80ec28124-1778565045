import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Card } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function Disclaimer() {
  return (
    <Layout>
      <SEO
        title="Risk & Education Disclaimer - She Blooms Wealth"
        description="Risk and education information for She Blooms Wealth by Cinder Vault Enterprises LLC."
      />
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <div>
          <h1 className="mb-2 font-serif text-4xl font-bold text-primary">Risk &amp; Education Disclaimer</h1>
          <p className="text-muted-foreground">Cinder Vault Enterprises LLC</p>
        </div>

        <Card className="border-destructive bg-destructive/5 p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-6 w-6 shrink-0 text-destructive" />
            <div>
              <h2 className="mb-2 font-serif text-xl font-semibold text-destructive">IMPORTANT - PLEASE READ CAREFULLY</h2>
              <p className="text-sm text-foreground">
                The following disclaimer explains the limits of She Blooms Wealth. By using the service, you acknowledge that you have read and understood this information.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="prose prose-sm max-w-none">
            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Not Financial Advice</h2>
            <p className="mb-2 text-foreground">
              She Blooms Wealth and all content provided by Pansy, our AI guide, is for education and general information only.
            </p>
            <p className="mb-2 text-foreground">Nothing on this platform should be interpreted as:</p>
            <ul className="mb-6 space-y-2 text-foreground">
              <li>Financial or investment advice</li>
              <li>A recommendation to buy or sell any security</li>
              <li>An endorsement of any particular investment strategy</li>
              <li>A guarantee of any investment outcome</li>
              <li>Personal business, tax, legal or options advice</li>
            </ul>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">High Risk of Loss</h2>
            <p className="mb-6 text-foreground">
              Trading stocks involves risk, and you can lose some or all of the money you invest. Options are complex: an option buyer can lose the full premium paid, and some options seller positions can expose the seller to very large or theoretically unlimited losses. Some brokers listed on She Blooms Wealth offer CFDs, which use leverage and carry a high risk of loss. Check product and contract terms carefully and consider seeking independent advice.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Side-Hustle Education</h2>
            <p className="mb-6 text-foreground">
              Side-hustle lessons are general education, not business, tax or legal advice. Starting a business or selling products can involve expenses, platform rules, taxes, intellectual-property obligations and uncertain results. No income or success is promised.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Simulated Results</h2>
            <p className="mb-6 text-foreground">
              Practice trades and the leaderboards use simulated money. Simulated results don't include all real-world costs and pressures, and they don't predict real results.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Budget &amp; Savings</h2>
            <p className="mb-6 text-foreground">
              Budgeting tools are educational. Projections are estimates, not guarantees. Ideas to study are the same for every member, are never based on your savings, and are not recommendations to invest.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">No Registered Status</h2>
            <p className="mb-2 text-foreground">Cinder Vault Enterprises LLC and Bloom are NOT:</p>
            <ul className="mb-6 space-y-2 text-foreground">
              <li>Registered investment advisors</li>
              <li>Licensed broker-dealers</li>
              <li>Financial planners or consultants</li>
              <li>Affiliated with any regulatory body</li>
            </ul>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Risk Disclosure</h2>
            <p className="mb-6 text-foreground">
              All investing involves significant risk, including the possible loss of principal. Past performance of any security, ETF, stock, or investment strategy does not guarantee future results. Market conditions change rapidly and unpredictably. You should never invest money you cannot afford to lose.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">AI Analysis Disclosure</h2>
            <p className="mb-6 text-foreground">
              Pansy's educational responses are generated by artificial intelligence and may be incomplete, inaccurate or out of date. Pansy does not analyse live stock charts or know your personal circumstances. Verify information independently and do not rely on AI output to make financial, options, business, tax or legal decisions.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Broker Affiliate Disclosure</h2>
            <p className="mb-6 text-foreground">
              Some broker or platform links on She Blooms Wealth are affiliate links. Cinder Vault Enterprises LLC may earn a referral fee if you sign up through those links, at no extra cost to you. Affiliate relationships do not change the educational lessons. Availability and terms depend on the provider and your location.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Consult a Professional</h2>
            <p className="mb-6 text-foreground">
              Before making any investment decisions, we strongly encourage you to consult with a qualified financial advisor who understands your personal financial situation, goals, and risk tolerance.
            </p>

            <h2 className="mb-4 font-serif text-2xl font-semibold text-primary">Contact</h2>
            <p className="text-foreground">
              For questions about this disclaimer, contact:<br />
              <a href="mailto:cindervaultenterprisesllc@gmail.com" className="text-primary hover:underline">cindervaultenterprisesllc@gmail.com</a><br />
              Cinder Vault Enterprises LLC<br />
              <a href="https://shebloomswealth.app" className="text-primary hover:underline">shebloomswealth.app</a>
            </p>
          </div>
        </Card>

        <Card className="border-accent bg-accent/5 p-4">
            <p className="text-sm text-muted-foreground">
              This is educational content only and does not constitute financial, options, business, tax or legal advice. She Blooms Wealth is not liable for decisions or losses based on educational material.
          </p>
        </Card>
      </div>
    </Layout>
  );
}

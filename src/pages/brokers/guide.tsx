import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { SEO } from "@/components/SEO";
import { brokers } from "@/config/brokers";
import { useBrokerNotice } from "@/hooks/useBrokerNotice";
import { brokersFor, canShowOpenButton } from "@/lib/brokers/region";
import { CATEGORIES, CFD_WARNING, STOCK_NOTES, categoriesOf, factsOf, isCfdBroker, officialUrl } from "@/lib/brokers/directory";
import { recordBrokerClick } from "@/lib/brokers/track";

/** A plain, printable guide. "Save as PDF" uses the device's own print dialog, so links stay clickable in the file. */
export default function BrokerGuide() {
  const notice = useBrokerNotice();
  const listed = brokersFor(notice, brokers);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <SEO title="Broker guide - She Blooms Wealth" description="A printable guide to the brokers listed on She Blooms Wealth, with official and affiliate links." />
      <main className="mx-auto max-w-3xl bg-white px-6 py-8 text-[#2b1f2b] print:px-0 print:py-0">
        <div className="mb-6 flex items-center justify-between gap-3 print:hidden">
          <Link href="/brokers" className="inline-flex items-center gap-1 text-sm font-semibold">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to brokers
          </Link>
          <button onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#570D39] px-5 text-sm font-semibold text-white">
            <Printer className="h-4 w-4" aria-hidden="true" /> Save as PDF
          </button>
        </div>

        <header className="border-b border-[#e5dccd] pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7a6a7a]">She Blooms Wealth</p>
          <h1 className="mt-1 text-3xl font-semibold">Broker guide</h1>
          <p className="mt-2 text-sm text-[#5b4c5b]">
            Prepared {today}. For education only, not financial advice. Fees, rules and availability change, so confirm every detail on the broker&apos;s own site.
            {notice === "us" && " This copy shows brokers for US residents."}
          </p>
        </header>

        {listed.map((broker) => {
          const official = officialUrl(broker);
          const affiliate = canShowOpenButton(broker, notice) && broker.relationshipType === "affiliate" ? broker.affiliateUrl : null;
          const suits = categoriesOf(broker).map((id) => CATEGORIES.find((c) => c.id === id)!.label);
          return (
            <section key={broker.id} className="break-inside-avoid border-b border-[#e5dccd] py-5">
              <h2 className="text-2xl font-semibold">{broker.name}</h2>
              <p className="mt-1 text-sm">{STOCK_NOTES[broker.id]?.offers ?? broker.shortDescription}</p>
              {isCfdBroker(broker) && <p className="mt-2 text-xs italic">{CFD_WARNING}</p>}
              <table className="mt-3 w-full text-sm">
                <tbody>
                  {factsOf(broker).map((fact) => (
                    <tr key={fact.label} className="align-top">
                      <th className="w-36 py-1 pr-3 text-left font-semibold text-[#5b4c5b]">{fact.label}</th>
                      <td className="py-1">{fact.value}</td>
                    </tr>
                  ))}
                  {suits.length > 0 && (
                    <tr className="align-top">
                      <th className="w-36 py-1 pr-3 text-left font-semibold text-[#5b4c5b]">May suit</th>
                      <td className="py-1">{suits.join(", ")}</td>
                    </tr>
                  )}
                  <tr className="align-top">
                    <th className="w-36 py-1 pr-3 text-left font-semibold text-[#5b4c5b]">Last checked</th>
                    <td className="py-1">{broker.verifiedAt ?? "Not checked yet"}</td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-3 space-y-1 text-sm">
                {official && (
                  <p>
                    Official site:{" "}
                    <a href={official} target="_blank" rel="noopener noreferrer" onClick={() => recordBrokerClick(broker, "/brokers/guide", false)} className="font-semibold underline">
                      {official}
                    </a>
                  </p>
                )}
                {affiliate && (
                  <p>
                    Affiliate link:{" "}
                    <a href={affiliate} target="_blank" rel="sponsored noopener noreferrer" onClick={() => recordBrokerClick(broker, "/brokers/guide", true)} className="break-all font-semibold underline">
                      {affiliate}
                    </a>
                  </p>
                )}
              </div>
            </section>
          );
        })}

        <footer className="pt-5 text-xs text-[#5b4c5b]">
          <p>
            Affiliate links are marked. She Blooms Wealth may earn a commission if you open an account through one, at no extra cost to you. That doesn&apos;t change which brokers are listed or what we say about them.
          </p>
          <p className="mt-2">
            Trading involves risk, and you can lose money. CFDs carry a high risk of losing money quickly. She Blooms Wealth isn&apos;t a broker and is a product of Cinder Vault Enterprise LLC.
          </p>
        </footer>
      </main>
    </>
  );
}

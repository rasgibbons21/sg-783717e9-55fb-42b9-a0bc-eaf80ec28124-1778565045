import Link from "next/link";
import { BloomMark } from "@/components/brand/BloomMark";
import { cinderVaultCapitalUrl } from "@/config/ecosystem";
import { T } from "@/i18n";
import { LanguagePicker } from "@/components/LanguagePicker";

const COPY =
  "She Blooms Wealth is for education only and isn't financial advice. Trading stocks involves risk, and you can lose money. Practice trades use simulated money, and practice results don't predict real results.";

/** The standing risk reminder. `footer` closes a page, `inline` sits inside a card or lesson. */
export function RiskNote({ variant = "inline" }: { variant?: "footer" | "inline" }) {
  if (variant === "footer") {
    const capital = cinderVaultCapitalUrl();
    return (
      <footer className="mx-auto max-w-3xl px-4 pb-6 pt-10 text-center text-xs leading-relaxed text-muted-foreground">
        <p><T>{COPY}</T></p>
        <p className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1">
          <Link href="/disclaimer" className="underline underline-offset-2"><T>Disclaimer</T></Link>
          <Link href="/terms" className="underline underline-offset-2"><T>Terms</T></Link>
          <Link href="/privacy" className="underline underline-offset-2"><T>Privacy</T></Link>
          <Link href="/delete-account" className="underline underline-offset-2"><T>Delete account</T></Link>
          <Link href="/contact" className="underline underline-offset-2"><T>Contact</T></Link>
        </p>
        <div className="mt-5 flex justify-center">
          <LanguagePicker />
        </div>
        <div className="mt-6 border-t border-[var(--bloom-rule)] pt-5">
          <p className="flex items-center justify-center gap-2 text-sm text-foreground">
            <BloomMark size={20} />
            <span className="font-serif"><T>She Blooms Wealth</T></span>
          </p>
          <p className="mt-1"><T>A product of Cinder Vault Enterprise LLC</T></p>
          <p className="mt-1">
            <T>Part of the group alongside</T><T>{" "}</T>
            {capital ? (
              <a href={capital} target="_blank" rel="noopener" className="underline underline-offset-2">
                <T>CinderVault Capital</T>
              </a>
            ) : (
              <span><T>CinderVault Capital</T></span>
            )}
          </p>
          <p className="mt-1">© {new Date().getFullYear()} <T>Cinder Vault Enterprise LLC</T></p>
        </div>
      </footer>
    );
  }

  return <p className="rounded-2xl bg-secondary px-4 py-3 text-xs leading-relaxed text-muted-foreground"><T>{COPY}</T></p>;
}

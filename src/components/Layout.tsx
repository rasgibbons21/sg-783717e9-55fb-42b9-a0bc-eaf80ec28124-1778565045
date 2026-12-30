import { useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { BloomMark } from "@/components/brand/BloomMark";
import { RiskNote } from "@/components/RiskNote";
import { SignUpBanner } from "./SignUpBanner";
import { SignInGate } from "./SignInGate";
import { AppShell } from "./AppShell";
import { LanguagePicker } from "./LanguagePicker";
import { cn } from "@/lib/utils";
import { T, useT } from "@/i18n";
import { BloomShell } from "@/components/bloom/BloomShell";
import { appForPath } from "@/lib/apps";
import { useAppId } from "@/lib/useAppId";
import { needsAccount } from "@/lib/signInGate";

/** Legal pages stay in English, so a translated visit says which version applies. */
const LEGAL_PAGES = ["/privacy", "/terms", "/disclaimer", "/refund-policy", "/delete-account"];

const PUBLIC_PAGES = ["/", "/about", "/privacy", "/terms", "/disclaimer", "/refund-policy", "/contact", "/delete-account"];

export function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { toast } = useToast();
  const { isLoggedIn, isLoading } = useSubscription();
  const { locale } = useT();
  const appId = useAppId();

  useEffect(() => {
    const handleRateLimit = () => {
      toast({
        title: "Just a moment",
        description: "Prices are busy right now. Please try again shortly.",
      });
    };

    window.addEventListener("fmp-rate-limit", handleRateLimit);
    return () => window.removeEventListener("fmp-rate-limit", handleRateLimit);
  }, [toast]);

  const signedOut = !isLoading && !isLoggedIn;
  const gated = signedOut && needsAccount(router.pathname);
  const page = gated ? <SignInGate /> : children;

  // A Bloom app's own pages always use its frame; shared pages (Ask Pansy, account, legal) do inside the app.
  const bloomApp = appForPath(router.pathname) ?? (appId === "main" ? null : appId);
  if (bloomApp) {
    return (
      <>
        <BloomShell app={bloomApp}>{page}</BloomShell>
        <Toaster />
      </>
    );
  }

  if (!PUBLIC_PAGES.includes(router.pathname)) {
    return (
      <>
        <AppShell>
          {signedOut && !gated && <SignUpBanner />}
          {page}
        </AppShell>
        <Toaster />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-3 sm:px-4">
          <Link href="/" className="flex items-center gap-2">
            <BloomMark size={28} />
            <span className="hidden whitespace-nowrap font-serif text-[15px] font-semibold text-foreground min-[340px]:inline sm:text-xl">
              <T>She Blooms Wealth</T>
            </span>
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <LanguagePicker compact className="hidden sm:inline-flex" />
            {!isLoading && !isLoggedIn && (
              <Link
                href="/onboarding?mode=login"
                // Longer words in other languages don't fit beside the button on a phone; the front page repeats this link below.
                className={cn(
                  "h-10 items-center whitespace-nowrap rounded-full px-2 text-sm font-semibold text-foreground sm:px-3",
                  locale === "en" ? "inline-flex" : "hidden min-[480px]:inline-flex",
                )}
              >
                <T>Sign in</T>
              </Link>
            )}
            {!isLoading && (
              <Link
                href={isLoggedIn ? "/home" : "/onboarding"}
                className="inline-flex h-10 items-center whitespace-nowrap rounded-full bloom-cta px-3 text-sm font-bold sm:px-4 transition-transform active:scale-95"
              >
                <T>{isLoggedIn ? "Open the app" : "Start free"}</T>
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="w-full flex-1">
        {locale !== "en" && LEGAL_PAGES.includes(router.pathname) && (
          <p role="note" className="mx-auto mt-4 max-w-3xl rounded-2xl bg-accent px-4 py-3 text-sm text-foreground">
            <T>This page is only available in English. The English version is the one that applies.</T>
          </p>
        )}
        {children}
      </main>
      <RiskNote variant="footer" />
      <Toaster />
    </div>
  );
}

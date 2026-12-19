import { ReactNode } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { BLOOM_APPS, MAIN_ORIGIN, signInHref, signUpHref, type BloomAppId } from "@/lib/apps";
import { cn } from "@/lib/utils";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600&family=Figtree:wght@400;600&display=swap";

function isActive(path: string, href: string, all: string[]) {
  if (path === href) return true;
  if (all.includes(path)) return false;
  // A page lights up the most specific nav item it sits under.
  const owners = all.filter((h) => path.startsWith(`${h}/`));
  return owners.length > 0 && owners.sort((a, b) => b.length - a.length)[0] === href;
}

/** Each Bloom app's mark: a plum tile with its own line, then the name. */
const GLYPHS: Record<BloomAppId, string> = {
  income: "M7 19h5v-4h4v-4h5",
  money: "M7 9h14M7 14h10M7 19h6",
};

export function BloomWordmark({ app }: { app: BloomAppId }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="var(--bloom-plum)" />
        <path d={GLYPHS[app]} fill="none" stroke="#fff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="whitespace-nowrap font-serif text-[19px] leading-none text-[var(--bloom-ink)]">{BLOOM_APPS[app].name}</span>
    </span>
  );
}

/** The frame for every Bloom app page: its own header and footer, the Bloom design tokens and fonts. */
export function BloomShell({ app, children }: { app: BloomAppId; children: ReactNode }) {
  const router = useRouter();
  const path = router.pathname;
  const config = BLOOM_APPS[app];
  const NAV = config.nav;
  const hrefs = NAV.map((n) => n.href);
  const { isLoggedIn, isLoading } = useSubscription();

  return (
    <div className="theme-bloom flex min-h-screen flex-col">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
        <meta name="theme-color" content="#F7F6FA" />
      </Head>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-[var(--bloom-line)] bg-[var(--bloom-page)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-6 px-4 sm:px-6">
          <Link href={config.home} aria-label={`${config.name} home`}>
            <BloomWordmark app={app} />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(path, item.href, hrefs) ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-semibold text-[var(--bloom-quiet)] hover:text-[var(--bloom-ink)]",
                      isActive(path, item.href, hrefs) && "text-[var(--bloom-plum)]",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {!isLoading && !isLoggedIn && (
              <>
                <Link href={signInHref(app)} className="whitespace-nowrap rounded-lg px-2 py-2 text-[15px] font-semibold text-[var(--bloom-ink)] sm:px-3">
                  Sign in
                </Link>
                <Link
                  href={signUpHref(app)}
                  className="inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-[var(--bloom-plum)] px-4 text-[15px] font-semibold text-white hover:brightness-90"
                >
                  Join free
                </Link>
              </>
            )}
            {!isLoading && isLoggedIn && (
              <Link href="/profile" className="rounded-lg px-3 py-2 text-[15px] font-semibold text-[var(--bloom-ink)]">
                My account
              </Link>
            )}
          </div>
        </div>
        <nav aria-label="Main" className="border-t border-[var(--bloom-line)] lg:hidden">
          <ul className="flex gap-1 overflow-x-auto px-3 py-2">
            {NAV.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={isActive(path, item.href, hrefs) ? "page" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-lg px-3 py-1.5 text-[15px] font-semibold text-[var(--bloom-quiet)]",
                    isActive(path, item.href, hrefs) && "bg-[var(--bloom-lilac)] text-[var(--bloom-plum)]",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main" className="w-full flex-1">
        {children}
      </main>

      <footer className="border-t border-[var(--bloom-line)]">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8 text-[15px] text-[var(--bloom-quiet)] sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            {config.name} is part of the{" "}
            <a href={MAIN_ORIGIN} className="font-semibold text-[var(--bloom-plum)] hover:underline">
              She Blooms Wealth
            </a>{" "}
            academy. One account works in every Bloom app.
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            <li><Link href="/terms" className="hover:underline">Terms</Link></li>
            <li><Link href="/privacy" className="hover:underline">Privacy</Link></li>
            <li><Link href="/disclaimer" className="hover:underline">Disclaimer</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            <li><Link href="/delete-account" className="hover:underline">Delete account</Link></li>
          </ul>
        </div>
        <p className="mx-auto max-w-[1120px] px-4 pb-8 text-[13px] leading-[18px] text-[var(--bloom-quiet)] sm:px-6">
          {config.footnote}
        </p>
      </footer>
    </div>
  );
}

import { ReactNode } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, UserRound } from "lucide-react";
import { HEADER_ITEMS, MOBILE_TAB_ITEMS, TAB_ITEMS, isActiveTab } from "@/config/navigation";
import { BloomMark } from "@/components/brand/BloomMark";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { PansyAvatar } from "@/components/journey/JourneyBits";
import { NotificationBell } from "@/components/home/NotificationBell";
import { RiskNote } from "@/components/RiskNote";
import { ReviewPrompt, useAutoReviewPrompt } from "@/components/ReviewPrompt";
import { cn } from "@/lib/utils";
import { LanguagePicker } from "@/components/LanguagePicker";
import { T } from "@/i18n";

const haptic = (ms = 8) => {
  try {
    navigator?.vibrate?.(ms);
  } catch {
    // Vibration isn't available on every device.
  }
};

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = router.pathname;
  const reviewPrompt = useAutoReviewPrompt();
  const isTopLevel = [...TAB_ITEMS, ...HEADER_ITEMS].some((item) => item.href === path) || path === "/work-from-home";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {reviewPrompt.show && path === "/home" && <ReviewPrompt onClose={reviewPrompt.dismiss} />}

      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-4">
          {!isTopLevel && (
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={() => {
                haptic();
                router.back();
              }}
              className="-ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-secondary lg:hidden"
              aria-label="Go back"
            >
              <ChevronLeft className="h-5 w-5" />
            </motion.button>
          )}

          <Link href="/home" className="flex items-center gap-2">
            <BloomMark size={32} />
            <span className="whitespace-nowrap font-serif text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              <T>She Blooms</T> <span className="text-primary"><T>Wealth</T></span>
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {TAB_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActiveTab(path, item) ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors",
                  isActiveTab(path, item) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary",
                )}
              >
                <T>{item.label}</T>
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {HEADER_ITEMS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary sm:inline-flex"
              >
                <T>{label}</T>
              </Link>
            ))}
            {/* The full menu fills the bar on laptops, so there the picker sits in the footer. */}
            <LanguagePicker compact className="hidden sm:inline-flex lg:hidden 2xl:inline-flex" />
            <NotificationBell />
            <Link
              href="/profile"
              aria-label="My profile"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-foreground transition-transform active:scale-95"
            >
              <UserRound className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full flex-1 pb-28 lg:pb-8">
        {children}
        <RiskNote variant="footer" />
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        aria-label="Main"
      >
        <div className="mx-auto grid h-[68px] max-w-lg grid-cols-5 items-end pb-1.5">
          {MOBILE_TAB_ITEMS.map((item) => {
            const { href, label, bloomIcon } = item;
            const active = isActiveTab(path, item, true);
            const centre = href === "/ask-pansy";
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={centre ? "Ask Pansy" : undefined}
                onClick={() => haptic()}
                className="flex flex-col items-center justify-end"
              >
                <motion.span whileTap={{ scale: 0.88 }} className="flex flex-col items-center gap-0.5">
                  {centre ? (
                    <span
                      className={cn(
                        "-mt-7 flex h-[60px] w-[60px] items-center justify-center rounded-full bg-primary p-1 shadow-[var(--bloom-shadow)] ring-4 ring-background",
                        active && "ring-[var(--tile-lavender)]",
                      )}
                    >
                      <PansyAvatar size={52} pose="welcome" />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "flex h-9 w-12 items-center justify-center rounded-full transition-colors",
                        active ? "bg-[var(--tile-lavender)]" : "opacity-75",
                      )}
                    >
                      {bloomIcon && <BloomIcon name={bloomIcon} size={28} />}
                    </span>
                  )}
                  <span
                    className={cn("text-[11px] leading-tight", active ? "font-bold text-primary" : "font-medium text-muted-foreground")}
                  >
                    <T>{label}</T>
                  </span>
                </motion.span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

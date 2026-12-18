import Link from "next/link";
import { T } from "@/i18n";

export function SignUpBanner() {
  return (
    <div className="border-b border-border bg-accent/60 px-4 py-3">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <p className="text-sm text-foreground"><T>Join free to save your progress as you learn.</T></p>
        <Link
          href="/onboarding"
          className="inline-flex h-9 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform active:scale-95"
        >
          <T>Start free</T>
        </Link>
      </div>
    </div>
  );
}

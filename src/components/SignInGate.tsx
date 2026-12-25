import Link from "next/link";
import { useRouter } from "next/router";
import { PansyPose } from "@/components/brand/PansyPose";
import { plainPath } from "@/lib/reviewPrompt";
import { signInHref } from "@/lib/signInGate";
import { T } from "@/i18n";

/** What a visitor without an account sees in place of an app page: one free account, then straight back here. */
export function SignInGate() {
  const path = plainPath(useRouter().asPath);
  return (
    <section data-sign-in-gate className="mx-auto max-w-md px-4 py-6 sm:py-10" aria-labelledby="sign-in-gate">
      <div className="flex justify-center rounded-t-3xl bg-[var(--tile-lavender)] pt-6">
        <PansyPose pose="welcome" width={150} decorative priority />
      </div>
      <div className="rounded-b-3xl border border-t-0 border-border bg-card p-6 text-center">
        <h1 id="sign-in-gate" className="text-3xl leading-tight text-foreground">
          <T>Sign in to get started</T>
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          <T>Your account is free. It keeps your plan, your progress and your budget together, on any phone you sign in on.</T>
        </p>
        <Link href={signInHref(path, "signup")} className="bloom-cta mt-6 flex min-h-12 w-full items-center justify-center rounded-full px-5 text-center font-bold transition-transform active:scale-95">
          <T>Create a free account</T>
        </Link>
        <Link href={signInHref(path, "login")} className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full border border-border px-5 text-center font-semibold text-foreground">
          <T>I already have an account</T>
        </Link>
        <p className="mt-4 text-sm text-muted-foreground">
          <T>No card needed. We never ask for a bank login.</T>
        </p>
      </div>
    </section>
  );
}

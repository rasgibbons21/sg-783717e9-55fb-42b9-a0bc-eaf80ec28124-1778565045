import type { ReactNode } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { canUse, PREMIUM_PLAN, type PremiumFeature } from "@/config/premium";
import { useSubscription } from "@/contexts/SubscriptionContext";

/** Shows the feature when the member can use it. While premium is switched off, that's everyone. */
export function PremiumGate({ feature, children }: { feature: PremiumFeature; children: ReactNode }) {
  const { tier, isLoading } = useSubscription();
  if (isLoading || canUse(feature, tier)) return <>{children}</>;
  const label = PREMIUM_PLAN.find((item) => item.feature === feature)?.label ?? "This feature";
  return (
    <section className="mx-auto my-4 w-full max-w-2xl rounded-3xl border border-[var(--bloom-rule)] bg-card p-6 text-center">
      <Sparkles className="mx-auto h-6 w-6 text-[var(--bloom-gold)]" aria-hidden="true" />
      <h2 className="mt-2 text-2xl text-foreground">Part of Premium</h2>
      <p className="mt-2 text-base text-muted-foreground">{label} is included with Premium.</p>
      <Link href="/premium" className="mt-4 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
        See what Premium includes
      </Link>
    </section>
  );
}

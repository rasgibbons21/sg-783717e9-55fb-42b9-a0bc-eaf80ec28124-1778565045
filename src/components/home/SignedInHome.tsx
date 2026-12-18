import { Sparkle } from "lucide-react";
import { AskPansyBanner, HomeBlocks } from "@/components/home/HomeBlocks";
import { DashboardSections } from "@/components/home/Dashboard";
import { JourneyHomeCardView } from "@/components/journey/JourneyHomeCard";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useJourney } from "@/lib/journey/useJourney";
import { T } from "@/i18n";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** The signed-in dashboard: greeting, Pansy, the journey, today's task, money, the 12 blocks, garden, challenge, badges, lessons, community. */
export function SignedInHome() {
  const { userId, userName } = useSubscription();
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  const { state, loaded, update } = useJourney(userId);

  return (
    <div className="mx-auto max-w-4xl space-y-7 px-4 py-6">
      <h1 className="flex items-start gap-1 text-4xl leading-tight text-foreground" suppressHydrationWarning>
        {greeting()}
        <T>{firstName ? `, ${firstName}` : ""}</T>
        <Sparkle className="mt-1 h-6 w-6 shrink-0 fill-[var(--bloom-gold)] text-[var(--bloom-gold)]" aria-hidden />
      </h1>
      <AskPansyBanner />
      <JourneyHomeCardView state={state} loaded={loaded} firstName={firstName} />
      <DashboardSections journey={state} loaded={loaded} update={update} blocks={<HomeBlocks />} />
    </div>
  );
}

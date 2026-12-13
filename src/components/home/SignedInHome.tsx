import { Sparkle } from "lucide-react";
import { AskPansyBanner, HomeBlocks } from "@/components/home/HomeBlocks";
import { JourneyHomeCard } from "@/components/journey/JourneyHomeCard";
import { useSubscription } from "@/contexts/SubscriptionContext";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function SignedInHome() {
  const { userName } = useSubscription();
  const firstName = userName?.trim().split(/\s+/)[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <h1 className="flex items-start gap-1 text-4xl leading-tight text-foreground">
        {greeting()}
        {firstName ? `, ${firstName}` : ""}
        <Sparkle className="mt-1 h-6 w-6 shrink-0 fill-[var(--bloom-gold)] text-[var(--bloom-gold)]" aria-hidden />
      </h1>
      <JourneyHomeCard />
      <AskPansyBanner />
      <HomeBlocks />
    </div>
  );
}

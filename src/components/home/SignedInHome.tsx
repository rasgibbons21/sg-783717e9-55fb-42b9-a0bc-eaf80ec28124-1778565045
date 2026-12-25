import { DashboardSections } from "@/components/home/Dashboard";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useJourney } from "@/lib/journey/useJourney";
import { T } from "@/i18n";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** The signed-in home: her money first, then the next step, then everything else. */
export function SignedInHome() {
  const { userId, userName } = useSubscription();
  const firstName = userName?.trim().split(/\s+/)[0] ?? null;
  const { state, loaded, update } = useJourney(userId);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-6 pt-5">
      <h1 className="text-2xl leading-tight text-foreground sm:text-3xl" suppressHydrationWarning>
        <T>{greeting()}</T>
        {firstName ? `, ${firstName}` : ""}
      </h1>
      <DashboardSections journey={state} loaded={loaded} update={update} firstName={firstName} />
    </div>
  );
}

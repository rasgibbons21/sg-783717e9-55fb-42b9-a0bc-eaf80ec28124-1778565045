import { useCallback, useEffect, useState } from "react";
import { practiceFetch } from "@/lib/practice/api";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { LAB_PLANS, type LabPlanId } from "./plans";

interface PlanInfo {
  plan: LabPlanId;
  checkout: "off" | "test" | "live";
}

/** The member's Lab plan and whether checkout is open. Free until the server says otherwise. */
export function useLabPlan() {
  const { userId } = useSubscription();
  const [info, setInfo] = useState<PlanInfo>({ plan: "free", checkout: "off" });
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const r = await practiceFetch<{ plan?: LabPlanId; checkout?: PlanInfo["checkout"] }>("/api/lab/plan");
    if (r.ok) {
      const plan = r.data.plan && r.data.plan in LAB_PLANS ? r.data.plan : "free";
      setInfo({ plan, checkout: r.data.checkout ?? "off" });
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, userId]);

  return { ...info, limits: LAB_PLANS[info.plan], loaded, refresh };
}

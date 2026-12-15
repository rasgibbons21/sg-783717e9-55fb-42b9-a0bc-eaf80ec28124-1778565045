// Server-only helpers for Lab plans. Uses the service role, so never import this in a page.
import { createClient } from "@supabase/supabase-js";
import { planFromRow, type LabPlanId } from "./plans";

let admin: ReturnType<typeof createClient> | null = null;

export function labAdmin() {
  if (!admin) {
    admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", process.env.SUPABASE_SERVICE_ROLE_KEY || "", {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return admin;
}

/** The member's Lab plan. Falls back to Free if the table isn't there yet or can't be read. */
export async function getLabPlan(userId: string): Promise<LabPlanId> {
  try {
    const { data, error } = await labAdmin()
      .from("lab_membership")
      .select("plan,status,current_period_end")
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) return "free";
    return planFromRow(data as { plan: string; status: string; current_period_end: string | null });
  } catch {
    return "free";
  }
}

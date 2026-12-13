import type { SupabaseClient, User } from "@supabase/supabase-js";

const PER_PAGE = 1000;
const MAX_PAGES = 100;

/** Every sign-in account, read page by page (Supabase returns only 50 per call by default). */
export async function listAllAuthUsers(admin: SupabaseClient): Promise<{ data: { users: User[] }; error: Error | null }> {
  const users: User[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: PER_PAGE });
    if (error) return { data: { users }, error };
    const batch = (data?.users ?? []) as User[];
    users.push(...batch);
    if (batch.length < PER_PAGE) break;
  }
  return { data: { users }, error: null };
}

/** The sign-in account with this email, or null. Stops reading as soon as it is found. */
export async function findAuthUserByEmail(admin: SupabaseClient, email: string): Promise<User | null> {
  const wanted = email.toLowerCase().trim();
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: PER_PAGE });
    if (error) return null;
    const batch = (data?.users ?? []) as User[];
    const hit = batch.find((u) => u.email?.toLowerCase() === wanted);
    if (hit) return hit;
    if (batch.length < PER_PAGE) return null;
  }
  return null;
}

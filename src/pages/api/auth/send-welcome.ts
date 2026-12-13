import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import { sendWelcomeEmail } from "@/lib/resend";
import { findAuthUserByEmail } from "@/lib/auth/authUsers";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const sent = new Set<string>();
const NEW_ACCOUNT_WINDOW_MS = 30 * 60 * 1000;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { email, name } = req.body ?? {};
  if (!email || typeof email !== "string") return res.status(400).json({ error: "Missing email" });

  const key = email.toLowerCase().trim();
  if (sent.has(key)) return res.status(200).json({ sent: true, cached: true });

  // Only welcome an account that signed up in the last 30 minutes, so this can't be used to email any address.
  const user = await findAuthUserByEmail(supabaseAdmin, key);
  const createdAt = user?.created_at ? new Date(user.created_at).getTime() : 0;
  if (!user || Date.now() - createdAt > NEW_ACCOUNT_WINDOW_MS) return res.status(200).json({ sent: false });

  try {
    await sendWelcomeEmail(key, typeof name === "string" ? name.slice(0, 80) : "");
    sent.add(key);
    return res.status(200).json({ sent: true });
  } catch (err) {
    console.error("Welcome email failed:", err);
    return res.status(500).json({ error: "Failed to send" });
  }
}

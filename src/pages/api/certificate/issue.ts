import { randomBytes } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import { certificateProgress, getCertificate, newCertificateNumber } from "@/lib/certificates/catalog";
import { EMPTY_JOURNEY, normalizeJourney } from "@/lib/journey/logic";

const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const JOURNEY_COLUMNS = "answers, start_stage, done_steps, skipped_stages, skipped_steps, challenges_done, invest_path, last_step";

/**
 * Issues an educational certificate of completion, once, after checking her saved records on the server.
 * A certificate already issued is returned as it is, with its original number and date.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = req.headers.authorization;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: "Unauthorized" });

  const cert = getCertificate(req.body?.course_id);
  if (!cert) return res.status(400).json({ error: "We don't recognise that certificate." });

  const { data: existing } = await supabaseAdmin
    .from("certificates_issued")
    .select("certificate_id, issued_date")
    .eq("user_id", user.id)
    .eq("course_id", cert.id)
    .order("issued_date", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (existing) return res.status(200).json({ ...existing, course_id: cert.id, existing: true });

  const [{ data: progress }, journeyRead] = await Promise.all([
    supabaseAdmin.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("completed", true),
    supabaseAdmin.from("journey_progress").select(JOURNEY_COLUMNS).eq("user_id", user.id).maybeSingle(),
  ]);
  const records = {
    lessons: (progress ?? []).map((row: { lesson_id: string }) => row.lesson_id),
    journey: journeyRead.error || !journeyRead.data ? EMPTY_JOURNEY : normalizeJourney(journeyRead.data),
  };
  if (!certificateProgress(cert, records).earned) {
    return res.status(403).json({ error: `Not earned yet. ${cert.requirement}` });
  }

  const year = new Date().getUTCFullYear();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const certificateId = newCertificateNumber(randomBytes(8), year);
    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("certificates_issued")
      .insert({ user_id: user.id, course_id: cert.id, level: "completion", certificate_id: certificateId })
      .select("certificate_id, issued_date")
      .single();
    if (!insertError && inserted) return res.status(201).json({ ...inserted, course_id: cert.id, existing: false });
    // 23505 is a clash on the unique certificate number; any other error stops here.
    if (insertError?.code !== "23505") break;
  }
  return res.status(500).json({ error: "We couldn't issue your certificate just now. Please try again." });
}

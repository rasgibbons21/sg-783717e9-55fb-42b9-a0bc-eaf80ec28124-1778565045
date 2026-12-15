import type { NextApiRequest, NextApiResponse } from "next";
import { requireLoggedInUser, sendAuthError } from "@/lib/requireProUser";
import { getLabPlan } from "@/lib/lab/membership.server";
import { checkoutMode } from "@/lib/lab/plans";

// Tells the Lab which plan the member has and whether checkout is open. Never returns keys.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method Not Allowed" });
  const mode = checkoutMode(process.env);
  const checkout = mode === "test" || mode === "live" ? mode : "off";

  const auth = await requireLoggedInUser(req);
  if (auth.error !== null) {
    if (auth.error === 401) return res.status(200).json({ plan: "free", signedIn: false, checkout });
    return sendAuthError(res, auth.error);
  }
  const plan = await getLabPlan(auth.user.id);
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ plan, signedIn: true, checkout });
}

import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";
import { requireLoggedInUser, sendAuthError } from "@/lib/requireProUser";
import { rateLimit, RATE_LIMIT_RESPONSE } from "@/lib/rateLimit";
import { rejectOversizedBody } from "@/lib/validateInput";
import { getLabPlan } from "@/lib/lab/membership.server";
import { checkoutMode, isPaidPlan, priceIdFor } from "@/lib/lab/plans";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://shebloomswealth.app";

// Starts a Stripe Checkout for a Lab plan. Runs only with a test key, or a live key after
// LAB_PAYMENTS_LIVE is set to "true". The plan is granted by the webhook, never here.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const auth = await requireLoggedInUser(req);
  if (auth.error !== null) return sendAuthError(res, auth.error);
  if (rejectOversizedBody(req, res)) return;

  const { limited } = await rateLimit(auth.user.id, "lab-checkout", 10, 3600);
  if (limited) return res.status(429).json(RATE_LIMIT_RESPONSE);

  const plan = (req.body ?? {}).plan;
  if (!isPaidPlan(plan)) return res.status(400).json({ error: "Pick a plan first." });

  const mode = checkoutMode(process.env);
  if (mode !== "test" && mode !== "live") return res.status(503).json({ error: "Plans aren't open yet." });

  const current = await getLabPlan(auth.user.id);
  if (current === "founding" || current === plan) return res.status(409).json({ error: "You already have this plan." });

  const price = priceIdFor(plan, process.env);
  if (!price) return res.status(503).json({ error: "Plans aren't open yet." });

  const stripe = new Stripe(process.env.LAB_STRIPE_SECRET_KEY || "", { apiVersion: "2025-02-24.acacia" });
  const meta = { product: "lab", labPlan: plan, userId: auth.user.id };

  try {
    const session = await stripe.checkout.sessions.create({
      mode: plan === "pro" ? "subscription" : "payment",
      line_items: [{ price, quantity: 1 }],
      client_reference_id: auth.user.id,
      customer_email: auth.user.email || undefined,
      metadata: meta,
      ...(plan === "pro" ? { subscription_data: { metadata: meta } } : { payment_intent_data: { metadata: meta } }),
      success_url: `${SITE}/lab/plans?checkout=success`,
      cancel_url: `${SITE}/lab/plans?checkout=cancelled`,
    });
    if (!session.url) return res.status(502).json({ error: "Checkout couldn't start. Please try again." });
    return res.status(200).json({ url: session.url, mode });
  } catch (error: unknown) {
    console.error("Lab checkout error:", error);
    return res.status(500).json({ error: "Checkout couldn't start. Please try again in a moment." });
  }
}

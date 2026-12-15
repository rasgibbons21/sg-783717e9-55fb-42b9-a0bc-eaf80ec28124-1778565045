import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";
import { labAdmin } from "@/lib/lab/membership.server";
import { checkoutMode, isPaidPlan } from "@/lib/lab/plans";

// Grants and updates Lab plans from Stripe events. Every event is signature-checked.
export const config = { api: { bodyParser: false } };

async function rawBody(req: NextApiRequest) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks);
}

function periodEnd(sub: Stripe.Subscription): string {
  return new Date(sub.current_period_end * 1000).toISOString();
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const secret = process.env.LAB_STRIPE_WEBHOOK_SECRET;
  const mode = checkoutMode(process.env);
  if (!secret || (mode !== "test" && mode !== "live")) return res.status(503).json({ error: "Not configured" });

  const sig = req.headers["stripe-signature"];
  if (typeof sig !== "string") return res.status(400).json({ error: "Missing signature" });

  const stripe = new Stripe(process.env.LAB_STRIPE_SECRET_KEY || "", { apiVersion: "2025-02-24.acacia" });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await rawBody(req), sig, secret);
  } catch {
    return res.status(400).json({ error: "Bad signature" });
  }

  // A live event is only honoured once live payments have been switched on.
  if (event.livemode && mode !== "live") return res.status(200).json({ ignored: "livemode" });

  const db = labAdmin();
  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      const plan = s.metadata?.labPlan;
      const userId = s.client_reference_id || s.metadata?.userId;
      if (s.metadata?.product !== "lab" || !isPaidPlan(plan) || !userId) return res.status(200).json({ ignored: true });
      if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") return res.status(200).json({ ignored: "unpaid" });

      let end: string | null = null;
      let subId: string | null = null;
      if (plan === "pro" && typeof s.subscription === "string") {
        const sub = await stripe.subscriptions.retrieve(s.subscription);
        end = periodEnd(sub);
        subId = sub.id;
      }
      const { error } = await db.from("lab_membership").upsert({
        user_id: userId,
        plan,
        status: "active",
        stripe_customer_id: typeof s.customer === "string" ? s.customer : null,
        stripe_subscription_id: subId,
        stripe_session_id: s.id,
        current_period_end: end,
        livemode: event.livemode,
        updated_at: new Date().toISOString(),
      } as never);
      if (error) throw error;
    } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      if (sub.metadata?.product !== "lab") return res.status(200).json({ ignored: true });
      const active = event.type === "customer.subscription.updated" && (sub.status === "active" || sub.status === "trialing");
      // Never downgrade a founding member because of an old Pro subscription.
      const { error } = await db
        .from("lab_membership")
        .update({ status: active ? "active" : sub.status === "active" ? "canceled" : sub.status, current_period_end: periodEnd(sub), updated_at: new Date().toISOString() } as never)
        .eq("stripe_subscription_id", sub.id)
        .eq("plan", "pro");
      if (error) throw error;
    }
    return res.status(200).json({ received: true });
  } catch (error: unknown) {
    console.error("Lab webhook error:", error);
    return res.status(500).json({ error: "Webhook handling failed" });
  }
}

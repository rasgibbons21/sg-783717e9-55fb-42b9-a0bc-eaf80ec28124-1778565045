import { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { requireLoggedInUser, sendAuthError } from '@/lib/requireProUser';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-02-24.acacia',
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await requireLoggedInUser(req);
  if (auth.error) return sendAuthError(res, auth.error);
  const userId = auth.user.id;
  const email = auth.user.email;

  try {
    const { priceId, tier } = req.body ?? {};

    // Only prices listed in STRIPE_ALLOWED_PRICE_IDS (comma-separated) can be bought here.
    const allowed = (process.env.STRIPE_ALLOWED_PRICE_IDS || '').split(',').map((p) => p.trim()).filter(Boolean);
    if (!priceId || !allowed.includes(priceId)) {
      return res.status(400).json({ error: 'This plan is not available' });
    }

    const resolvedTier = tier === "pro" ? "pro" : "desk";

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      subscription_data: {
        metadata: {
          tier: resolvedTier,
        },
      },
      success_url: `${req.headers.origin}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin}/subscription`,
      customer_email: email || undefined,
      client_reference_id: userId || undefined,
      metadata: {
        userId: userId || '',
        tier: resolvedTier,
      },
    });

    res.status(200).json({ url: session.url });
  } catch (error: unknown) {
    console.error('Stripe session creation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ error: errorMessage });
  }
}

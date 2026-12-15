-- Bloom Product Lab paid plans. Additive only: creates a new table, changes nothing else.
-- Members can read their own row. Only the server (service role, via the Stripe webhook) writes it.
CREATE TABLE IF NOT EXISTS public.lab_membership (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('pro', 'founding')),
  status TEXT NOT NULL DEFAULT 'active',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  stripe_session_id TEXT,
  current_period_end TIMESTAMPTZ,
  livemode BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lab_membership_subscription_idx ON public.lab_membership (stripe_subscription_id);

ALTER TABLE public.lab_membership ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lab_membership' AND policyname = 'lab_membership_read_own') THEN
    CREATE POLICY lab_membership_read_own ON public.lab_membership
      FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;

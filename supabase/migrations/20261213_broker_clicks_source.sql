-- Additive: creates the broker click log if this database never got it, and adds the page column if it did.
CREATE TABLE IF NOT EXISTS public.broker_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  broker_name TEXT NOT NULL,
  is_affiliate BOOLEAN DEFAULT false,
  source_page TEXT,
  clicked_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.broker_clicks ADD COLUMN IF NOT EXISTS source_page TEXT;
ALTER TABLE public.broker_clicks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "broker_clicks_insert" ON public.broker_clicks;
CREATE POLICY "broker_clicks_insert" ON public.broker_clicks FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE INDEX IF NOT EXISTS broker_clicks_clicked_at_idx ON public.broker_clicks (clicked_at);

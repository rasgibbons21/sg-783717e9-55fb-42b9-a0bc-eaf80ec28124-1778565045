-- Pansy's live web scans in the Bloom Product Lab. Additive only: two new tables, nothing else changes.
-- Only the server (service role) reads or writes them, so RLS is on with no policies.

-- Saved scans: a repeat scan of the same topic within a few days comes from here and costs nothing.
CREATE TABLE IF NOT EXISTS public.lab_scan_cache (
  key TEXT PRIMARY KEY,
  result JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row per scan that reached the web, for the daily caps and the cost record.
CREATE TABLE IF NOT EXISTS public.lab_scans (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cache_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'running',
  searches INT NOT NULL DEFAULT 0,
  input_tokens INT NOT NULL DEFAULT 0,
  output_tokens INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lab_scans_user_day_idx ON public.lab_scans (user_id, created_at);
CREATE INDEX IF NOT EXISTS lab_scans_day_idx ON public.lab_scans (created_at);

ALTER TABLE public.lab_scan_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_scans ENABLE ROW LEVEL SECURITY;

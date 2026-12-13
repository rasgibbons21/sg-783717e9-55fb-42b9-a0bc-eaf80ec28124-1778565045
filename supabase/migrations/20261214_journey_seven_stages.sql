-- Seven-stage journey (platform upgrade, phase one). Safe to run whether or not 20261213_journey_progress.sql ran.
-- Additive only: creates the table if missing, adds three columns, and widens the allowed starting stages.
-- No rows are changed or deleted. Rollback: supabase/rollback/20261214_journey_seven_stages_rollback.sql

CREATE TABLE IF NOT EXISTS public.journey_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  start_stage TEXT,
  done_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  skipped_stages JSONB NOT NULL DEFAULT '[]'::jsonb,
  challenges_done JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.journey_progress ADD COLUMN IF NOT EXISTS skipped_steps JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.journey_progress ADD COLUMN IF NOT EXISTS invest_path TEXT;
ALTER TABLE public.journey_progress ADD COLUMN IF NOT EXISTS last_step TEXT;

-- Old stage names stay allowed so existing rows remain valid; the app maps them to the new stages when it reads them.
ALTER TABLE public.journey_progress DROP CONSTRAINT IF EXISTS journey_progress_start_stage_check;
ALTER TABLE public.journey_progress ADD CONSTRAINT journey_progress_start_stage_check CHECK (
  start_stage IS NULL OR start_stage IN ('seed','roots','safety','debt','income','invest','bloom','know','grow')
);
ALTER TABLE public.journey_progress DROP CONSTRAINT IF EXISTS journey_progress_invest_path_check;
ALTER TABLE public.journey_progress ADD CONSTRAINT journey_progress_invest_path_check CHECK (
  invest_path IS NULL OR invest_path IN ('investing','trading')
);

ALTER TABLE public.journey_progress ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'journey_progress' AND policyname = 'journey_progress_own') THEN
    CREATE POLICY journey_progress_own ON public.journey_progress
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Journey with Pansy: one row of progress per member. Additive only: creates a new table, changes nothing else.
CREATE TABLE IF NOT EXISTS public.journey_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  start_stage TEXT CHECK (start_stage IS NULL OR start_stage IN ('know','safety','debt','grow')),
  done_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  skipped_stages JSONB NOT NULL DEFAULT '[]'::jsonb,
  challenges_done JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.journey_progress ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'journey_progress' AND policyname = 'journey_progress_own') THEN
    CREATE POLICY journey_progress_own ON public.journey_progress
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

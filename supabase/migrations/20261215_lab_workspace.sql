-- Bloom Product Lab: one row of saved projects per member. Additive only: creates a new table, changes nothing else.
CREATE TABLE IF NOT EXISTS public.lab_workspace (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{"projects":[]}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lab_workspace ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lab_workspace' AND policyname = 'lab_workspace_own') THEN
    CREATE POLICY lab_workspace_own ON public.lab_workspace
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

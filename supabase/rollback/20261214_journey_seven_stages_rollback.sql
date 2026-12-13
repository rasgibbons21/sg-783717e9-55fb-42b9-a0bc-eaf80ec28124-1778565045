-- Rollback for 20261214_journey_seven_stages.sql. Only needed if the app is rolled back to the four-stage journey.
-- It keeps every row and every ticked task. The three new columns are left in place (the old app ignores them),
-- so nothing is lost if the upgrade is put back later.
-- Rows saved with a new stage name are moved to the nearest old one so the old check can be restored.
UPDATE public.journey_progress SET start_stage = CASE start_stage
  WHEN 'seed' THEN 'know' WHEN 'roots' THEN 'know' WHEN 'income' THEN 'grow' WHEN 'invest' THEN 'grow' WHEN 'bloom' THEN 'grow'
  ELSE start_stage END
WHERE start_stage IN ('seed','roots','income','invest','bloom');

ALTER TABLE public.journey_progress DROP CONSTRAINT IF EXISTS journey_progress_start_stage_check;
ALTER TABLE public.journey_progress ADD CONSTRAINT journey_progress_start_stage_check CHECK (
  start_stage IS NULL OR start_stage IN ('know','safety','debt','grow')
);

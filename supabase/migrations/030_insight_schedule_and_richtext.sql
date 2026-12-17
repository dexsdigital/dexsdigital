-- 030_insight_schedule_and_richtext.sql
-- 1. Support 'scheduled' publish status and scheduled_at timestamp on public.insights.
-- 2. Add content_html column for WordPress-Classic-style unified rich text articles.
-- 3. Update public RLS read policy so future 'scheduled' insights stay hidden until scheduled_at <= now().

DO $$
DECLARE
  v_conname text;
BEGIN
  SELECT c.conname
  INTO v_conname
  FROM pg_constraint c
  WHERE c.conrelid = 'public.insights'::regclass
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%status%';

  IF v_conname IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.insights DROP CONSTRAINT %I', v_conname);
  END IF;
END $$;

ALTER TABLE public.insights
  ADD CONSTRAINT insights_status_check
  CHECK (status IN ('draft', 'published', 'scheduled', 'archived'));

ALTER TABLE public.insights
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS content_html text NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_insights_status_scheduled
  ON public.insights (status, scheduled_at, sort_order);

DROP POLICY IF EXISTS insights_public_read_published ON public.insights;
CREATE POLICY insights_public_read_published ON public.insights
  FOR SELECT
  USING (
    status = 'published'
    OR (status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= now())
    OR public.has_admin_permission('insights')
  );

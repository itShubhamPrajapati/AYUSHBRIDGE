-- ==============================================================================
-- AYUSH SkillBridge - Phase M: Industry Recruitment & Status Audit Schema
-- Migration: 20260830000021_industry_recruitment_audit.sql
-- ==============================================================================

-- 1. Add recruitment fields to student_applications if not existing
ALTER TABLE public.student_applications
  ADD COLUMN IF NOT EXISTS recruiter_notes TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS selected_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS placement_outcome TEXT;

-- 2. Create application_status_history audit table
CREATE TABLE IF NOT EXISTS public.application_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.student_applications(id) ON DELETE CASCADE,
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  changed_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Create indexes
CREATE INDEX IF NOT EXISTS idx_app_status_history_app_id ON public.application_status_history(application_id);
CREATE INDEX IF NOT EXISTS idx_app_status_history_created_at ON public.application_status_history(created_at);

-- 4. Enable RLS on application_status_history
ALTER TABLE public.application_status_history ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for student_applications (Enable Industry Recruiter Read & Update)
DROP POLICY IF EXISTS "student_applications_select_industry" ON public.student_applications;
CREATE POLICY "student_applications_select_industry"
  ON public.student_applications
  FOR SELECT
  USING (
    opportunity_id IN (
      SELECT id FROM public.opportunities WHERE industry_profile_id IN (
        SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "student_applications_update_industry" ON public.student_applications;
CREATE POLICY "student_applications_update_industry"
  ON public.student_applications
  FOR UPDATE
  USING (
    opportunity_id IN (
      SELECT id FROM public.opportunities WHERE industry_profile_id IN (
        SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    opportunity_id IN (
      SELECT id FROM public.opportunities WHERE industry_profile_id IN (
        SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
      )
    )
  );

-- 6. RLS Policies for application_status_history
DROP POLICY IF EXISTS "status_history_select_student" ON public.application_status_history;
CREATE POLICY "status_history_select_student"
  ON public.application_status_history
  FOR SELECT
  USING (
    application_id IN (
      SELECT id FROM public.student_applications WHERE student_id IN (
        SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "status_history_select_industry" ON public.application_status_history;
CREATE POLICY "status_history_select_industry"
  ON public.application_status_history
  FOR SELECT
  USING (
    application_id IN (
      SELECT id FROM public.student_applications WHERE opportunity_id IN (
        SELECT id FROM public.opportunities WHERE industry_profile_id IN (
          SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
        )
      )
    )
  );

DROP POLICY IF EXISTS "status_history_insert_authenticated" ON public.application_status_history;
CREATE POLICY "status_history_insert_authenticated"
  ON public.application_status_history
  FOR INSERT
  WITH CHECK (
    changed_by IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
  );

-- 7. Grant Permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.application_status_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.application_status_history TO service_role;
GRANT SELECT ON public.application_status_history TO anon;

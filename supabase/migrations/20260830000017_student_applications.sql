-- ==============================================================================
-- AYUSH SkillBridge - Phase H: Student Application Tracking Schema
-- Migration: 20260830000017_student_applications.sql
-- ==============================================================================

-- 1. Create student_applications table
CREATE TABLE IF NOT EXISTS public.student_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (
    status IN (
      'saved',
      'initiated',
      'applied',
      'screening',
      'shortlisted',
      'interview',
      'selected',
      'rejected',
      'withdrawn',
      'completed'
    )
  ) DEFAULT 'saved',
  source_route TEXT CHECK (source_route IN ('email', 'url', 'direct', 'manual')),
  application_url_snapshot TEXT,
  application_email_snapshot TEXT,
  student_notes TEXT,
  applied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(student_id, opportunity_id)
);

-- 2. Create Indexes for fast lookup & filtering
CREATE INDEX IF NOT EXISTS idx_student_applications_student_id ON public.student_applications(student_id);
CREATE INDEX IF NOT EXISTS idx_student_applications_opportunity_id ON public.student_applications(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_student_applications_status ON public.student_applications(status);
CREATE INDEX IF NOT EXISTS idx_student_applications_applied_at ON public.student_applications(applied_at);

-- 3. Enable Row-Level Security (RLS)
ALTER TABLE public.student_applications ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies: Students can only read and manage their own applications
DROP POLICY IF EXISTS "student_applications_select_own" ON public.student_applications;
CREATE POLICY "student_applications_select_own"
  ON public.student_applications
  FOR SELECT
  USING (
    student_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "student_applications_insert_own" ON public.student_applications;
CREATE POLICY "student_applications_insert_own"
  ON public.student_applications
  FOR INSERT
  WITH CHECK (
    student_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'student'
    )
  );

DROP POLICY IF EXISTS "student_applications_update_own" ON public.student_applications;
CREATE POLICY "student_applications_update_own"
  ON public.student_applications
  FOR UPDATE
  USING (
    student_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    student_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "student_applications_delete_own" ON public.student_applications;
CREATE POLICY "student_applications_delete_own"
  ON public.student_applications
  FOR DELETE
  USING (
    student_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
  );

-- 5. Grant Permissions to roles
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_applications TO service_role;
GRANT SELECT ON public.student_applications TO anon;

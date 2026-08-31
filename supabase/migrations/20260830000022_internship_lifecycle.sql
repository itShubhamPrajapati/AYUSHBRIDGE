-- ==============================================================================
-- AYUSH SkillBridge - Phase O: Internship Lifecycle, Mentor Feedback & Completion
-- Migration: 20260830000022_internship_lifecycle.sql
-- ==============================================================================

-- 1. Create internship_participations table
CREATE TABLE IF NOT EXISTS public.internship_participations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.student_applications(id) ON DELETE CASCADE UNIQUE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  industry_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
  mentor_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  start_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  expected_end_date TIMESTAMPTZ,
  actual_end_date TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (
    status IN ('selected', 'active', 'paused', 'completed', 'withdrawn', 'terminated')
  ) DEFAULT 'selected',
  overall_progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (
    overall_progress_percent >= 0 AND overall_progress_percent <= 100
  ),
  final_score NUMERIC(5,2) CHECK (final_score >= 0 AND final_score <= 100),
  completion_reference TEXT,
  completion_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create internship_milestones table
CREATE TABLE IF NOT EXISTS public.internship_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participation_id UUID NOT NULL REFERENCES public.internship_participations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sequence INTEGER NOT NULL DEFAULT 1,
  weight INTEGER NOT NULL DEFAULT 1 CHECK (weight >= 1),
  target_date TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (
    status IN ('pending', 'in_progress', 'completed', 'blocked')
  ) DEFAULT 'pending',
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (
    progress_percent >= 0 AND progress_percent <= 100
  ),
  student_notes TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Create internship_mentor_feedback table
CREATE TABLE IF NOT EXISTS public.internship_mentor_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participation_id UUID NOT NULL REFERENCES public.internship_participations(id) ON DELETE CASCADE,
  mentor_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES public.internship_milestones(id) ON DELETE SET NULL,
  review_period TEXT NOT NULL,
  technical_score INTEGER NOT NULL CHECK (technical_score BETWEEN 0 AND 100),
  professionalism_score INTEGER NOT NULL CHECK (professionalism_score BETWEEN 0 AND 100),
  communication_score INTEGER NOT NULL CHECK (communication_score BETWEEN 0 AND 100),
  discipline_score INTEGER NOT NULL CHECK (discipline_score BETWEEN 0 AND 100),
  problem_solving_score INTEGER NOT NULL CHECK (problem_solving_score BETWEEN 0 AND 100),
  overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  feedback TEXT NOT NULL,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  improvement_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create internship_completion_records table
CREATE TABLE IF NOT EXISTS public.internship_completion_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participation_id UUID NOT NULL REFERENCES public.internship_participations(id) ON DELETE CASCADE UNIQUE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  verified_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  completion_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  completion_reference TEXT NOT NULL UNIQUE,
  final_score NUMERIC(5,2) NOT NULL CHECK (final_score >= 0 AND final_score <= 100),
  outcome TEXT NOT NULL CHECK (outcome IN ('passed', 'distinction', 'incomplete')),
  final_feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Indexes for fast performance
CREATE INDEX IF NOT EXISTS idx_internship_part_student ON public.internship_participations(student_id);
CREATE INDEX IF NOT EXISTS idx_internship_part_industry ON public.internship_participations(industry_profile_id);
CREATE INDEX IF NOT EXISTS idx_internship_part_mentor ON public.internship_participations(mentor_profile_id);
CREATE INDEX IF NOT EXISTS idx_internship_part_status ON public.internship_participations(status);
CREATE INDEX IF NOT EXISTS idx_internship_milestones_part ON public.internship_milestones(participation_id);
CREATE INDEX IF NOT EXISTS idx_internship_feedback_part ON public.internship_mentor_feedback(participation_id);
CREATE INDEX IF NOT EXISTS idx_internship_comp_student ON public.internship_completion_records(student_id);

-- 6. Enable Row Level Security
ALTER TABLE public.internship_participations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_mentor_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_completion_records ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies: internship_participations
DROP POLICY IF EXISTS "internship_part_select_own" ON public.internship_participations;
CREATE POLICY "internship_part_select_own" ON public.internship_participations
  FOR SELECT
  USING (
    student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    mentor_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role IN ('admin', 'institution', 'faculty'))
  );

DROP POLICY IF EXISTS "internship_part_modify_organizer" ON public.internship_participations;
CREATE POLICY "internship_part_modify_organizer" ON public.internship_participations
  FOR ALL
  USING (
    industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );

-- 8. RLS Policies: internship_milestones
DROP POLICY IF EXISTS "internship_milestones_select" ON public.internship_milestones;
CREATE POLICY "internship_milestones_select" ON public.internship_milestones
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.internship_participations p
      WHERE p.id = participation_id AND (
        p.student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        p.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        p.mentor_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role IN ('admin', 'institution', 'faculty'))
      )
    )
  );

DROP POLICY IF EXISTS "internship_milestones_update_parties" ON public.internship_milestones;
CREATE POLICY "internship_milestones_update_parties" ON public.internship_milestones
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.internship_participations p
      WHERE p.id = participation_id AND (
        p.student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        p.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        p.mentor_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
      )
    )
  );

-- 9. RLS Policies: internship_mentor_feedback
DROP POLICY IF EXISTS "internship_feedback_select" ON public.internship_mentor_feedback;
CREATE POLICY "internship_feedback_select" ON public.internship_mentor_feedback
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.internship_participations p
      WHERE p.id = participation_id AND (
        p.student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        p.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        p.mentor_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role IN ('admin', 'institution'))
      )
    )
  );

DROP POLICY IF EXISTS "internship_feedback_insert_mentor" ON public.internship_mentor_feedback;
CREATE POLICY "internship_feedback_insert_mentor" ON public.internship_mentor_feedback
  FOR INSERT
  WITH CHECK (
    mentor_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );

-- 10. RLS Policies: internship_completion_records
DROP POLICY IF EXISTS "internship_comp_select" ON public.internship_completion_records;
CREATE POLICY "internship_comp_select" ON public.internship_completion_records
  FOR SELECT
  USING (
    student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    verified_by IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role IN ('admin', 'industry', 'institution'))
  );

-- 11. Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_participations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_milestones TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_mentor_feedback TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_completion_records TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_participations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_milestones TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_mentor_feedback TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_completion_records TO service_role;

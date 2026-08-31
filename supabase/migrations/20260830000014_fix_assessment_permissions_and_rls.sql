-- ==============================================================================
-- AYUSH SkillBridge - Migration 014: Fix Permissions, RLS Policies & Security Definers
-- SIH26044: Ensure authenticated & anon access permissions for assessment evaluation
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SECURITY DEFINER HELPER FUNCTIONS
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_user_profile_id()
RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  SELECT id INTO v_id
  FROM public.profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.get_user_profile_id() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_auth_role() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_user_institution_id() TO authenticated, anon;

-- ------------------------------------------------------------------------------
-- 2. TABLE-LEVEL PERMISSIONS (GRANTS)
-- ------------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO authenticated, anon;

-- Public/Reference tables: Selectable by authenticated and anon
GRANT SELECT ON public.institutions TO authenticated, anon;
GRANT SELECT ON public.departments TO authenticated, anon;
GRANT SELECT ON public.skill_categories TO authenticated, anon;
GRANT SELECT ON public.skills TO authenticated, anon;
GRANT SELECT ON public.career_roles TO authenticated, anon;
GRANT SELECT ON public.role_skills TO authenticated, anon;
GRANT SELECT ON public.assessments TO authenticated, anon;
GRANT SELECT ON public.student_assessment_questions TO authenticated, anon;
GRANT SELECT ON public.opportunities TO authenticated, anon;
GRANT SELECT ON public.opportunity_skills TO authenticated, anon;
GRANT SELECT ON public.opportunity_eligibility_rules TO authenticated, anon;

-- Protected tables: Authenticated role has full CRUD governed by RLS
GRANT ALL ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO anon;

GRANT ALL ON public.student_skills TO authenticated;
GRANT ALL ON public.skill_evidence TO authenticated;
GRANT ALL ON public.skill_snapshots TO authenticated;
GRANT ALL ON public.assessment_attempts TO authenticated;
GRANT ALL ON public.assessment_answers TO authenticated;
GRANT ALL ON public.student_academic_profiles TO authenticated;

-- Admin-only raw question bank
GRANT SELECT ON public.assessment_questions TO authenticated;

-- ------------------------------------------------------------------------------
-- 3. RLS ENABLEMENT
-- ------------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_skills ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 4. CANONICAL RLS POLICIES FOR ASSESSMENTS & ATTEMPTS
-- ------------------------------------------------------------------------------

-- Assessments: Authenticated and Anon can view active assessments
DROP POLICY IF EXISTS "assessments_read_active" ON public.assessments;
DROP POLICY IF EXISTS "Students can view active assessments" ON public.assessments;
DROP POLICY IF EXISTS "Anon can view active assessments catalog" ON public.assessments;

CREATE POLICY "Students can view active assessments"
  ON public.assessments FOR SELECT
  TO authenticated
  USING (is_active = TRUE);

CREATE POLICY "Anon can view active assessments catalog"
  ON public.assessments FOR SELECT
  TO anon
  USING (is_active = TRUE);

-- Assessment Attempts: Students can view and insert own attempts
DROP POLICY IF EXISTS "assessment_attempts_select_own" ON public.assessment_attempts;
CREATE POLICY "assessment_attempts_select_own"
  ON public.assessment_attempts FOR SELECT
  TO authenticated
  USING (student_id = public.get_user_profile_id() OR public.is_admin());

DROP POLICY IF EXISTS "assessment_attempts_insert_own" ON public.assessment_attempts;
CREATE POLICY "assessment_attempts_insert_own"
  ON public.assessment_attempts FOR INSERT
  TO authenticated
  WITH CHECK (student_id = public.get_user_profile_id() OR public.is_admin());

DROP POLICY IF EXISTS "assessment_attempts_update_own_in_progress" ON public.assessment_attempts;
CREATE POLICY "assessment_attempts_update_own_in_progress"
  ON public.assessment_attempts FOR UPDATE
  TO authenticated
  USING ((student_id = public.get_user_profile_id() AND status = 'in_progress') OR public.is_admin())
  WITH CHECK (student_id = public.get_user_profile_id() OR public.is_admin());

-- Assessment Answers: Students can read and insert answers for own attempts
DROP POLICY IF EXISTS "assessment_answers_select_own" ON public.assessment_answers;
CREATE POLICY "assessment_answers_select_own"
  ON public.assessment_answers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.assessment_attempts a
      WHERE a.id = assessment_answers.attempt_id
        AND (a.student_id = public.get_user_profile_id() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "assessment_answers_insert_own" ON public.assessment_answers;
CREATE POLICY "assessment_answers_insert_own"
  ON public.assessment_answers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.assessment_attempts a
      WHERE a.id = assessment_answers.attempt_id
        AND a.status = 'in_progress'
        AND (a.student_id = public.get_user_profile_id() OR public.is_admin())
    )
  );

-- Student Skills & Skill Evidence Policies
DROP POLICY IF EXISTS "student_skills_select" ON public.student_skills;
CREATE POLICY "student_skills_select"
  ON public.student_skills FOR SELECT
  TO authenticated
  USING (student_id = public.get_user_profile_id() OR public.get_auth_role() IN ('industry', 'faculty', 'institution', 'admin'));

DROP POLICY IF EXISTS "skill_evidence_select" ON public.skill_evidence;
CREATE POLICY "skill_evidence_select"
  ON public.skill_evidence FOR SELECT
  TO authenticated
  USING (student_id = public.get_user_profile_id() OR public.get_auth_role() IN ('faculty', 'industry', 'institution', 'admin'));

DROP POLICY IF EXISTS "skill_snapshots_select" ON public.skill_snapshots;
CREATE POLICY "skill_snapshots_select"
  ON public.skill_snapshots FOR SELECT
  TO authenticated
  USING (student_id = public.get_user_profile_id() OR public.is_admin());

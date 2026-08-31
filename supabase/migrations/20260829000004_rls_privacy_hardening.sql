-- ==============================================================================
-- AYUSH SkillBridge - Phase 2.1 Migration 004: RLS & Privacy Hardening
-- SIH26044: Real Database RLS Verification & Student Data Privacy Protection
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. HARDEN SECURITY DEFINER HELPER FUNCTIONS
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS public.app_role AS $$
DECLARE
  user_role public.app_role;
BEGIN
  SELECT role INTO user_role
  FROM public.profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;

  RETURN user_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.get_auth_role() = 'admin'::public.app_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE OR REPLACE FUNCTION public.get_user_institution_id()
RETURNS UUID AS $$
DECLARE
  inst_id UUID;
BEGIN
  SELECT institution_id INTO inst_id
  FROM public.profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;

  RETURN inst_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- ------------------------------------------------------------------------------
-- 2. HARDEN PROFILES SELECT POLICY (ELIMINATE BROAD 'is_active = true' ACCESS)
-- ------------------------------------------------------------------------------

DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;

CREATE POLICY "profiles_select_hardened"
  ON public.profiles FOR SELECT
  USING (
    -- 1. User can read their own profile
    auth_user_id = auth.uid()
    -- 2. Platform Admin can read all profiles
    OR public.is_admin()
    -- 3. Authorized Institution Staff can read profiles within their own institution
    OR (
      institution_id IS NOT NULL 
      AND institution_id = public.get_user_institution_id() 
      AND public.get_auth_role() = 'institution'::public.app_role
    )
    -- 4. Authorized Faculty can read student profiles within their own institution
    OR (
      institution_id IS NOT NULL 
      AND institution_id = public.get_user_institution_id() 
      AND public.get_auth_role() = 'faculty'::public.app_role 
      AND role = 'student'::public.app_role
    )
  );

-- ------------------------------------------------------------------------------
-- 3. HARDEN STUDENT SKILLS SELECT & MUTATION PROTECTION
-- ------------------------------------------------------------------------------

DROP POLICY IF EXISTS "student_skills_select" ON public.student_skills;

CREATE POLICY "student_skills_select_hardened"
  ON public.student_skills FOR SELECT
  USING (
    -- 1. Student reads own skills
    student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    -- 2. Platform Admin reads all
    OR public.is_admin()
    -- 3. Institution Staff reads skills of students in their institution
    OR (
      public.get_auth_role() = 'institution'::public.app_role
      AND student_id IN (
        SELECT id FROM public.profiles 
        WHERE institution_id = public.get_user_institution_id() AND institution_id IS NOT NULL
      )
    )
    -- 4. Faculty reads skills of students in their institution
    OR (
      public.get_auth_role() = 'faculty'::public.app_role
      AND student_id IN (
        SELECT id FROM public.profiles 
        WHERE institution_id = public.get_user_institution_id() AND institution_id IS NOT NULL
      )
    )
  );

-- Trigger to prevent students from manually forging authoritative scores
CREATE OR REPLACE FUNCTION public.prevent_student_score_tampering()
RETURNS TRIGGER AS $$
BEGIN
  -- If caller is not admin, prevent setting or mutating computed scores arbitrarily
  IF NOT public.is_admin() THEN
    IF (NEW.confidence_score <> OLD.confidence_score) OR 
       (NEW.freshness_score <> OLD.freshness_score) OR 
       (NEW.industry_relevance_score <> OLD.industry_relevance_score) THEN
      RAISE EXCEPTION '[Security Violation]: Authoritative capability scores cannot be manually edited by users.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_prevent_student_score_tampering ON public.student_skills;
CREATE TRIGGER trg_prevent_student_score_tampering
  BEFORE UPDATE ON public.student_skills
  FOR EACH ROW EXECUTE FUNCTION public.prevent_student_score_tampering();

-- ------------------------------------------------------------------------------
-- 4. HARDEN SKILL EVIDENCE SELECT & VERIFICATION PROTECTION
-- ------------------------------------------------------------------------------

DROP POLICY IF EXISTS "skill_evidence_select" ON public.skill_evidence;

CREATE POLICY "skill_evidence_select_hardened"
  ON public.skill_evidence FOR SELECT
  USING (
    -- 1. Student reads own evidence
    student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    -- 2. Platform Admin reads all
    OR public.is_admin()
    -- 3. Faculty reads evidence of students in their institution for verification
    OR (
      public.get_auth_role() = 'faculty'::public.app_role
      AND student_id IN (
        SELECT id FROM public.profiles 
        WHERE institution_id = public.get_user_institution_id() AND institution_id IS NOT NULL
      )
    )
    -- 4. Institution staff reads evidence of students in their institution
    OR (
      public.get_auth_role() = 'institution'::public.app_role
      AND student_id IN (
        SELECT id FROM public.profiles 
        WHERE institution_id = public.get_user_institution_id() AND institution_id IS NOT NULL
      )
    )
  );

-- Trigger to enforce verified/rejected evidence immutability and prevent self-verification
CREATE OR REPLACE FUNCTION public.prevent_verified_evidence_tampering()
RETURNS TRIGGER AS $$
BEGIN
  -- Prevent non-privileged users from inserting evidence directly as verified
  IF TG_OP = 'INSERT' THEN
    IF NEW.verification_status <> 'pending'::public.verification_status AND NOT (public.is_admin() OR public.get_auth_role() = 'faculty'::public.app_role) THEN
      NEW.verification_status = 'pending'::public.verification_status;
    END IF;
  END IF;

  -- Prevent modifying evidence that has already been verified or rejected
  IF TG_OP = 'UPDATE' THEN
    IF OLD.verification_status IN ('verified'::public.verification_status, 'rejected'::public.verification_status) AND NOT (public.is_admin() OR public.get_auth_role() = 'faculty'::public.app_role) THEN
      RAISE EXCEPTION '[Security Violation]: Cannot modify evidence records that have already been verified or rejected.';
    END IF;

    -- Only faculty or admin can change verification status
    IF (NEW.verification_status <> OLD.verification_status) AND NOT (public.is_admin() OR public.get_auth_role() = 'faculty'::public.app_role) THEN
      RAISE EXCEPTION '[Security Violation]: Only authorized faculty evaluators or administrators can alter evidence verification status.';
    END IF;
  END IF;

  -- Prevent deleting verified or rejected evidence
  IF TG_OP = 'DELETE' THEN
    IF OLD.verification_status IN ('verified'::public.verification_status, 'rejected'::public.verification_status) AND NOT public.is_admin() THEN
      RAISE EXCEPTION '[Security Violation]: Verified or rejected evidence records cannot be deleted.';
    END IF;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_prevent_verified_evidence_tampering ON public.skill_evidence;
CREATE TRIGGER trg_prevent_verified_evidence_tampering
  BEFORE INSERT OR UPDATE OR DELETE ON public.skill_evidence
  FOR EACH ROW EXECUTE FUNCTION public.prevent_verified_evidence_tampering();

-- ------------------------------------------------------------------------------
-- 5. GRANTS & REVOCATIONS REVIEW
-- ------------------------------------------------------------------------------

-- Revoke all table access from anonymous users
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;

-- Grant selective read-only access to public taxonomy and directory to anon
GRANT SELECT ON public.institutions, public.departments, public.skill_categories, public.skills, public.career_roles, public.role_skills TO anon;

-- Grant authenticated users access to application tables, strictly governed by RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- Service role retains full administrative access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

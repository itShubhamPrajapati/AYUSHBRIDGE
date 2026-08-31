-- ==============================================================================
-- AYUSH SkillBridge - Phase 2 Migration 002: Row Level Security & RBAC Policies
-- SIH26044: Academia-Industry Collaboration for Skill Mapping & Placements
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SECURITY DEFINER HELPER FUNCTIONS
-- ------------------------------------------------------------------------------

-- Get role of the currently authenticated Supabase user
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS app_role AS $$
DECLARE
  user_role app_role;
BEGIN
  SELECT role INTO user_role
  FROM public.profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;

  RETURN user_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Check if currently authenticated user is an administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.get_auth_role() = 'admin'::app_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Get institution_id of currently authenticated user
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ------------------------------------------------------------------------------
-- 2. AUTOMATIC PROFILE CREATION & ROLE ESCALATION GUARDS
-- ------------------------------------------------------------------------------

-- Trigger on auth.users insert to automatically provision public profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    auth_user_id,
    full_name,
    role,
    avatar_url,
    is_active
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New Member'),
    COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'student'::app_role),
    NEW.raw_user_meta_data->>'avatar_url',
    TRUE
  )
  ON CONFLICT (auth_user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Prevent non-admin users from mutating their own role or verification states
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS TRIGGER AS $$
BEGIN
  -- If role is being modified and caller is not admin, reject
  IF (NEW.role <> OLD.role) AND NOT public.is_admin() THEN
    RAISE EXCEPTION '[Security Violation]: Role escalation is not permitted. Only administrators can alter user roles.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- ------------------------------------------------------------------------------
-- 3. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ------------------------------------------------------------------------------

ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_evidence ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 4. INSTITUTIONS POLICIES
-- ------------------------------------------------------------------------------

-- Everyone can read verified institutions
CREATE POLICY "institutions_select_public"
  ON institutions FOR SELECT
  USING (true);

-- Only platform admins can create or update institutions
CREATE POLICY "institutions_insert_admin"
  ON institutions FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "institutions_update_admin"
  ON institutions FOR UPDATE
  USING (public.is_admin() OR (id = public.get_user_institution_id() AND public.get_auth_role() = 'institution'::app_role));

CREATE POLICY "institutions_delete_admin"
  ON institutions FOR DELETE
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 5. DEPARTMENTS POLICIES
-- ------------------------------------------------------------------------------

-- Everyone can read departments
CREATE POLICY "departments_select_public"
  ON departments FOR SELECT
  USING (true);

-- Admins or institution administrators can manage departments
CREATE POLICY "departments_insert_admin_inst"
  ON departments FOR INSERT
  WITH CHECK (public.is_admin() OR (institution_id = public.get_user_institution_id() AND public.get_auth_role() = 'institution'::app_role));

CREATE POLICY "departments_update_admin_inst"
  ON departments FOR UPDATE
  USING (public.is_admin() OR (institution_id = public.get_user_institution_id() AND public.get_auth_role() = 'institution'::app_role));

CREATE POLICY "departments_delete_admin_inst"
  ON departments FOR DELETE
  USING (public.is_admin() OR (institution_id = public.get_user_institution_id() AND public.get_auth_role() = 'institution'::app_role));

-- ------------------------------------------------------------------------------
-- 6. PROFILES POLICIES
-- ------------------------------------------------------------------------------

-- User can view own profile; authenticated users can view basic profiles; institution can view their members
CREATE POLICY "profiles_select_policy"
  ON profiles FOR SELECT
  USING (
    auth_user_id = auth.uid()
    OR is_active = true
    OR public.is_admin()
    OR (institution_id IS NOT NULL AND institution_id = public.get_user_institution_id())
  );

-- Users can insert their own profile matching authenticated UID
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  WITH CHECK (auth_user_id = auth.uid() OR public.is_admin());

-- Users can update their own profile (role mutation protected by trigger)
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (auth_user_id = auth.uid() OR public.is_admin())
  WITH CHECK (auth_user_id = auth.uid() OR public.is_admin());

-- Only admins can delete profiles
CREATE POLICY "profiles_delete_admin"
  ON profiles FOR DELETE
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 7. SKILL TAXONOMY POLICIES (skill_categories, skills, career_roles, role_skills)
-- ------------------------------------------------------------------------------

-- Public read access to active taxonomy
CREATE POLICY "categories_select_all" ON skill_categories FOR SELECT USING (true);
CREATE POLICY "skills_select_all" ON skills FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "career_roles_select_all" ON career_roles FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "role_skills_select_all" ON role_skills FOR SELECT USING (true);

-- Admin-only modification of canonical taxonomy
CREATE POLICY "categories_admin_all" ON skill_categories FOR ALL USING (public.is_admin());
CREATE POLICY "skills_admin_all" ON skills FOR ALL USING (public.is_admin());
CREATE POLICY "career_roles_admin_all" ON career_roles FOR ALL USING (public.is_admin());
CREATE POLICY "role_skills_admin_all" ON role_skills FOR ALL USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 8. STUDENT SKILLS POLICIES
-- ------------------------------------------------------------------------------

-- Students read own skills; authorized stakeholders can view for matching & evaluation
CREATE POLICY "student_skills_select"
  ON student_skills FOR SELECT
  USING (
    student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    OR public.get_auth_role() IN ('industry'::app_role, 'faculty'::app_role, 'institution'::app_role, 'admin'::app_role)
  );

-- Students can insert their own skills
CREATE POLICY "student_skills_insert"
  ON student_skills FOR INSERT
  WITH CHECK (
    student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid() AND role = 'student'::app_role)
    OR public.is_admin()
  );

-- Students can update their own skills
CREATE POLICY "student_skills_update"
  ON student_skills FOR UPDATE
  USING (
    student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    OR public.is_admin()
  );

-- Students can delete their own skills
CREATE POLICY "student_skills_delete"
  ON student_skills FOR DELETE
  USING (
    student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    OR public.is_admin()
  );

-- ------------------------------------------------------------------------------
-- 9. SKILL EVIDENCE POLICIES
-- ------------------------------------------------------------------------------

-- Students view own evidence; evaluators/faculty/admin view for verification
CREATE POLICY "skill_evidence_select"
  ON skill_evidence FOR SELECT
  USING (
    student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid())
    OR public.get_auth_role() IN ('faculty'::app_role, 'industry'::app_role, 'institution'::app_role, 'admin'::app_role)
  );

-- Students can insert their own evidence
CREATE POLICY "skill_evidence_insert"
  ON skill_evidence FOR INSERT
  WITH CHECK (
    student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid() AND role = 'student'::app_role)
    OR public.is_admin()
  );

-- Students can update their own pending evidence; faculty/admin can update verification status
CREATE POLICY "skill_evidence_update"
  ON skill_evidence FOR UPDATE
  USING (
    (student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()) AND verification_status = 'pending'::verification_status)
    OR public.get_auth_role() IN ('faculty'::app_role, 'admin'::app_role)
  );

-- Students can delete their own pending evidence; admins can delete any
CREATE POLICY "skill_evidence_delete"
  ON skill_evidence FOR DELETE
  USING (
    (student_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()) AND verification_status = 'pending'::verification_status)
    OR public.is_admin()
  );

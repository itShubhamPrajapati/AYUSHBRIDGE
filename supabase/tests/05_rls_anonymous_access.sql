-- ==============================================================================
-- Database Test 05: Anonymous Access Control
-- Verifies that anonymous users can read public taxonomy but cannot access student data.
-- ==============================================================================

BEGIN;

-- Setup Sample Student Data
INSERT INTO auth.users (id, email) VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'student_a@test.com');

INSERT INTO public.profiles (id, auth_user_id, role, full_name) VALUES
  ('a1111111-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'student', 'Student Alice');

INSERT INTO public.student_skills (student_id, skill_id, level) VALUES
  ('a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'intermediate');

INSERT INTO public.skill_evidence (student_id, skill_id, evidence_type, title) VALUES
  ('a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'assessment', 'Clinical Report');

-- ------------------------------------------------------------------------------
-- Execute as Anonymous Role
-- ------------------------------------------------------------------------------
SET LOCAL ROLE anon;

-- Test 5.1: Anon can read public skill taxonomy
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.skills WHERE is_active = true;
  ASSERT v_count >= 1, 'Test 5.1 Failed: Anon cannot read public skills';
END $$;

-- Test 5.2: Anon can read public career roles
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.career_roles WHERE is_active = true;
  ASSERT v_count >= 1, 'Test 5.2 Failed: Anon cannot read career roles';
END $$;

-- Test 5.3: Anon cannot read student profiles
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.profiles;
  ASSERT v_count = 0, 'Test 5.3 Failed: Anon was able to read profiles';
END $$;

-- Test 5.4: Anon cannot read student skills
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.student_skills;
  ASSERT v_count = 0, 'Test 5.4 Failed: Anon was able to read student skills';
END $$;

-- Test 5.5: Anon cannot read student evidence
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.skill_evidence;
  ASSERT v_count = 0, 'Test 5.5 Failed: Anon was able to read student evidence';
END $$;

ROLLBACK;

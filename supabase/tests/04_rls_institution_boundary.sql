-- ==============================================================================
-- Database Test 04: Institutional Boundary Isolation
-- Verifies that Institution A staff cannot access Institution B students.
-- ==============================================================================

BEGIN;

-- Setup Two Institutions
INSERT INTO public.institutions (id, name, location) VALUES
  ('inst0001-0000-0000-0000-000000000001', 'Institution Alpha', 'Delhi'),
  ('inst0002-0000-0000-0000-000000000002', 'Institution Beta', 'Mumbai');

-- Setup Users: Inst Alpha Admin, Student in Alpha, Student in Beta
INSERT INTO auth.users (id, email) VALUES 
  ('i0000001-0000-0000-0000-000000000001', 'inst_alpha_admin@test.com'),
  ('s0000001-0000-0000-0000-000000000001', 'student_alpha@test.com'),
  ('s0000002-0000-0000-0000-000000000002', 'student_beta@test.com');

INSERT INTO public.profiles (id, auth_user_id, role, full_name, institution_id) VALUES
  ('pi000001-0000-0000-0000-000000000001', 'i0000001-0000-0000-0000-000000000001', 'institution', 'Alpha Administrator', 'inst0001-0000-0000-0000-000000000001'),
  ('ps000001-0000-0000-0000-000000000001', 's0000001-0000-0000-0000-000000000001', 'student', 'Student Alpha', 'inst0001-0000-0000-0000-000000000001'),
  ('ps000002-0000-0000-0000-000000000002', 's0000002-0000-0000-0000-000000000002', 'student', 'Student Beta', 'inst0002-0000-0000-0000-000000000002');

INSERT INTO public.student_skills (student_id, skill_id, level) VALUES
  ('ps000001-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'intermediate'),
  ('ps000002-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'advanced');

-- ------------------------------------------------------------------------------
-- Execute as Institution Alpha Administrator
-- ------------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = 'i0000001-0000-0000-0000-000000000001';

-- Test 4.1: Can read profiles of students in Institution Alpha
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.profiles WHERE id = 'ps000001-0000-0000-0000-000000000001';
  ASSERT v_count = 1, 'Test 4.1 Failed: Cannot read student in own institution';
END $$;

-- Test 4.2: Cannot read profiles of students in Institution Beta
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.profiles WHERE id = 'ps000002-0000-0000-0000-000000000002';
  ASSERT v_count = 0, 'Test 4.2 Failed: Able to read student profile from another institution';
END $$;

-- Test 4.3: Can read skills of students in Institution Alpha
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.student_skills WHERE student_id = 'ps000001-0000-0000-0000-000000000001';
  ASSERT v_count = 1, 'Test 4.3 Failed: Cannot read skills of student in own institution';
END $$;

-- Test 4.4: Cannot read skills of students in Institution Beta
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.student_skills WHERE student_id = 'ps000002-0000-0000-0000-000000000002';
  ASSERT v_count = 0, 'Test 4.4 Failed: Able to read skills of student from another institution';
END $$;

ROLLBACK;

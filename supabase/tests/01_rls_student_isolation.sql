-- ==============================================================================
-- Database Test 01: Student Data Isolation
-- Verifies that Student A cannot read or mutate Student B's private records.
-- ==============================================================================

BEGIN;

-- Setup Test Users & Profiles
INSERT INTO auth.users (id, email) VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'student_a@test.com'),
  ('b0000000-0000-0000-0000-000000000002', 'student_b@test.com');

INSERT INTO public.profiles (id, auth_user_id, role, full_name) VALUES
  ('a1111111-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'student', 'Student Alice'),
  ('b1111111-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 'student', 'Student Bob');

-- Insert Skills for both students
INSERT INTO public.student_skills (student_id, skill_id, level, confidence_score) VALUES
  ('a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'intermediate', 80),
  ('b1111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'advanced', 90);

-- Insert Evidence for both students
INSERT INTO public.skill_evidence (student_id, skill_id, evidence_type, title, verification_status) VALUES
  ('a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'assessment', 'Alice Panchakarma Case', 'pending'),
  ('b1111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'assessment', 'Bob Panchakarma Case', 'pending');

-- ------------------------------------------------------------------------------
-- Execute as Student Alice
-- ------------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = 'a0000000-0000-0000-0000-000000000001';

-- Test 1.1: Alice can read her own profile
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.profiles WHERE auth_user_id = 'a0000000-0000-0000-0000-000000000001';
  ASSERT v_count = 1, 'Test 1.1 Failed: Alice cannot read her own profile';
END $$;

-- Test 1.2: Alice cannot read Bob's private profile
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.profiles WHERE auth_user_id = 'b0000000-0000-0000-0000-000000000002';
  ASSERT v_count = 0, 'Test 1.2 Failed: Alice was able to read Bobs private profile';
END $$;

-- Test 1.3: Alice can read her own student skills
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.student_skills WHERE student_id = 'a1111111-0000-0000-0000-000000000001';
  ASSERT v_count = 1, 'Test 1.3 Failed: Alice cannot read her own skills';
END $$;

-- Test 1.4: Alice cannot read Bob's student skills
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.student_skills WHERE student_id = 'b1111111-0000-0000-0000-000000000002';
  ASSERT v_count = 0, 'Test 1.4 Failed: Alice was able to read Bobs skills';
END $$;

-- Test 1.5: Alice cannot read Bob's skill evidence
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.skill_evidence WHERE student_id = 'b1111111-0000-0000-0000-000000000002';
  ASSERT v_count = 0, 'Test 1.5 Failed: Alice was able to read Bobs evidence';
END $$;

ROLLBACK;

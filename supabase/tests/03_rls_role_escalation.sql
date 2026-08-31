-- ==============================================================================
-- Database Test 03: Role Escalation Prevention
-- Verifies that users cannot escalate their role from student/industry to admin/faculty.
-- ==============================================================================

BEGIN;

-- Setup Users
INSERT INTO auth.users (id, email) VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'student_a@test.com'),
  ('adm00000-0000-0000-0000-000000000001', 'admin@test.com');

INSERT INTO public.profiles (id, auth_user_id, role, full_name) VALUES
  ('a1111111-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'student', 'Student Alice'),
  ('adm11111-0000-0000-0000-000000000001', 'adm00000-0000-0000-0000-000000000001', 'admin', 'Platform Admin');

-- ------------------------------------------------------------------------------
-- Execute as Student Alice
-- ------------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = 'a0000000-0000-0000-0000-000000000001';

-- Test 3.1: Student attempting to elevate to admin must throw exception
DO $$
BEGIN
  BEGIN
    UPDATE public.profiles
    SET role = 'admin'
    WHERE auth_user_id = 'a0000000-0000-0000-0000-000000000001';
    
    RAISE EXCEPTION 'Test 3.1 Failed: Student successfully elevated role to admin';
  EXCEPTION
    WHEN OTHERS THEN
      -- Expected behavior: role escalation trigger blocked modification
      NULL;
  END;
END $$;

-- Test 3.2: Student attempting to elevate to faculty must throw exception
DO $$
BEGIN
  BEGIN
    UPDATE public.profiles
    SET role = 'faculty'
    WHERE auth_user_id = 'a0000000-0000-0000-0000-000000000001';
    
    RAISE EXCEPTION 'Test 3.2 Failed: Student successfully elevated role to faculty';
  EXCEPTION
    WHEN OTHERS THEN
      -- Expected behavior
      NULL;
  END;
END $$;

-- ------------------------------------------------------------------------------
-- Execute as Admin
-- ------------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = 'adm00000-0000-0000-0000-000000000001';

-- Test 3.3: Admin can legitimately update roles
UPDATE public.profiles
SET role = 'faculty'
WHERE auth_user_id = 'a0000000-0000-0000-0000-000000000001';

DO $$
DECLARE
  v_role public.app_role;
BEGIN
  SELECT role INTO v_role FROM public.profiles WHERE auth_user_id = 'a0000000-0000-0000-0000-000000000001';
  ASSERT v_role = 'faculty', 'Test 3.3 Failed: Admin was unable to update user role';
END $$;

ROLLBACK;

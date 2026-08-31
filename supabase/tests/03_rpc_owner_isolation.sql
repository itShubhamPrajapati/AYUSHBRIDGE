-- ==============================================================================
-- Test 03: Cross-Student RPC Owner Isolation
-- SIH26044: Verify Student A cannot submit an attempt belonging to Student B
-- ==============================================================================

BEGIN;

-- 1. Create Student B's profile and attempt under admin
INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('bbbbbbbb-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'student', 'Student B', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status)
VALUES ('88888888-0000-0000-0000-000000000002', '66666666-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000002', 'in_progress')
ON CONFLICT (id) DO NOTHING;

-- 2. Switch to Student A
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-0000-0000-000000000001';

-- 3. Student A attempts submitting Student B's attempt
DO $$
BEGIN
  BEGIN
    PERFORM public.submit_assessment_attempt('88888888-0000-0000-0000-000000000002'::UUID);
    RAISE EXCEPTION 'SECURITY VIOLATION: Student A was allowed to submit Student B attempt!';
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLERRM NOT LIKE '%Access Denied%' THEN
        RAISE EXCEPTION 'Unexpected error message: %', SQLERRM;
      END IF;
  END;
END;
$$;

ROLLBACK;

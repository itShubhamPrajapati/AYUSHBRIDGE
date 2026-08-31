-- ==============================================================================
-- Test 01: Assessment Answer Isolation & Raw Table Access Restriction
-- SIH26044: Verify standard student cannot SELECT correct_answer from assessment_questions
-- ==============================================================================

BEGIN;

-- 1. Create a simulated student user and authenticated context
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-0000-0000-000000000099';

-- 2. Attempt direct query on assessment_questions table
-- Expected result: 0 rows returned due to RLS policy 'assessment_questions_admin_only'
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.assessment_questions;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'SECURITY VIOLATION: Authenticated student can query raw assessment_questions table directly!';
  END IF;
END;
$$;

ROLLBACK;

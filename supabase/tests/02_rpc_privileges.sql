-- ==============================================================================
-- Test 02: Transactional RPC Privileges
-- SIH26044: Verify anonymous users cannot execute submit_assessment_attempt
-- ==============================================================================

BEGIN;

-- 1. Switch to anonymous role
SET LOCAL ROLE anon;

-- 2. Attempt invoking submit_assessment_attempt
-- Expected result: Permission denied exception
DO $$
BEGIN
  BEGIN
    PERFORM public.submit_assessment_attempt('88888888-0000-0000-0000-000000000001'::UUID);
    RAISE EXCEPTION 'SECURITY VIOLATION: Anonymous caller was permitted to execute submit_assessment_attempt!';
  EXCEPTION
    WHEN insufficient_privilege THEN
      -- Expected behavior: Execution rejected
      NULL;
  END;
END;
$$;

ROLLBACK;

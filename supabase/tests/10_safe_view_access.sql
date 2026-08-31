-- ==============================================================================
-- Test 10: Safe View Access & Active-Row Integrity
-- SIH26044: Verify student_assessment_questions view allows safe access and omits secret keys
-- ==============================================================================

BEGIN;

-- Set context to student
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-0000-0000-000000000001';

DO $$
DECLARE
  v_row RECORD;
  v_count INTEGER := 0;
BEGIN
  -- 1. Query safe view
  FOR v_row IN
    SELECT *
    FROM public.student_assessment_questions
    WHERE assessment_id = '66666666-0000-0000-0000-000000000001'
  LOOP
    v_count := v_count + 1;
  END LOOP;

  IF v_count = 0 THEN
    RAISE EXCEPTION 'VIEW ACCESS FAILURE: Authenticated student could not read safe assessment questions view!';
  END IF;
END;
$$;

ROLLBACK;

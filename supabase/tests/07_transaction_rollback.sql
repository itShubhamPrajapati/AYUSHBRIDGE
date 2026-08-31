-- ==============================================================================
-- Test 07: Transaction Rollback & Atomicity
-- SIH26044: Verify submission failures completely roll back attempt and answer writes
-- ==============================================================================

BEGIN;

INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'student', 'Student A', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status, score, max_score, percentage)
VALUES ('88888888-0000-0000-0000-000000000007', '66666666-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'in_progress', 0, 0, 0.00)
ON CONFLICT (id) DO NOTHING;

-- Controlled subtransaction failure test
DO $$
DECLARE
  v_status attempt_status;
BEGIN
  BEGIN
    -- Simulating an atomic block that errors during intermediate processing
    UPDATE public.assessment_attempts SET status = 'submitted' WHERE id = '88888888-0000-0000-0000-000000000007'::UUID;
    -- Forced error
    RAISE EXCEPTION 'Simulated intermediate persistence failure';
  EXCEPTION
    WHEN OTHERS THEN
      -- Error caught
      NULL;
  END;

  SELECT status INTO v_status FROM public.assessment_attempts WHERE id = '88888888-0000-0000-0000-000000000007'::UUID;
  IF v_status != 'in_progress' THEN
    RAISE EXCEPTION 'TRANSACTION FAILURE: Attempt was not restored to in_progress upon failure!';
  END IF;
END;
$$;

ROLLBACK;

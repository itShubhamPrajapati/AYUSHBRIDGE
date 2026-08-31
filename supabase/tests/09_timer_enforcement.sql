-- ==============================================================================
-- Test 09: Server Timer & Expiration Enforcement
-- SIH26044: Verify submission is marked expired when started_at is past limit
-- ==============================================================================

BEGIN;

INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'student', 'Student A', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Create attempt started 60 minutes ago (duration limit is 25 minutes)
INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status, started_at)
VALUES ('88888888-0000-0000-0000-000000000009', '66666666-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'in_progress', NOW() - INTERVAL '60 minutes')
ON CONFLICT (id) DO NOTHING;

-- Set context to student
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-0000-0000-000000000001';

DO $$
DECLARE
  v_res JSONB;
  v_status attempt_status;
BEGIN
  v_res := public.submit_assessment_attempt('88888888-0000-0000-0000-000000000009'::UUID);

  IF (v_res->>'status') != 'expired' THEN
    RAISE EXCEPTION 'TIMER FAILURE: Overdue attempt was not marked as expired!';
  END IF;

  SELECT status INTO v_status FROM public.assessment_attempts WHERE id = '88888888-0000-0000-0000-000000000009'::UUID;
  IF v_status != 'expired' THEN
    RAISE EXCEPTION 'TIMER FAILURE: Database attempt status is not expired!';
  END IF;
END;
$$;

ROLLBACK;

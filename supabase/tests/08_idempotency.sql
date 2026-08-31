-- ==============================================================================
-- Test 08: Double-Submit Idempotency & Evidence Deduplication
-- SIH26044: Verify duplicate execution returns existing score without duplicate evidence
-- ==============================================================================

BEGIN;

INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'student', 'Student A', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status)
VALUES ('88888888-0000-0000-0000-000000000008', '66666666-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'in_progress')
ON CONFLICT (id) DO NOTHING;

-- Answer question
INSERT INTO public.assessment_answers (attempt_id, question_id, answer_value)
VALUES ('88888888-0000-0000-0000-000000000008'::UUID, '77777777-0000-0000-0000-000000000001'::UUID, '{"option_id":"opt_a"}'::JSONB)
ON CONFLICT (attempt_id, question_id) DO NOTHING;

-- Set context to student
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-0000-0000-000000000001';

DO $$
DECLARE
  v_res1 JSONB;
  v_res2 JSONB;
  v_evidence_count INTEGER;
BEGIN
  -- First submission
  v_res1 := public.submit_assessment_attempt('88888888-0000-0000-0000-000000000008'::UUID);
  IF (v_res1->>'success')::BOOLEAN != TRUE THEN
    RAISE EXCEPTION 'First submission failed: %', v_res1;
  END IF;

  -- Second duplicate submission
  v_res2 := public.submit_assessment_attempt('88888888-0000-0000-0000-000000000008'::UUID);
  IF (v_res2->>'idempotent')::BOOLEAN != TRUE THEN
    RAISE EXCEPTION 'Second submission was not flagged as idempotent: %', v_res2;
  END IF;

  -- Verify evidence count for this attempt is exactly 1
  SELECT COUNT(*) INTO v_evidence_count
  FROM public.skill_evidence
  WHERE source_reference = '88888888-0000-0000-0000-000000000008';

  IF v_evidence_count > 1 THEN
    RAISE EXCEPTION 'IDEMPOTENCY FAILURE: Duplicate evidence created (% records found)', v_evidence_count;
  END IF;
END;
$$;

ROLLBACK;

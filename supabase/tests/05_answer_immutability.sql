-- ==============================================================================
-- Test 05: Answer Immutability on Closed Attempts
-- SIH26044: Verify trigger blocks inserting or altering answers on submitted attempt
-- ==============================================================================

BEGIN;

INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'student', 'Student A', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status, score, max_score, percentage, submitted_at)
VALUES ('88888888-0000-0000-0000-000000000001', '66666666-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'submitted', 40, 100, 40.00, NOW())
ON CONFLICT (id) DO NOTHING;

-- Attempt adding new answers to closed attempt
DO $$
BEGIN
  BEGIN
    INSERT INTO public.assessment_answers (attempt_id, question_id, answer_value)
    VALUES ('88888888-0000-0000-0000-000000000001'::UUID, '77777777-0000-0000-0000-000000000001'::UUID, '{"option_id":"opt_a"}'::JSONB);

    RAISE EXCEPTION 'SECURITY VIOLATION: Trigger failed to prevent inserting answers on submitted attempt!';
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLERRM NOT LIKE '%Cannot insert or modify answers%' THEN
        RAISE EXCEPTION 'Unexpected error message: %', SQLERRM;
      END IF;
  END;
END;
$$;

ROLLBACK;

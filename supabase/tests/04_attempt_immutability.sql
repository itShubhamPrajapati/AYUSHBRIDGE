-- ==============================================================================
-- Test 04: Submitted Attempt Immutability
-- SIH26044: Verify trigger blocks score or status tampering on submitted attempt
-- ==============================================================================

BEGIN;

-- 1. Create a submitted attempt
INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'student', 'Student A', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status, score, max_score, percentage, submitted_at)
VALUES ('88888888-0000-0000-0000-000000000001', '66666666-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'submitted', 40, 100, 40.00, NOW())
ON CONFLICT (id) DO NOTHING;

-- 2. Attempt direct update on score
DO $$
BEGIN
  BEGIN
    UPDATE public.assessment_attempts
    SET score = 100, percentage = 100.00
    WHERE id = '88888888-0000-0000-0000-000000000001'::UUID;

    RAISE EXCEPTION 'SECURITY VIOLATION: Trigger failed to prevent score tampering on submitted attempt!';
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLERRM NOT LIKE '%Cannot modify an assessment attempt%' THEN
        RAISE EXCEPTION 'Unexpected error message: %', SQLERRM;
      END IF;
  END;
END;
$$;

ROLLBACK;

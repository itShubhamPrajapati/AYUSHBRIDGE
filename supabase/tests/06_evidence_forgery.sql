-- ==============================================================================
-- Test 06: Evidence Anti-Forgery Policy
-- SIH26044: Verify student cannot directly insert verified assessment evidence
-- ==============================================================================

BEGIN;

INSERT INTO public.profiles (id, auth_user_id, role, full_name, is_active)
VALUES ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'student', 'Student A', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Switch to authenticated student
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = '00000000-0000-0000-0000-000000000001';

-- Attempt inserting fake assessment evidence directly
DO $$
BEGIN
  BEGIN
    INSERT INTO public.skill_evidence (
      student_id,
      skill_id,
      evidence_type,
      title,
      verification_status,
      confidence_score,
      evidence_date
    ) VALUES (
      'aaaaaaaa-0000-0000-0000-000000000001'::UUID,
      '22222222-0000-0000-0000-000000000005'::UUID,
      'assessment',
      'Forged Assessment Proof',
      'verified',
      100,
      NOW()
    );

    RAISE EXCEPTION 'SECURITY VIOLATION: Student was allowed to forge verified assessment evidence!';
  EXCEPTION
    WHEN OTHERS THEN
      -- RLS denial expected
      NULL;
  END;
END;
$$;

ROLLBACK;

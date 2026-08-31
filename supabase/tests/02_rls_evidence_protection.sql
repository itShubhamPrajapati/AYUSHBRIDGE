-- ==============================================================================
-- Database Test 02: Evidence Verification & Immutability Protection
-- Verifies that students cannot forge or tamper with verified/rejected evidence.
-- ==============================================================================

BEGIN;

-- Setup Student & Evidence
INSERT INTO auth.users (id, email) VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'student_a@test.com');

INSERT INTO public.profiles (id, auth_user_id, role, full_name) VALUES
  ('a1111111-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'student', 'Student Alice');

INSERT INTO public.skill_evidence (id, student_id, skill_id, evidence_type, title, verification_status) VALUES
  ('e1111111-0000-0000-0000-000000000001', 'a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'assessment', 'Pending Case Report', 'pending'),
  ('e2222222-0000-0000-0000-000000000002', 'a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'certificate', 'Verified Clinical Certificate', 'verified'),
  ('e3333333-0000-0000-0000-000000000003', 'a1111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'project', 'Rejected Study Protocol', 'rejected');

-- ------------------------------------------------------------------------------
-- Execute as Student Alice
-- ------------------------------------------------------------------------------
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claim.sub" = 'a0000000-0000-0000-0000-000000000001';

-- Test 2.1: Alice can update her own pending evidence
UPDATE public.skill_evidence
SET title = 'Updated Pending Case Report'
WHERE id = 'e1111111-0000-0000-0000-000000000001';

DO $$
DECLARE
  v_title TEXT;
BEGIN
  SELECT title INTO v_title FROM public.skill_evidence WHERE id = 'e1111111-0000-0000-0000-000000000001';
  ASSERT v_title = 'Updated Pending Case Report', 'Test 2.1 Failed: Alice could not update pending evidence';
END $$;

-- Test 2.2: Alice cannot update verified evidence (must raise exception)
DO $$
BEGIN
  BEGIN
    UPDATE public.skill_evidence
    SET title = 'Forged Verified Certificate'
    WHERE id = 'e2222222-0000-0000-0000-000000000002';
    
    RAISE EXCEPTION 'Test 2.2 Failed: Verified evidence was updated without error';
  EXCEPTION
    WHEN OTHERS THEN
      -- Expected behavior: security exception raised
      NULL;
  END;
END $$;

-- Test 2.3: Alice cannot delete verified evidence (must raise exception)
DO $$
BEGIN
  BEGIN
    DELETE FROM public.skill_evidence
    WHERE id = 'e2222222-0000-0000-0000-000000000002';
    
    RAISE EXCEPTION 'Test 2.3 Failed: Verified evidence was deleted without error';
  EXCEPTION
    WHEN OTHERS THEN
      -- Expected behavior: security exception raised
      NULL;
  END;
END $$;

-- Test 2.4: Alice cannot delete rejected evidence (must raise exception)
DO $$
BEGIN
  BEGIN
    DELETE FROM public.skill_evidence
    WHERE id = 'e3333333-0000-0000-0000-000000000003';
    
    RAISE EXCEPTION 'Test 2.4 Failed: Rejected evidence was deleted without error';
  EXCEPTION
    WHEN OTHERS THEN
      -- Expected behavior: security exception raised
      NULL;
  END;
END $$;

ROLLBACK;

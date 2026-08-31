-- ==============================================================================
-- AYUSH SkillBridge - Phase 4.2 Migration 008: Final Database Security Hardening
-- SIH26044: Strict RPC Privileges, Safe View Access Control & Active-Row Filtering
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SAFE VIEW HARDENING: ACTIVE-ROW FILTERING & PERMISSION REVOCATION
-- ------------------------------------------------------------------------------

-- Re-create view ensuring both question and assessment are strictly active
CREATE OR REPLACE VIEW public.student_assessment_questions AS
SELECT
  q.id,
  q.assessment_id,
  q.question_type,
  q.question_text,
  q.skill_id,
  q.difficulty,
  q.points,
  q.sequence,
  q.options,
  q.is_active,
  q.created_at,
  q.updated_at
FROM public.assessment_questions q
JOIN public.assessments a ON a.id = q.assessment_id
WHERE q.is_active = TRUE AND a.is_active = TRUE;

-- Revoke all default public/anon permissions on the safe view
REVOKE ALL ON public.student_assessment_questions FROM PUBLIC;
REVOKE ALL ON public.student_assessment_questions FROM anon;

-- Explicitly grant SELECT strictly to authenticated users
GRANT SELECT ON public.student_assessment_questions TO authenticated;

-- ------------------------------------------------------------------------------
-- 2. TRANSACTIONAL RPC PRIVILEGE REVOCATION & ACCESS CONTROL
-- ------------------------------------------------------------------------------

-- Revoke default execute permissions on submit_assessment_attempt
REVOKE ALL ON FUNCTION public.submit_assessment_attempt(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_assessment_attempt(UUID) FROM anon;

-- Explicitly grant execute privilege strictly to authenticated role
GRANT EXECUTE ON FUNCTION public.submit_assessment_attempt(UUID) TO authenticated;

-- ------------------------------------------------------------------------------
-- 3. HARDENED TRANSACTIONAL RPC WITH ACTIVE ASSESSMENT VALIDATION
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.submit_assessment_attempt(p_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_auth_id UUID;
  v_profile_id UUID;
  v_attempt RECORD;
  v_assessment RECORD;
  v_q RECORD;
  v_ans RECORD;
  v_total_score INTEGER := 0;
  v_max_score INTEGER := 0;
  v_percentage NUMERIC(5,2) := 0.00;
  v_is_correct BOOLEAN;
  v_awarded INTEGER;
  v_now TIMESTAMPTZ := NOW();
  v_elapsed_minutes NUMERIC;
  
  -- Record for aggregating skill scores
  v_skill_id UUID;
  v_skill_score INTEGER;
  v_skill_points_awarded INTEGER;
  v_skill_max_points INTEGER;
  v_evidence_count INTEGER;
  v_calc_level skill_level;
  v_calc_confidence INTEGER;
BEGIN
  -- 1. Get authenticated caller profile ID
  v_caller_auth_id := auth.uid();
  IF v_caller_auth_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: Caller is not authenticated';
  END IF;

  SELECT id INTO v_profile_id
  FROM public.profiles
  WHERE auth_user_id = v_caller_auth_id;

  IF v_profile_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: Profile record not found';
  END IF;

  -- 2. Fetch attempt and lock row for update
  SELECT * INTO v_attempt
  FROM public.assessment_attempts
  WHERE id = p_attempt_id
  FOR UPDATE;

  IF v_attempt IS NULL THEN
    RAISE EXCEPTION 'Assessment attempt % not found', p_attempt_id;
  END IF;

  -- 3. Verify ownership
  IF v_attempt.student_id != v_profile_id THEN
    RAISE EXCEPTION 'Access Denied: You do not own this assessment attempt';
  END IF;

  -- 4. Idempotency Check: If already submitted, return existing score
  IF v_attempt.status = 'submitted' THEN
    RETURN jsonb_build_object(
      'success', true,
      'attempt_id', v_attempt.id,
      'status', 'submitted',
      'score', v_attempt.score,
      'max_score', v_attempt.max_score,
      'percentage', v_attempt.percentage,
      'submitted_at', v_attempt.submitted_at,
      'idempotent', true
    );
  END IF;

  IF v_attempt.status = 'expired' THEN
    RAISE EXCEPTION 'Assessment attempt has already expired';
  END IF;

  -- 5. Fetch assessment metadata and verify active state
  SELECT * INTO v_assessment
  FROM public.assessments
  WHERE id = v_attempt.assessment_id;

  IF v_assessment IS NULL OR v_assessment.is_active = FALSE THEN
    RAISE EXCEPTION 'Assessment is inactive or no longer available';
  END IF;

  -- Verify time expiration with 5-minute network grace period
  v_elapsed_minutes := EXTRACT(EPOCH FROM (v_now - v_attempt.started_at)) / 60.0;
  IF v_elapsed_minutes > (v_assessment.duration_minutes + 5.0) THEN
    UPDATE public.assessment_attempts
    SET status = 'expired', updated_at = v_now
    WHERE id = p_attempt_id;

    RETURN jsonb_build_object(
      'success', false,
      'status', 'expired',
      'error', 'Assessment time limit exceeded'
    );
  END IF;

  -- 6. Deterministic scoring across all active questions
  FOR v_q IN
    SELECT *
    FROM public.assessment_questions
    WHERE assessment_id = v_attempt.assessment_id AND is_active = TRUE
    ORDER BY sequence ASC
  LOOP
    -- Fetch user answer for this question
    SELECT * INTO v_ans
    FROM public.assessment_answers
    WHERE attempt_id = p_attempt_id AND question_id = v_q.id;

    v_is_correct := FALSE;
    v_awarded := 0;

    IF v_ans IS NOT NULL AND v_ans.answer_value IS NOT NULL THEN
      IF v_q.question_type = 'single_choice' THEN
        IF (v_ans.answer_value->>'option_id') IS NOT NULL AND
           (v_ans.answer_value->>'option_id') = (v_q.correct_answer->>'option_id') THEN
          v_is_correct := TRUE;
          v_awarded := v_q.points;
        END IF;

      ELSIF v_q.question_type = 'multiple_choice' THEN
        -- Check exact set equality of JSON arrays
        IF (v_ans.answer_value->'option_ids') IS NOT NULL AND
           (v_q.correct_answer->'option_ids') IS NOT NULL AND
           (v_ans.answer_value->'option_ids') = (v_q.correct_answer->'option_ids') THEN
          v_is_correct := TRUE;
          v_awarded := v_q.points;
        END IF;

      ELSIF v_q.question_type = 'scenario' THEN
        IF (v_ans.answer_value->>'option_id') IS NOT NULL AND
           (v_q.correct_answer->'option_points') IS NOT NULL AND
           (v_q.correct_answer->'option_points'->>(v_ans.answer_value->>'option_id')) IS NOT NULL THEN
          v_awarded := (v_q.correct_answer->'option_points'->>(v_ans.answer_value->>'option_id'))::INTEGER;
          v_awarded := LEAST(GREATEST(0, v_awarded), v_q.points);
          v_is_correct := (v_awarded = v_q.points);
        END IF;
      END IF;
    END IF;

    v_total_score := v_total_score + v_awarded;
    v_max_score := v_max_score + v_q.points;

    -- Upsert evaluated answer record
    INSERT INTO public.assessment_answers (
      attempt_id,
      question_id,
      answer_value,
      is_correct,
      points_awarded,
      answered_at,
      created_at
    ) VALUES (
      p_attempt_id,
      v_q.id,
      COALESCE(v_ans.answer_value, '{}'::JSONB),
      v_is_correct,
      v_awarded,
      v_now,
      v_now
    )
    ON CONFLICT (attempt_id, question_id) DO UPDATE
    SET
      is_correct = EXCLUDED.is_correct,
      points_awarded = EXCLUDED.points_awarded,
      answered_at = EXCLUDED.answered_at;
  END LOOP;

  IF v_max_score > 0 THEN
    v_percentage := ROUND(((v_total_score::NUMERIC / v_max_score::NUMERIC) * 100.0), 2);
  ELSE
    v_percentage := 0.00;
  END IF;

  -- 7. Update assessment_attempts status to 'submitted'
  UPDATE public.assessment_attempts
  SET
    status = 'submitted',
    score = v_total_score,
    max_score = v_max_score,
    percentage = v_percentage,
    submitted_at = v_now,
    updated_at = v_now
  WHERE id = p_attempt_id;

  -- 8. Aggregate by skill and update evidence, student_skills, snapshots
  FOR v_skill_id, v_skill_points_awarded, v_skill_max_points IN
    SELECT
      q.skill_id,
      SUM(a.points_awarded)::INTEGER,
      SUM(q.points)::INTEGER
    FROM public.assessment_questions q
    JOIN public.assessment_answers a ON a.question_id = q.id AND a.attempt_id = p_attempt_id
    WHERE q.assessment_id = v_attempt.assessment_id AND q.is_active = TRUE
    GROUP BY q.skill_id
  LOOP
    IF v_skill_max_points > 0 THEN
      v_skill_score := ROUND(((v_skill_points_awarded::NUMERIC / v_skill_max_points::NUMERIC) * 100.0));
    ELSE
      v_skill_score := 0;
    END IF;

    -- Level mapping
    IF v_skill_score >= 85 THEN
      v_calc_level := 'expert';
    ELSIF v_skill_score >= 65 THEN
      v_calc_level := 'advanced';
    ELSIF v_skill_score >= 40 THEN
      v_calc_level := 'intermediate';
    ELSE
      v_calc_level := 'beginner';
    END IF;

    -- 8a. Insert verified skill_evidence record
    INSERT INTO public.skill_evidence (
      student_id,
      skill_id,
      evidence_type,
      title,
      description,
      source_reference,
      verification_status,
      confidence_score,
      evidence_date,
      metadata,
      created_at,
      updated_at
    ) VALUES (
      v_profile_id,
      v_skill_id,
      'assessment',
      'Assessment: ' || v_assessment.title,
      'Demonstrated ' || v_skill_score || '% capability (' || v_skill_points_awarded || '/' || v_skill_max_points || ' points) in verified evaluation session.',
      p_attempt_id::TEXT,
      'verified',
      v_skill_score,
      v_now,
      jsonb_build_object(
        'attempt_id', p_attempt_id,
        'assessment_id', v_attempt.assessment_id,
        'percentage', v_percentage,
        'points_awarded', v_skill_points_awarded,
        'max_points', v_skill_max_points
      ),
      v_now,
      v_now
    )
    ON CONFLICT (student_id, skill_id, source_reference) WHERE evidence_type = 'assessment'
    DO NOTHING;

    -- 8b. Compute total evidence count and confidence score
    SELECT COUNT(*) INTO v_evidence_count
    FROM public.skill_evidence
    WHERE student_id = v_profile_id AND skill_id = v_skill_id AND verification_status = 'verified';

    v_calc_confidence := LEAST(98, GREATEST(10, ROUND(
      (LEAST(5, v_evidence_count) * 8) + ((v_skill_score / 100.0) * 45) + 15
    )));

    -- 8c. Upsert student_skills
    INSERT INTO public.student_skills (
      student_id,
      skill_id,
      level,
      confidence_score,
      freshness_score,
      industry_relevance_score,
      self_declared,
      created_at,
      updated_at
    ) VALUES (
      v_profile_id,
      v_skill_id,
      v_calc_level,
      v_calc_confidence,
      100,
      50,
      FALSE,
      v_now,
      v_now
    )
    ON CONFLICT (student_id, skill_id) DO UPDATE
    SET
      level = EXCLUDED.level,
      confidence_score = EXCLUDED.confidence_score,
      freshness_score = EXCLUDED.freshness_score,
      self_declared = FALSE,
      updated_at = EXCLUDED.updated_at;

    -- 8d. Capture skill snapshot
    INSERT INTO public.skill_snapshots (
      student_id,
      skill_id,
      level,
      score,
      confidence_score,
      freshness_score,
      source,
      captured_at
    ) VALUES (
      v_profile_id,
      v_skill_id,
      v_calc_level,
      v_skill_score,
      v_calc_confidence,
      100,
      'assessment',
      v_now
    );
  END LOOP;

  -- 9. Return atomic result JSON
  RETURN jsonb_build_object(
    'success', true,
    'attempt_id', p_attempt_id,
    'status', 'submitted',
    'score', v_total_score,
    'max_score', v_max_score,
    'percentage', v_percentage,
    'submitted_at', v_now,
    'idempotent', false
  );
END;
$$;

-- 0. Ensure Permissions
GRANT ALL ON public.assessments TO authenticated, anon;
GRANT ALL ON public.assessment_questions TO authenticated, anon;

-- 1. Insert Assessment 5
INSERT INTO public.assessments (
  id,
  title,
  description,
  assessment_type,
  career_role_id,
  duration_minutes,
  is_active,
  created_at,
  updated_at
) VALUES (
  '66666666-0000-0000-0000-000000000005',
  'AYUSH Clinical Research Skill Validation — Demo',
  'Dedicated SIH demonstration assessment evaluating Scientific Literature Review and Clinical Research Documentation for AYUSH Clinical Research Associate roles.',
  'domain',
  '33333333-0000-0000-0000-000000000001',
  10,
  true,
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  assessment_type = EXCLUDED.assessment_type,
  career_role_id = EXCLUDED.career_role_id,
  duration_minutes = EXCLUDED.duration_minutes,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 2 & 3. Insert Questions
INSERT INTO public.assessment_questions (
  id,
  assessment_id,
  question_type,
  question_text,
  skill_id,
  difficulty,
  points,
  sequence,
  options,
  correct_answer,
  explanation,
  is_active
) VALUES
(
  '77777777-0000-0000-0000-000000000021',
  '66666666-0000-0000-0000-000000000005',
  'single_choice',
  'When evaluating Ayurvedic classical formulations in a systematic review, how should terms from classical treatises (e.g., Charaka Samhita) be harmonized with modern MeSH descriptors?',
  '22222222-0000-0000-0000-000000000006',
  'intermediate',
  10,
  1,
  '[
    {"id": "opt_a", "text": "By discarding all Sanskrit terminology completely from the search string"},
    {"id": "opt_b", "text": "Through dual-concept mapping using standardized WHO International Terminology and ICD-11 TM2 classifications alongside Sanskrit terms"},
    {"id": "opt_c", "text": "By only searching in local non-indexed university magazines"},
    {"id": "opt_d", "text": "By using machine translation without domain expert validation"}
  ]'::jsonb,
  '{"option_id": "opt_b"}'::jsonb,
  'Standardized dual-concept mapping using WHO International Terminology and ICD-11 TM2 modules preserves classical Sanskrit diagnostic/therapeutic taxonomy while enabling reproducible MeSH harmonization.',
  true
),
(
  '77777777-0000-0000-0000-000000000022',
  '66666666-0000-0000-0000-000000000005',
  'single_choice',
  'Which documentation approach is most appropriate when recording clinical research procedures and observations?',
  '22222222-0000-0000-0000-000000000019',
  'intermediate',
  10,
  2,
  '[
    {"id": "opt_a", "text": "Enter observations from memory at the end of the month"},
    {"id": "opt_b", "text": "Use informal notes without dates so the record remains flexible"},
    {"id": "opt_c", "text": "Maintain structured, dated, traceable records using predefined documentation procedures"},
    {"id": "opt_d", "text": "Record only the final outcome and omit intermediate observations"}
  ]'::jsonb,
  '{"option_id": "opt_c"}'::jsonb,
  'Good Clinical Practice (GCP) and ALCOA+ principles mandate structured, contemporaneous, dated, and attributable audit-trail records for all trial procedures and observations.',
  true
)
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  options = EXCLUDED.options,
  correct_answer = EXCLUDED.correct_answer,
  explanation = EXCLUDED.explanation,
  points = EXCLUDED.points,
  sequence = EXCLUDED.sequence,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

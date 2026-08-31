-- ==============================================================================
-- AYUSH SkillBridge - Phase 7: Adaptive AI Interview Schema
-- Migration: 20260829000013_adaptive_ai_interview.sql
-- ==============================================================================

-- 1. Create interviews table
CREATE TABLE IF NOT EXISTS public.interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  career_role_id UUID NOT NULL REFERENCES public.career_roles(id) ON DELETE RESTRICT,
  opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE SET NULL,
  mode TEXT NOT NULL CHECK (mode IN ('text', 'voice')) DEFAULT 'text',
  interview_language TEXT NOT NULL CHECK (interview_language IN ('en', 'hi', 'hinglish')) DEFAULT 'en',
  status TEXT NOT NULL CHECK (status IN ('created', 'in_progress', 'completed', 'expired', 'cancelled', 'failed')) DEFAULT 'created',
  current_question_index INT NOT NULL DEFAULT 0,
  blueprint JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create interview_questions table
CREATE TABLE IF NOT EXISTS public.interview_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE RESTRICT,
  question_number INT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('technical', 'behavioral', 'situational', 'communication')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('primary', 'follow_up', 'clarification')),
  purpose TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(interview_id, question_number)
);

-- 3. Create interview_answers table
CREATE TABLE IF NOT EXISTS public.interview_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES public.interview_questions(id) ON DELETE CASCADE,
  interview_id UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL,
  answer_source TEXT NOT NULL CHECK (answer_source IN ('text', 'voice_transcript')) DEFAULT 'text',
  duration_seconds INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(question_id)
);

-- 4. Create interview_evaluations table
CREATE TABLE IF NOT EXISTS public.interview_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  answer_id UUID NOT NULL REFERENCES public.interview_answers(id) ON DELETE CASCADE,
  interview_id UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.interview_questions(id) ON DELETE CASCADE,
  relevance INT NOT NULL CHECK (relevance BETWEEN 0 AND 100),
  correctness INT NOT NULL CHECK (correctness BETWEEN 0 AND 100),
  reasoning INT NOT NULL CHECK (reasoning BETWEEN 0 AND 100),
  clarity INT NOT NULL CHECK (clarity BETWEEN 0 AND 100),
  completeness INT NOT NULL CHECK (completeness BETWEEN 0 AND 100),
  skill_signal INT NOT NULL CHECK (skill_signal BETWEEN 0 AND 100),
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  gaps JSONB NOT NULL DEFAULT '[]'::jsonb,
  should_follow_up BOOLEAN NOT NULL DEFAULT false,
  follow_up_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(answer_id)
);

-- 5. Create interview_reports table
CREATE TABLE IF NOT EXISTS public.interview_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL UNIQUE REFERENCES public.interviews(id) ON DELETE CASCADE,
  overall_score INT NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  technical_score INT NOT NULL CHECK (technical_score BETWEEN 0 AND 100),
  communication_score INT NOT NULL CHECK (communication_score BETWEEN 0 AND 100),
  reasoning_score INT NOT NULL CHECK (reasoning_score BETWEEN 0 AND 100),
  role_fit_score INT NOT NULL CHECK (role_fit_score BETWEEN 0 AND 100),
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  gaps JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_created JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Indexes for queries
CREATE INDEX IF NOT EXISTS idx_interviews_student_status ON public.interviews (student_id, status);
CREATE INDEX IF NOT EXISTS idx_interview_questions_lookup ON public.interview_questions (interview_id, question_number);
CREATE INDEX IF NOT EXISTS idx_interview_answers_lookup ON public.interview_answers (interview_id, question_id);
CREATE INDEX IF NOT EXISTS idx_interview_evaluations_lookup ON public.interview_evaluations (interview_id);
CREATE INDEX IF NOT EXISTS idx_interview_reports_lookup ON public.interview_reports (interview_id);

-- 7. Enable Row Level Security
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_reports ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies
-- Interviews: Students can select and insert their own interviews
DROP POLICY IF EXISTS "student_select_own_interviews" ON public.interviews;
CREATE POLICY "student_select_own_interviews"
ON public.interviews
FOR SELECT
TO authenticated
USING (student_id = public.get_auth_profile_id());

DROP POLICY IF EXISTS "student_insert_own_interviews" ON public.interviews;
CREATE POLICY "student_insert_own_interviews"
ON public.interviews
FOR INSERT
TO authenticated
WITH CHECK (student_id = public.get_auth_profile_id());

DROP POLICY IF EXISTS "student_update_own_interviews" ON public.interviews;
CREATE POLICY "student_update_own_interviews"
ON public.interviews
FOR UPDATE
TO authenticated
USING (student_id = public.get_auth_profile_id())
WITH CHECK (student_id = public.get_auth_profile_id());

-- Questions: Students can select questions of their own interviews
DROP POLICY IF EXISTS "student_select_interview_questions" ON public.interview_questions;
CREATE POLICY "student_select_interview_questions"
ON public.interview_questions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.interviews i
    WHERE i.id = interview_questions.interview_id
      AND i.student_id = public.get_auth_profile_id()
  )
);

-- Answers: Students can select and insert answers to their own interviews
DROP POLICY IF EXISTS "student_select_interview_answers" ON public.interview_answers;
CREATE POLICY "student_select_interview_answers"
ON public.interview_answers
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.interviews i
    WHERE i.id = interview_answers.interview_id
      AND i.student_id = public.get_auth_profile_id()
  )
);

DROP POLICY IF EXISTS "student_insert_interview_answers" ON public.interview_answers;
CREATE POLICY "student_insert_interview_answers"
ON public.interview_answers
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.interviews i
    WHERE i.id = interview_answers.interview_id
      AND i.student_id = public.get_auth_profile_id()
      AND i.status IN ('created', 'in_progress')
  )
);

-- Evaluations: Students can view evaluations of their own interviews
DROP POLICY IF EXISTS "student_select_interview_evaluations" ON public.interview_evaluations;
CREATE POLICY "student_select_interview_evaluations"
ON public.interview_evaluations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.interviews i
    WHERE i.id = interview_evaluations.interview_id
      AND i.student_id = public.get_auth_profile_id()
  )
);

-- Reports: Students can view their own reports
DROP POLICY IF EXISTS "student_select_interview_reports" ON public.interview_reports;
CREATE POLICY "student_select_interview_reports"
ON public.interview_reports
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.interviews i
    WHERE i.id = interview_reports.interview_id
      AND i.student_id = public.get_auth_profile_id()
  )
);

-- Admins have full audit access to interview tables
DROP POLICY IF EXISTS "admin_manage_interviews" ON public.interviews;
CREATE POLICY "admin_manage_interviews"
ON public.interviews FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "admin_manage_interview_questions" ON public.interview_questions;
CREATE POLICY "admin_manage_interview_questions"
ON public.interview_questions FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "admin_manage_interview_answers" ON public.interview_answers;
CREATE POLICY "admin_manage_interview_answers"
ON public.interview_answers FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "admin_manage_interview_evaluations" ON public.interview_evaluations;
CREATE POLICY "admin_manage_interview_evaluations"
ON public.interview_evaluations FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "admin_manage_interview_reports" ON public.interview_reports;
CREATE POLICY "admin_manage_interview_reports"
ON public.interview_reports FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'));

-- ==============================================================================
-- AYUSH SkillBridge - Phase I: Industry Learning, Training & Certifications Schema
-- Migration: 20260830000018_industry_learning_programs.sql
-- ==============================================================================

-- 1. Create learning_programs table
CREATE TABLE IF NOT EXISTS public.learning_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  industry_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  program_type TEXT NOT NULL CHECK (program_type IN ('training', 'certification', 'workshop', 'mentorship')),
  domain TEXT NOT NULL,
  delivery_mode TEXT NOT NULL CHECK (delivery_mode IN ('online', 'on_site', 'hybrid')) DEFAULT 'online',
  duration TEXT NOT NULL,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  registration_deadline TIMESTAMPTZ,
  capacity INT NOT NULL DEFAULT 50 CHECK (capacity > 0),
  is_published BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'closed', 'completed', 'cancelled')) DEFAULT 'draft',
  certificate_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create learning_program_skills mapping table
CREATE TABLE IF NOT EXISTS public.learning_program_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.learning_programs(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  target_level TEXT NOT NULL CHECK (target_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  importance INT NOT NULL DEFAULT 1 CHECK (importance BETWEEN 1 AND 5),
  is_primary BOOLEAN NOT NULL DEFAULT true,
  learning_outcome TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(program_id, skill_id)
);

-- 3. Create learning_enrollments table
CREATE TABLE IF NOT EXISTS public.learning_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.learning_programs(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('enrolled', 'in_progress', 'completed', 'cancelled', 'withdrawn')) DEFAULT 'enrolled',
  progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  certificate_url TEXT,
  certificate_reference TEXT,
  student_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(student_id, program_id)
);

-- 4. Create learning_evidence_requests table (Separation of Learning vs. Verified Skill Genome)
CREATE TABLE IF NOT EXISTS public.learning_evidence_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id UUID NOT NULL REFERENCES public.learning_enrollments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.learning_programs(id) ON DELETE CASCADE,
  requested_skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  completion_reference TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id),
  review_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Indexes for high-performance lookup
CREATE INDEX IF NOT EXISTS idx_learning_programs_status ON public.learning_programs(status);
CREATE INDEX IF NOT EXISTS idx_learning_programs_domain ON public.learning_programs(domain);
CREATE INDEX IF NOT EXISTS idx_learning_programs_industry ON public.learning_programs(industry_profile_id);
CREATE INDEX IF NOT EXISTS idx_learning_program_skills_program ON public.learning_program_skills(program_id);
CREATE INDEX IF NOT EXISTS idx_learning_program_skills_skill ON public.learning_program_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_learning_enrollments_student ON public.learning_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_learning_enrollments_program ON public.learning_enrollments(program_id);
CREATE INDEX IF NOT EXISTS idx_learning_enrollments_status ON public.learning_enrollments(status);
CREATE INDEX IF NOT EXISTS idx_learning_evidence_requests_student ON public.learning_evidence_requests(student_id);

-- 6. Enable Row-Level Security
ALTER TABLE public.learning_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_program_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_evidence_requests ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies

-- Learning Programs: Students read published programs, Industry manages their own
DROP POLICY IF EXISTS "learning_programs_read_published" ON public.learning_programs;
CREATE POLICY "learning_programs_read_published"
  ON public.learning_programs
  FOR SELECT
  USING (status = 'published' OR industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

DROP POLICY IF EXISTS "learning_programs_industry_manage" ON public.learning_programs;
CREATE POLICY "learning_programs_industry_manage"
  ON public.learning_programs
  FOR ALL
  USING (industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'industry'));

-- Learning Program Skills: Visible when parent program is accessible
DROP POLICY IF EXISTS "learning_program_skills_read" ON public.learning_program_skills;
CREATE POLICY "learning_program_skills_read"
  ON public.learning_program_skills
  FOR SELECT
  USING (true);

-- Learning Enrollments: Students manage their own, Industry reads enrollments for their programs
DROP POLICY IF EXISTS "learning_enrollments_student_own" ON public.learning_enrollments;
CREATE POLICY "learning_enrollments_student_own"
  ON public.learning_enrollments
  FOR ALL
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

DROP POLICY IF EXISTS "learning_enrollments_industry_read" ON public.learning_enrollments;
CREATE POLICY "learning_enrollments_industry_read"
  ON public.learning_enrollments
  FOR SELECT
  USING (program_id IN (
    SELECT id FROM public.learning_programs WHERE industry_profile_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
  ));

-- Learning Evidence Requests: Students read/create own, Faculty/Admin review
DROP POLICY IF EXISTS "learning_evidence_requests_student_own" ON public.learning_evidence_requests;
CREATE POLICY "learning_evidence_requests_student_own"
  ON public.learning_evidence_requests
  FOR ALL
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

DROP POLICY IF EXISTS "learning_evidence_requests_evaluator_review" ON public.learning_evidence_requests;
CREATE POLICY "learning_evidence_requests_evaluator_review"
  ON public.learning_evidence_requests
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role IN ('faculty', 'admin')));

-- 8. Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_programs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_program_skills TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_enrollments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_evidence_requests TO authenticated;

GRANT SELECT ON public.learning_programs TO anon;
GRANT SELECT ON public.learning_program_skills TO anon;

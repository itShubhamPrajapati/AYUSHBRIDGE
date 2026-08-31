-- ==============================================================================
-- AYUSH SkillBridge - Phase 5.1: Student Academic Profile & Demo Flagging
-- Migration: 20260829000011_student_academic_profile.sql
-- ==============================================================================

-- 1. Add is_demo column to opportunities table
ALTER TABLE public.opportunities
ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_opportunities_is_demo ON public.opportunities(is_demo);

-- 2. Mark existing seeded opportunities as demo data
UPDATE public.opportunities
SET is_demo = true
WHERE id IN (
  '99999999-0000-0000-0000-000000000001',
  '99999999-0000-0000-0000-000000000002',
  '99999999-0000-0000-0000-000000000003',
  '99999999-0000-0000-0000-000000000004'
);

-- 3. Create student_academic_profiles table for authoritative academic eligibility data
CREATE TABLE IF NOT EXISTS public.student_academic_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  degree TEXT NOT NULL,
  program TEXT,
  cgpa NUMERIC(4,2) NOT NULL CHECK (cgpa >= 0.0 AND cgpa <= 10.0),
  graduation_year INTEGER NOT NULL CHECK (graduation_year >= 1990 AND graduation_year <= 2040),
  verification_status public.verification_status NOT NULL DEFAULT 'verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_student_academic_profiles_profile UNIQUE (profile_id)
);

-- 4. Create Indexes
CREATE INDEX IF NOT EXISTS idx_student_academic_profiles_profile ON public.student_academic_profiles(profile_id);
CREATE INDEX IF NOT EXISTS idx_student_academic_profiles_degree ON public.student_academic_profiles(degree);
CREATE INDEX IF NOT EXISTS idx_student_academic_profiles_grad_year ON public.student_academic_profiles(graduation_year);

-- 5. Enable Row Level Security
ALTER TABLE public.student_academic_profiles ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
-- Helper function to get caller's profile id
CREATE OR REPLACE FUNCTION public.get_auth_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

-- Student can select own academic profile
DROP POLICY IF EXISTS "student_academic_profiles_select_own" ON public.student_academic_profiles;
CREATE POLICY "student_academic_profiles_select_own"
ON public.student_academic_profiles
FOR SELECT
TO authenticated
USING (
  profile_id = public.get_auth_profile_id()
);

-- Student can insert own academic profile
DROP POLICY IF EXISTS "student_academic_profiles_insert_own" ON public.student_academic_profiles;
CREATE POLICY "student_academic_profiles_insert_own"
ON public.student_academic_profiles
FOR INSERT
TO authenticated
WITH CHECK (
  profile_id = public.get_auth_profile_id()
);

-- Student can update own academic profile
DROP POLICY IF EXISTS "student_academic_profiles_update_own" ON public.student_academic_profiles;
CREATE POLICY "student_academic_profiles_update_own"
ON public.student_academic_profiles
FOR UPDATE
TO authenticated
USING (
  profile_id = public.get_auth_profile_id()
)
WITH CHECK (
  profile_id = public.get_auth_profile_id()
);

-- Institution can select academic profiles for their students
DROP POLICY IF EXISTS "student_academic_profiles_institution_select" ON public.student_academic_profiles;
CREATE POLICY "student_academic_profiles_institution_select"
ON public.student_academic_profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles student_p
    JOIN public.profiles inst_p ON inst_p.institution_id = student_p.institution_id
    WHERE student_p.id = student_academic_profiles.profile_id
      AND inst_p.auth_user_id = auth.uid()
      AND inst_p.role IN ('institution', 'faculty', 'admin')
  )
);

-- Admins full access
DROP POLICY IF EXISTS "student_academic_profiles_admin_all" ON public.student_academic_profiles;
CREATE POLICY "student_academic_profiles_admin_all"
ON public.student_academic_profiles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE auth_user_id = auth.uid()
      AND role = 'admin'
  )
);

-- Seed authoritative demo academic profile for demo student if profile exists
INSERT INTO public.student_academic_profiles (
  profile_id,
  degree,
  program,
  cgpa,
  graduation_year,
  verification_status
)
SELECT
  id,
  'BAMS',
  'Ayurvedic Medicine and Surgery',
  8.40,
  2025,
  'verified'
FROM public.profiles
WHERE role = 'student'
ON CONFLICT (profile_id) DO NOTHING;

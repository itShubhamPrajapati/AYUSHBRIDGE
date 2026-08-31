-- Migration: 20260830000020_student_digital_portfolio.sql
-- Description: Phase K — Student Digital Portfolio + Secure Document Management Layer

-- 1. Student Projects Table (Self-reported or verified academic/clinical projects)
CREATE TABLE IF NOT EXISTS public.student_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  domain TEXT NOT NULL,
  role TEXT NOT NULL,
  organization_name TEXT,
  project_url TEXT,
  start_date DATE,
  end_date DATE,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Student Achievements Table (Honors, awards, competitions, publications)
CREATE TABLE IF NOT EXISTS public.student_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  achievement_type TEXT NOT NULL CHECK (
    achievement_type IN ('award', 'competition', 'publication', 'presentation', 'innovation', 'volunteering', 'other')
  ),
  issuer TEXT NOT NULL,
  achievement_date DATE,
  reference_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Student Secure Documents Metadata Table
CREATE TABLE IF NOT EXISTS public.student_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (
    document_type IN ('resume', 'certificate', 'internship_report', 'academic_record', 'project_report', 'other')
  ),
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Student Portfolio Privacy & Shareable Settings Table
CREATE TABLE IF NOT EXISTS public.student_portfolio_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  share_token TEXT NOT NULL UNIQUE,
  show_cgpa BOOLEAN NOT NULL DEFAULT FALSE,
  show_contact BOOLEAN NOT NULL DEFAULT FALSE,
  show_assessments BOOLEAN NOT NULL DEFAULT TRUE,
  show_projects BOOLEAN NOT NULL DEFAULT TRUE,
  show_achievements BOOLEAN NOT NULL DEFAULT TRUE,
  show_certifications BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_student_projects_student ON public.student_projects(student_id);
CREATE INDEX IF NOT EXISTS idx_student_achievements_student ON public.student_achievements(student_id);
CREATE INDEX IF NOT EXISTS idx_student_documents_student ON public.student_documents(student_id);
CREATE INDEX IF NOT EXISTS idx_student_portfolio_token ON public.student_portfolio_settings(share_token);

-- Enable RLS on all Phase K tables
ALTER TABLE public.student_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_portfolio_settings ENABLE ROW LEVEL SECURITY;

-- 1. Student Projects Policies
CREATE POLICY "Students can view own projects"
  ON public.student_projects FOR SELECT
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can insert own projects"
  ON public.student_projects FOR INSERT
  TO authenticated
  WITH CHECK (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can update own projects"
  ON public.student_projects FOR UPDATE
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can delete own projects"
  ON public.student_projects FOR DELETE
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- 2. Student Achievements Policies
CREATE POLICY "Students can view own achievements"
  ON public.student_achievements FOR SELECT
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can insert own achievements"
  ON public.student_achievements FOR INSERT
  TO authenticated
  WITH CHECK (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can update own achievements"
  ON public.student_achievements FOR UPDATE
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can delete own achievements"
  ON public.student_achievements FOR DELETE
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- 3. Student Documents Policies
CREATE POLICY "Students can view own documents"
  ON public.student_documents FOR SELECT
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can insert own documents"
  ON public.student_documents FOR INSERT
  TO authenticated
  WITH CHECK (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can update own documents"
  ON public.student_documents FOR UPDATE
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Students can delete own documents"
  ON public.student_documents FOR DELETE
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- 4. Portfolio Settings Policies
CREATE POLICY "Students can view own settings"
  ON public.student_portfolio_settings FOR SELECT
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Public can view active shareable settings by token"
  ON public.student_portfolio_settings FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE POLICY "Students can manage own settings"
  ON public.student_portfolio_settings FOR ALL
  TO authenticated
  USING (student_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- 5. Set up private storage bucket for student documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'student-documents',
  'student-documents',
  false,
  10485760, -- 10 MB limit
  ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'text/plain']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'text/plain']::text[];

-- Storage Policies: authenticated student can only access student-documents/{profile_id}/*
DROP POLICY IF EXISTS "student_upload_own_documents" ON storage.objects;
CREATE POLICY "student_upload_own_documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'student-documents' AND
  (storage.foldername(name))[1] = public.get_auth_profile_id()::text
);

DROP POLICY IF EXISTS "student_read_own_documents" ON storage.objects;
CREATE POLICY "student_read_own_documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'student-documents' AND
  (storage.foldername(name))[1] = public.get_auth_profile_id()::text
);

DROP POLICY IF EXISTS "student_delete_own_documents" ON storage.objects;
CREATE POLICY "student_delete_own_documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'student-documents' AND
  (storage.foldername(name))[1] = public.get_auth_profile_id()::text
);

-- ==============================================================================
-- AYUSH SkillBridge - Phase 6: DeepSeek AI Intelligence & Analysis Results
-- Migration: 20260829000012_ai_intelligence.sql
-- ==============================================================================

-- 1. Create ai_analysis_results table for caching, usage tracking, and auditability
CREATE TABLE IF NOT EXISTS public.ai_analysis_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'deepseek',
  model TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  input_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
  output_json JSONB,
  error_code TEXT,
  token_usage JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Indexes for efficient caching and daily rate limiting queries
CREATE INDEX IF NOT EXISTS idx_ai_analysis_cache_lookup
ON public.ai_analysis_results (feature, provider, model, prompt_version, input_hash)
WHERE status = 'success';

CREATE INDEX IF NOT EXISTS idx_ai_analysis_user_rate_limit
ON public.ai_analysis_results (user_id, feature, created_at);

-- 3. Enable Row Level Security
ALTER TABLE public.ai_analysis_results ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
-- Authenticated users can select own AI analysis results
DROP POLICY IF EXISTS "ai_analysis_select_own" ON public.ai_analysis_results;
CREATE POLICY "ai_analysis_select_own"
ON public.ai_analysis_results
FOR SELECT
TO authenticated
USING (
  user_id = public.get_auth_profile_id()
);

-- Authenticated users can insert own AI analysis results
DROP POLICY IF EXISTS "ai_analysis_insert_own" ON public.ai_analysis_results;
CREATE POLICY "ai_analysis_insert_own"
ON public.ai_analysis_results
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = public.get_auth_profile_id()
);

-- Admins have full access to audit AI operations
DROP POLICY IF EXISTS "ai_analysis_admin_all" ON public.ai_analysis_results;
CREATE POLICY "ai_analysis_admin_all"
ON public.ai_analysis_results
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE auth_user_id = auth.uid()
      AND role = 'admin'
  )
);

-- 5. Set up private storage bucket for student resumes
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resumes',
  'resumes',
  false,
  5242880, -- 5 MB
  ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']::text[];

-- Storage policies for private resumes bucket
-- Allow authenticated student to upload only to their own folder: resumes/{profile_id}/*
DROP POLICY IF EXISTS "student_upload_own_resume" ON storage.objects;
CREATE POLICY "student_upload_own_resume"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = public.get_auth_profile_id()::text
);

-- Allow authenticated student to read only their own resume
DROP POLICY IF EXISTS "student_read_own_resume" ON storage.objects;
CREATE POLICY "student_read_own_resume"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = public.get_auth_profile_id()::text
);

-- Allow authenticated student to delete only their own resume
DROP POLICY IF EXISTS "student_delete_own_resume" ON storage.objects;
CREATE POLICY "student_delete_own_resume"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'resumes' AND
  (storage.foldername(name))[1] = public.get_auth_profile_id()::text
);

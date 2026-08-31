-- ==============================================================================
-- AYUSH SkillBridge: Grant Interview Table Permissions & Fix RLS Helpers
-- ==============================================================================

-- 1. Table-level Permissions for Adaptive AI Interview Tables
GRANT USAGE ON SCHEMA public TO authenticated, anon;

GRANT ALL ON public.interviews TO authenticated;
GRANT ALL ON public.interview_questions TO authenticated;
GRANT ALL ON public.interview_answers TO authenticated;
GRANT ALL ON public.interview_evaluations TO authenticated;
GRANT ALL ON public.interview_reports TO authenticated;

GRANT SELECT ON public.interviews TO anon;
GRANT SELECT ON public.interview_questions TO anon;
GRANT SELECT ON public.interview_answers TO anon;
GRANT SELECT ON public.interview_evaluations TO anon;
GRANT SELECT ON public.interview_reports TO anon;

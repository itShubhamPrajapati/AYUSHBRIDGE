-- ==============================================================================
-- AYUSH SkillBridge: Grant Opportunity Table Permissions for Industry Recruiters
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;

-- Grant full table permissions to authenticated role (CRUD governed strictly by RLS)
GRANT ALL ON public.opportunities TO authenticated;
GRANT ALL ON public.opportunity_skills TO authenticated;
GRANT ALL ON public.opportunity_eligibility_rules TO authenticated;
GRANT ALL ON public.student_applications TO authenticated;

-- Grant read-only access to anon for public opportunity catalog
GRANT SELECT ON public.opportunities TO anon;
GRANT SELECT ON public.opportunity_skills TO anon;
GRANT SELECT ON public.opportunity_eligibility_rules TO anon;

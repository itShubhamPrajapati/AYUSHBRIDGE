-- ==============================================================================
-- AYUSH SkillBridge - Phase 5 Migration 009: Industry Opportunity & Matching Engine Schema
-- SIH26044: Opportunities, Opportunity Skills, Eligibility Rules & RLS
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. ENUMS
-- ------------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'opportunity_type') THEN
    CREATE TYPE opportunity_type AS ENUM (
      'internship',
      'apprenticeship',
      'entry_level_job',
      'project',
      'mentorship',
      'workshop'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'opportunity_status') THEN
    CREATE TYPE opportunity_status AS ENUM (
      'draft',
      'published',
      'closed',
      'archived'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'work_mode') THEN
    CREATE TYPE work_mode AS ENUM (
      'remote',
      'on_site',
      'hybrid'
    );
  END IF;
END;
$$;

-- ------------------------------------------------------------------------------
-- 2. OPPORTUNITIES TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  industry_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  opportunity_type opportunity_type NOT NULL DEFAULT 'internship',
  domain TEXT NOT NULL,
  location TEXT NOT NULL,
  work_mode work_mode NOT NULL DEFAULT 'on_site',
  duration TEXT NOT NULL,
  stipend TEXT,
  application_email TEXT,
  application_url TEXT,
  deadline TIMESTAMPTZ,
  status opportunity_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. OPPORTUNITY SKILLS TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.opportunity_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE RESTRICT,
  importance INTEGER NOT NULL DEFAULT 50 CHECK (importance >= 1 AND importance <= 100),
  is_mandatory BOOLEAN NOT NULL DEFAULT FALSE,
  minimum_level skill_level NOT NULL DEFAULT 'beginner',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_opportunity_skill UNIQUE (opportunity_id, skill_id)
);

-- ------------------------------------------------------------------------------
-- 4. OPPORTUNITY ELIGIBILITY RULES TABLE
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.opportunity_eligibility_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  minimum_cgpa NUMERIC(4,2),
  allowed_degrees JSONB NOT NULL DEFAULT '[]'::JSONB,
  graduation_year_min INTEGER,
  graduation_year_max INTEGER,
  allowed_work_modes JSONB NOT NULL DEFAULT '[]'::JSONB,
  location_requirement TEXT,
  requires_verified_profile BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_opportunity_eligibility UNIQUE (opportunity_id)
);

-- ------------------------------------------------------------------------------
-- 5. INDEXES
-- ------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_opportunities_industry_profile ON public.opportunities(industry_profile_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_status ON public.opportunities(status);
CREATE INDEX IF NOT EXISTS idx_opportunities_deadline ON public.opportunities(deadline);
CREATE INDEX IF NOT EXISTS idx_opportunity_skills_opportunity ON public.opportunity_skills(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_opportunity_skills_skill ON public.opportunity_skills(skill_id);

-- ------------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_eligibility_rules ENABLE ROW LEVEL SECURITY;

-- Opportunities Policies
DROP POLICY IF EXISTS opportunities_select_published ON public.opportunities;
CREATE POLICY opportunities_select_published ON public.opportunities
  FOR SELECT TO authenticated
  USING (
    status = 'published'
    OR industry_profile_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS opportunities_insert_industry ON public.opportunities;
CREATE POLICY opportunities_insert_industry ON public.opportunities
  FOR INSERT TO authenticated
  WITH CHECK (
    industry_profile_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'industry'
    )
  );

DROP POLICY IF EXISTS opportunities_update_industry_owner ON public.opportunities;
CREATE POLICY opportunities_update_industry_owner ON public.opportunities
  FOR UPDATE TO authenticated
  USING (
    industry_profile_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'industry'
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS opportunities_delete_industry_owner ON public.opportunities;
CREATE POLICY opportunities_delete_industry_owner ON public.opportunities
  FOR DELETE TO authenticated
  USING (
    industry_profile_id IN (
      SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'industry'
    )
    AND status = 'draft'
  );

-- Opportunity Skills Policies
DROP POLICY IF EXISTS opportunity_skills_select ON public.opportunity_skills;
CREATE POLICY opportunity_skills_select ON public.opportunity_skills
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.opportunities o
      WHERE o.id = opportunity_skills.opportunity_id
      AND (
        o.status = 'published'
        OR o.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
      )
    )
  );

DROP POLICY IF EXISTS opportunity_skills_all_industry_owner ON public.opportunity_skills;
CREATE POLICY opportunity_skills_all_industry_owner ON public.opportunity_skills
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.opportunities o
      WHERE o.id = opportunity_skills.opportunity_id
      AND o.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'industry')
    )
  );

-- Opportunity Eligibility Rules Policies
DROP POLICY IF EXISTS opportunity_eligibility_select ON public.opportunity_eligibility_rules;
CREATE POLICY opportunity_eligibility_select ON public.opportunity_eligibility_rules
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.opportunities o
      WHERE o.id = opportunity_eligibility_rules.opportunity_id
      AND (
        o.status = 'published'
        OR o.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
      )
    )
  );

DROP POLICY IF EXISTS opportunity_eligibility_all_industry_owner ON public.opportunity_eligibility_rules;
CREATE POLICY opportunity_eligibility_all_industry_owner ON public.opportunity_eligibility_rules
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.opportunities o
      WHERE o.id = opportunity_eligibility_rules.opportunity_id
      AND o.industry_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'industry')
    )
  );

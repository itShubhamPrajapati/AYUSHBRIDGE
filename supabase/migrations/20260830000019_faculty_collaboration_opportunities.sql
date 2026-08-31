-- Migration: 20260830000019_faculty_collaboration_opportunities.sql
-- Description: Phase J — Academician Opportunities & Academia–Industry Collaboration Layer

-- 1. Collaboration Opportunities Table
CREATE TABLE IF NOT EXISTS public.collaboration_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  organizer_institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
  organizer_type TEXT NOT NULL CHECK (organizer_type IN ('industry', 'institution')),
  organization_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  collaboration_type TEXT NOT NULL CHECK (
    collaboration_type IN (
      'faculty_internship',
      'industrial_training',
      'fdp',
      'consultancy',
      'research_collaboration',
      'mentorship',
      'workshop',
      'guest_lecture',
      'innovation_challenge',
      'live_industry_project'
    )
  ),
  domain TEXT NOT NULL,
  delivery_mode TEXT NOT NULL CHECK (delivery_mode IN ('online', 'on_site', 'hybrid')),
  duration TEXT NOT NULL,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  registration_deadline TIMESTAMPTZ,
  capacity INTEGER NOT NULL DEFAULT 10,
  eligibility_description TEXT,
  required_qualification TEXT,
  required_department TEXT,
  min_experience_years INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed', 'completed', 'cancelled')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Collaboration Opportunity Skills Table
CREATE TABLE IF NOT EXISTS public.collaboration_opportunity_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES public.collaboration_opportunities(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE RESTRICT,
  minimum_level TEXT NOT NULL DEFAULT 'intermediate' CHECK (minimum_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  importance INTEGER NOT NULL DEFAULT 3 CHECK (importance BETWEEN 1 AND 5),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(opportunity_id, skill_id)
);

-- 3. Faculty Collaboration Applications Table
CREATE TABLE IF NOT EXISTS public.faculty_collaboration_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES public.collaboration_opportunities(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (
    status IN ('interested', 'applied', 'under_review', 'shortlisted', 'accepted', 'rejected', 'withdrawn', 'completed')
  ),
  cover_note TEXT,
  experience_years INTEGER,
  specialization TEXT,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(faculty_id, opportunity_id)
);

-- 4. Collaboration Participation Table
CREATE TABLE IF NOT EXISTS public.collaboration_participation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.faculty_collaboration_applications(id) ON DELETE CASCADE UNIQUE,
  opportunity_id UUID NOT NULL REFERENCES public.collaboration_opportunities(id) ON DELETE CASCADE,
  faculty_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  participation_status TEXT NOT NULL DEFAULT 'confirmed' CHECK (
    participation_status IN ('confirmed', 'in_progress', 'completed', 'cancelled')
  ),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  outcome TEXT,
  outcome_reference TEXT,
  organizer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for high-performance lookups
CREATE INDEX IF NOT EXISTS idx_collab_opp_organizer ON public.collaboration_opportunities(organizer_profile_id);
CREATE INDEX IF NOT EXISTS idx_collab_opp_status ON public.collaboration_opportunities(status, is_published);
CREATE INDEX IF NOT EXISTS idx_collab_opp_type ON public.collaboration_opportunities(collaboration_type);
CREATE INDEX IF NOT EXISTS idx_collab_app_faculty ON public.faculty_collaboration_applications(faculty_id);
CREATE INDEX IF NOT EXISTS idx_collab_app_opp ON public.faculty_collaboration_applications(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_collab_part_faculty ON public.collaboration_participation(faculty_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.collaboration_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_opportunity_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_collaboration_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_participation ENABLE ROW LEVEL SECURITY;

-- Collaboration Opportunities RLS:
-- 1. Anyone authenticated can read published opportunities.
-- 2. Organizers can read their own draft/closed/completed opportunities.
CREATE POLICY "Public/Faculty can view published collaboration opportunities"
  ON public.collaboration_opportunities FOR SELECT
  TO authenticated
  USING (is_published = true OR organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Organizers can create collaboration opportunities"
  ON public.collaboration_opportunities FOR INSERT
  TO authenticated
  WITH CHECK (organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Organizers can update own collaboration opportunities"
  ON public.collaboration_opportunities FOR UPDATE
  TO authenticated
  USING (organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

-- Skills RLS
CREATE POLICY "Anyone can view collaboration opportunity skills"
  ON public.collaboration_opportunity_skills FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Organizers can manage skills for their opportunities"
  ON public.collaboration_opportunity_skills FOR ALL
  TO authenticated
  USING (
    opportunity_id IN (
      SELECT id FROM public.collaboration_opportunities
      WHERE organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    )
  );

-- Applications RLS
CREATE POLICY "Faculty can view and create their own applications"
  ON public.faculty_collaboration_applications FOR SELECT
  TO authenticated
  USING (
    faculty_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    OR opportunity_id IN (
      SELECT id FROM public.collaboration_opportunities
      WHERE organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    )
  );

CREATE POLICY "Faculty can create own applications"
  ON public.faculty_collaboration_applications FOR INSERT
  TO authenticated
  WITH CHECK (faculty_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()));

CREATE POLICY "Faculty and Organizers can update relevant applications"
  ON public.faculty_collaboration_applications FOR UPDATE
  TO authenticated
  USING (
    faculty_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    OR opportunity_id IN (
      SELECT id FROM public.collaboration_opportunities
      WHERE organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    )
  );

-- Participation RLS
CREATE POLICY "Faculty and Organizers can view participation records"
  ON public.collaboration_participation FOR SELECT
  TO authenticated
  USING (
    faculty_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    OR opportunity_id IN (
      SELECT id FROM public.collaboration_opportunities
      WHERE organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    )
  );

CREATE POLICY "Organizers can manage participation records"
  ON public.collaboration_participation FOR ALL
  TO authenticated
  USING (
    opportunity_id IN (
      SELECT id FROM public.collaboration_opportunities
      WHERE organizer_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    )
  );

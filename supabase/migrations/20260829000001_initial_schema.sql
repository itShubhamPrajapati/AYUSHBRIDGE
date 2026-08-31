-- ==============================================================================
-- AYUSH SkillBridge - Phase 2 Migration 001: Initial Schema
-- SIH26044: Academia-Industry Collaboration for Skill Mapping & Placements
-- ==============================================================================

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. ENUMS
-- ------------------------------------------------------------------------------

-- Controlled Platform Roles
CREATE TYPE app_role AS ENUM (
  'student',
  'industry',
  'faculty',
  'institution',
  'admin'
);

-- Skill Taxonomy Classification
CREATE TYPE skill_type AS ENUM (
  'core_domain',
  'clinical',
  'technical',
  'research',
  'soft_skill',
  'regulatory'
);

-- Controlled Competency / Skill Levels
CREATE TYPE skill_level AS ENUM (
  'beginner',
  'intermediate',
  'advanced',
  'expert'
);

-- Proof-of-Skill Evidence Types
CREATE TYPE evidence_type AS ENUM (
  'assessment',
  'project',
  'certificate',
  'challenge',
  'interview',
  'mentor'
);

-- Evidence Verification Statuses
CREATE TYPE verification_status AS ENUM (
  'pending',
  'verified',
  'rejected'
);

-- Institution Types
CREATE TYPE institution_type AS ENUM (
  'ayurveda_college',
  'yoga_institute',
  'unani_college',
  'siddha_college',
  'homoeopathy_college',
  'university',
  'research_center'
);

-- ------------------------------------------------------------------------------
-- 2. REUSABLE UTILITIES & TRIGGER FUNCTIONS
-- ------------------------------------------------------------------------------

-- Generic updated_at timestamp refresher
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 3. IDENTITY & ORGANIZATIONS
-- ------------------------------------------------------------------------------

-- Institutions (Academic & Research Entities)
CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  short_name TEXT,
  type institution_type NOT NULL DEFAULT 'university',
  location TEXT NOT NULL,
  website_url TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_institution_name_non_empty CHECK (LENGTH(TRIM(name)) > 0)
);

-- Departments within Institutions
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_dept_name_non_empty CHECK (LENGTH(TRIM(name)) > 0),
  CONSTRAINT uq_dept_institution_code UNIQUE (institution_id, code)
);

-- User Profiles (Linked directly to Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL UNIQUE,
  role app_role NOT NULL DEFAULT 'student',
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  bio TEXT,
  institution_id UUID REFERENCES institutions(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_profile_name_non_empty CHECK (LENGTH(TRIM(full_name)) > 0)
);

-- ------------------------------------------------------------------------------
-- 4. SKILL TAXONOMY
-- ------------------------------------------------------------------------------

-- High-level Skill Categories
CREATE TABLE skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_category_name_non_empty CHECK (LENGTH(TRIM(name)) > 0),
  CONSTRAINT chk_category_slug_non_empty CHECK (LENGTH(TRIM(slug)) > 0)
);

-- Canonical Skills
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES skill_categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  skill_type skill_type NOT NULL DEFAULT 'core_domain',
  aliases JSONB NOT NULL DEFAULT '[]'::JSONB,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_skill_name_non_empty CHECK (LENGTH(TRIM(name)) > 0),
  CONSTRAINT chk_skill_slug_non_empty CHECK (LENGTH(TRIM(slug)) > 0)
);

-- Standardized Career Roles in AYUSH & Healthcare Industry
CREATE TABLE career_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  domain TEXT NOT NULL DEFAULT 'AYUSH',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_career_role_name_non_empty CHECK (LENGTH(TRIM(name)) > 0),
  CONSTRAINT chk_career_role_slug_non_empty CHECK (LENGTH(TRIM(slug)) > 0)
);

-- Canonical Required Skills per Career Role (Powers Matching Engine)
CREATE TABLE role_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  importance INTEGER NOT NULL DEFAULT 50,
  is_mandatory BOOLEAN NOT NULL DEFAULT FALSE,
  minimum_level skill_level NOT NULL DEFAULT 'intermediate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_role_skill UNIQUE (role_id, skill_id),
  CONSTRAINT chk_importance_range CHECK (importance >= 1 AND importance <= 100)
);

-- ------------------------------------------------------------------------------
-- 5. STUDENT SKILL FOUNDATION & PROOF-OF-SKILL EVIDENCE
-- ------------------------------------------------------------------------------

-- Student Computed & Declared Competencies
CREATE TABLE student_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  level skill_level NOT NULL DEFAULT 'beginner',
  confidence_score INTEGER NOT NULL DEFAULT 0,
  freshness_score INTEGER NOT NULL DEFAULT 100,
  industry_relevance_score INTEGER NOT NULL DEFAULT 50,
  self_declared BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_skill UNIQUE (student_id, skill_id),
  CONSTRAINT chk_confidence_score_range CHECK (confidence_score >= 0 AND confidence_score <= 100),
  CONSTRAINT chk_freshness_score_range CHECK (freshness_score >= 0 AND freshness_score <= 100),
  CONSTRAINT chk_industry_relevance_score_range CHECK (industry_relevance_score >= 0 AND industry_relevance_score <= 100)
);

-- Proof-of-Skill Evidence Records
CREATE TABLE skill_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  evidence_type evidence_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  source_reference TEXT,
  verification_status verification_status NOT NULL DEFAULT 'pending',
  confidence_score INTEGER NOT NULL DEFAULT 50,
  evidence_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_evidence_title_non_empty CHECK (LENGTH(TRIM(title)) > 0),
  CONSTRAINT chk_evidence_confidence_score_range CHECK (confidence_score >= 0 AND confidence_score <= 100)
);

-- ------------------------------------------------------------------------------
-- 6. INDEXES
-- ------------------------------------------------------------------------------

-- Identity Indexes
CREATE INDEX idx_profiles_auth_user_id ON profiles(auth_user_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_institution_id ON profiles(institution_id);
CREATE INDEX idx_profiles_department_id ON profiles(department_id);

-- Organization Indexes
CREATE INDEX idx_departments_institution_id ON departments(institution_id);

-- Skill Taxonomy Indexes
CREATE INDEX idx_skills_category_id ON skills(category_id);
CREATE INDEX idx_skills_slug ON skills(slug);
CREATE INDEX idx_skills_is_active ON skills(is_active);
CREATE INDEX idx_career_roles_slug ON career_roles(slug);
CREATE INDEX idx_role_skills_role_id ON role_skills(role_id);
CREATE INDEX idx_role_skills_skill_id ON role_skills(skill_id);

-- Student Skills & Evidence Indexes
CREATE INDEX idx_student_skills_student_id ON student_skills(student_id);
CREATE INDEX idx_student_skills_skill_id ON student_skills(skill_id);
CREATE INDEX idx_skill_evidence_student_id ON skill_evidence(student_id);
CREATE INDEX idx_skill_evidence_skill_id ON skill_evidence(skill_id);
CREATE INDEX idx_skill_evidence_verification_status ON skill_evidence(verification_status);

-- ------------------------------------------------------------------------------
-- 7. TIMESTAMPS TRIGGERS
-- ------------------------------------------------------------------------------

CREATE TRIGGER trg_institutions_updated_at
  BEFORE UPDATE ON institutions
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_departments_updated_at
  BEFORE UPDATE ON departments
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_skill_categories_updated_at
  BEFORE UPDATE ON skill_categories
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON skills
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_career_roles_updated_at
  BEFORE UPDATE ON career_roles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_student_skills_updated_at
  BEFORE UPDATE ON student_skills
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER trg_skill_evidence_updated_at
  BEFORE UPDATE ON skill_evidence
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

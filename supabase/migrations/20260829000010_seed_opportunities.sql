-- ==============================================================================
-- AYUSH SkillBridge - Phase 5 Migration 010: Seed AYUSH Industry Opportunities
-- SIH26044: Real AYUSH Industry Roles, Required Competencies & Eligibility Rules
-- ==============================================================================

-- 1. Ensure an Industry Demo Profile exists for seeding
INSERT INTO public.profiles (
  id,
  auth_user_id,
  role,
  full_name,
  is_active,
  created_at,
  updated_at
) VALUES (
  '55555555-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000005',
  'industry',
  'CCRAS & Dabur Research Consortium',
  TRUE,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 2. Seed Opportunities
-- ------------------------------------------------------------------------------
-- Opportunity 1: Ayurvedic Clinical Research Fellow (GCP & Clinical Protocol)
-- ------------------------------------------------------------------------------
INSERT INTO public.opportunities (
  id,
  industry_profile_id,
  title,
  description,
  opportunity_type,
  domain,
  location,
  work_mode,
  duration,
  stipend,
  application_email,
  application_url,
  deadline,
  status,
  created_at,
  updated_at
) VALUES (
  '99999999-0000-0000-0000-000000000001',
  '55555555-0000-0000-0000-000000000001',
  'Ayurvedic Clinical Research Fellow',
  'Lead multi-centric clinical trial monitoring and trial protocol compliance for evidence-based Ayurvedic formulations under Good Clinical Practice (GCP) and AYUSH clinical standards.',
  'internship',
  'Ayurveda Clinical Research',
  'New Delhi, Delhi',
  'on_site',
  '6 months',
  '₹28,000 / month',
  'clinical-careers@ccras-consortium.org',
  'https://ccras.nic.in/careers',
  NOW() + INTERVAL '60 days',
  'published',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Skills for Opportunity 1
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('99999999-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000005', 95, TRUE, 'advanced'), -- GCP Clinical Trials
  ('99999999-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000008', 85, TRUE, 'intermediate'), -- Regulatory Compliance
  ('99999999-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000006', 70, FALSE, 'intermediate') -- EHR Documentation
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

-- Eligibility for Opportunity 1
INSERT INTO public.opportunity_eligibility_rules (
  opportunity_id,
  minimum_cgpa,
  allowed_degrees,
  graduation_year_min,
  graduation_year_max,
  allowed_work_modes,
  location_requirement,
  requires_verified_profile
) VALUES (
  '99999999-0000-0000-0000-000000000001',
  6.50,
  '["BAMS", "MD (Ayu)", "B.Pharm (Ayu)"]'::JSONB,
  2023,
  2027,
  '["on_site", "hybrid"]'::JSONB,
  'Delhi NCR or willing to relocate',
  TRUE
) ON CONFLICT (opportunity_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- Opportunity 2: Herbal Formulation & Standardization Scientist Trainee
-- ------------------------------------------------------------------------------
INSERT INTO public.opportunities (
  id,
  industry_profile_id,
  title,
  description,
  opportunity_type,
  domain,
  location,
  work_mode,
  duration,
  stipend,
  application_email,
  application_url,
  deadline,
  status,
  created_at,
  updated_at
) VALUES (
  '99999999-0000-0000-0000-000000000002',
  '55555555-0000-0000-0000-000000000001',
  'Herbal Formulation & Standardization Scientist Trainee',
  'Perform raw herb authentication, physicochemical quality benchmarking, and HPLC/HPTLC fingerprinting in our GMP-certified AYUSH research facility.',
  'apprenticeship',
  'Herbal Drug Formulation',
  'Ghaziabad, Uttar Pradesh',
  'hybrid',
  '12 months',
  '₹24,000 / month',
  'rd-talent@dabur-consortium.in',
  'https://dabur.com/ayush-research',
  NOW() + INTERVAL '45 days',
  'published',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Skills for Opportunity 2
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('99999999-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000003', 95, TRUE, 'intermediate'), -- Herbal Formulation
  ('99999999-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000007', 90, TRUE, 'intermediate'), -- Phytochemical Extraction
  ('99999999-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000008', 75, FALSE, 'beginner') -- Pharmacovigilance
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

-- Eligibility for Opportunity 2
INSERT INTO public.opportunity_eligibility_rules (
  opportunity_id,
  minimum_cgpa,
  allowed_degrees,
  graduation_year_min,
  graduation_year_max,
  allowed_work_modes,
  location_requirement,
  requires_verified_profile
) VALUES (
  '99999999-0000-0000-0000-000000000002',
  6.00,
  '["BAMS", "B.Pharm (Ayu)", "M.Pharm (Ayu)", "BSc Botany"]'::JSONB,
  2022,
  2026,
  '["hybrid", "on_site"]'::JSONB,
  'Ghaziabad / NCR',
  TRUE
) ON CONFLICT (opportunity_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- Opportunity 3: AYUSH Health Informatics & Digital Health Associate
-- ------------------------------------------------------------------------------
INSERT INTO public.opportunities (
  id,
  industry_profile_id,
  title,
  description,
  opportunity_type,
  domain,
  location,
  work_mode,
  duration,
  stipend,
  application_email,
  application_url,
  deadline,
  status,
  created_at,
  updated_at
) VALUES (
  '99999999-0000-0000-0000-000000000003',
  '55555555-0000-0000-0000-000000000001',
  'AYUSH Health Informatics & Digital Health Associate',
  'Digitize clinical workflows, implement NAMASTE portal terminologies, and structure EHR records compliant with ABDM and AYUSH Grid standards.',
  'entry_level_job',
  'AYUSH Health Informatics',
  'Remote',
  'remote',
  'Full-Time',
  '₹35,000 / month',
  'careers@ayushgrid-informatics.gov.in',
  'https://ayushgrid.gov.in/careers',
  NOW() + INTERVAL '90 days',
  'published',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Skills for Opportunity 3
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('99999999-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000006', 95, TRUE, 'advanced'), -- EHR Documentation
  ('99999999-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000005', 70, FALSE, 'intermediate'), -- GCP
  ('99999999-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000008', 80, TRUE, 'intermediate') -- Regulatory Compliance
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

-- Eligibility for Opportunity 3
INSERT INTO public.opportunity_eligibility_rules (
  opportunity_id,
  minimum_cgpa,
  allowed_degrees,
  graduation_year_min,
  graduation_year_max,
  allowed_work_modes,
  location_requirement,
  requires_verified_profile
) VALUES (
  '99999999-0000-0000-0000-000000000003',
  7.00,
  '["BAMS", "BHMS", "BUMS", "Health Informatics", "B.Tech Biotech"]'::JSONB,
  2021,
  2026,
  '["remote"]'::JSONB,
  'All India (Remote)',
  TRUE
) ON CONFLICT (opportunity_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- Opportunity 4: Panchakarma Clinical Practice & Wellness Associate
-- ------------------------------------------------------------------------------
INSERT INTO public.opportunities (
  id,
  industry_profile_id,
  title,
  description,
  opportunity_type,
  domain,
  location,
  work_mode,
  duration,
  stipend,
  application_email,
  application_url,
  deadline,
  status,
  created_at,
  updated_at
) VALUES (
  '99999999-0000-0000-0000-000000000004',
  '55555555-0000-0000-0000-000000000001',
  'Panchakarma Clinical Practice & Wellness Associate',
  'Supervise Snehana, Swedana, Vamana, and Virechana protocols, assess patient Prakriti, and guide personalized dietetic regimens in integrative care hospital.',
  'internship',
  'Clinical Ayurveda',
  'Haridwar, Uttarakhand',
  'on_site',
  '6 months',
  '₹22,000 / month',
  'wellness-careers@patanjali-consortium.org',
  'https://patanjaliayurved.org/careers',
  NOW() + INTERVAL '30 days',
  'published',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Skills for Opportunity 4
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('99999999-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000002', 95, TRUE, 'advanced'), -- Panchakarma
  ('99999999-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001', 90, TRUE, 'intermediate'), -- Nadi Pariksha
  ('99999999-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000004', 85, FALSE, 'intermediate') -- Prakriti Assessment
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

-- Eligibility for Opportunity 4
INSERT INTO public.opportunity_eligibility_rules (
  opportunity_id,
  minimum_cgpa,
  allowed_degrees,
  graduation_year_min,
  graduation_year_max,
  allowed_work_modes,
  location_requirement,
  requires_verified_profile
) VALUES (
  '99999999-0000-0000-0000-000000000004',
  6.00,
  '["BAMS", "MD (Ayu)"]'::JSONB,
  2023,
  2026,
  '["on_site"]'::JSONB,
  'Haridwar / Uttarakhand',
  TRUE
) ON CONFLICT (opportunity_id) DO NOTHING;

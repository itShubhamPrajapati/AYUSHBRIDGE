-- ==============================================================================
-- AYUSH SkillBridge - Phase 2 Migration 003: Seed Reference Taxonomy Data
-- SIH26044: Academia-Industry Collaboration for Skill Mapping & Placements
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. REFERENCE SKILL CATEGORIES
-- ------------------------------------------------------------------------------

INSERT INTO skill_categories (id, name, slug, description) VALUES
  ('11111111-0000-0000-0000-000000000001', 'Clinical & Diagnostic Procedures', 'clinical-diagnostics', 'Traditional AYUSH clinical diagnostic techniques, pulse examination, and symptom assessment.'),
  ('11111111-0000-0000-0000-000000000002', 'Herbal Formulation & Pharmacology', 'herbal-pharmacology', 'Pharmacognosy, medicinal plant extraction, standardization, and classical formulations.'),
  ('11111111-0000-0000-0000-000000000003', 'Evidence-Based Research & Trials', 'research-trials', 'Clinical trial design, systematic literature reviews, protocol writing, and scientific data synthesis.'),
  ('11111111-0000-0000-0000-000000000004', 'Quality Standards & Regulatory Compliance', 'quality-regulatory', 'WHO-GMP guidelines, Pharmacopoeial standards, AYUSH ministry regulations, and safety testing.'),
  ('11111111-0000-0000-0000-000000000005', 'Digital Health & Clinical Informatics', 'digital-health', 'Healthcare data management, EHR/EMR documentation, tele-health platforms, and health analytics.'),
  ('11111111-0000-0000-0000-000000000006', 'Patient Counseling & Lifestyle Medicine', 'patient-counseling', 'Pathya-Apathya dietetics, wellness lifestyle planning, and holistic patient communication.')
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. CANONICAL REFERENCE SKILLS
-- ------------------------------------------------------------------------------

INSERT INTO skills (id, category_id, name, slug, description, skill_type, aliases) VALUES
  (
    '22222222-0000-0000-0000-000000000001',
    '11111111-0000-0000-0000-000000000001',
    'Panchakarma Protocol Administration',
    'panchakarma-protocol-administration',
    'Execution and monitoring of Purva, Pradhana, and Paschat Karma procedures in clinical settings.',
    'clinical',
    '["Panchakarma Procedures", "Ayurvedic Detox Protocols", "Snehana Swedana Vamana Virechana"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000002',
    '11111111-0000-0000-0000-000000000001',
    'Nadi Pariksha & Prakriti Diagnostic Assessment',
    'nadi-pariksha-prakriti-assessment',
    'Standardized pulse diagnosis, Dosha imbalance profiling, and constitutional assessment.',
    'clinical',
    '["Pulse Diagnosis", "Dosha Assessment", "Prakriti Evaluation"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000003',
    '11111111-0000-0000-0000-000000000002',
    'Herbal Drug Standardization & Pharmacognosy',
    'herbal-drug-standardization',
    'Macroscopic and microscopic analysis, moisture content, ash values, and extractive values determination.',
    'core_domain',
    '["Pharmacognosy", "Herbal Standardization", "Dravyaguna Analysis"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000004',
    '11111111-0000-0000-0000-000000000002',
    'Phytochemical Extraction & Chromatography',
    'phytochemical-extraction-chromatography',
    'TLC/HPTLC profiling, spectrophotometric quantification, and active marker identification.',
    'technical',
    '["HPTLC", "Phytochemistry", "Bioactive Compound Isolation"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000005',
    '11111111-0000-0000-0000-000000000003',
    'AYUSH Clinical Trial Protocol & GCP Compliance',
    'ayush-clinical-trial-protocol',
    'Designing randomized controlled trials, informed consent documentation, and Good Clinical Practice guidelines.',
    'research',
    '["Clinical Trials", "GCP Compliance", "ICMR Guidelines Traditional Medicine"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000006',
    '11111111-0000-0000-0000-000000000003',
    'Systematic Literature Review & Meta-Analysis',
    'systematic-literature-review',
    'Evidence synthesis from classical Samhitas and contemporary biomedical publications using PRISMA rubrics.',
    'research',
    '["Evidence Synthesis", "PRISMA Guidelines", "Medical Literature Mining"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000007',
    '11111111-0000-0000-0000-000000000004',
    'WHO-GMP & AYUSH Regulatory Compliance',
    'who-gmp-ayush-compliance',
    'Adherence to Schedule T of Drugs & Cosmetics Act, stability testing, and batch manufacturing records.',
    'regulatory',
    '["Schedule T Compliance", "AYUSH GMP", "Pharmacopoeia Compliance"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000008',
    '11111111-0000-0000-0000-000000000005',
    'Electronic Health Record (EHR) Documentation',
    'ehr-clinical-documentation',
    'Standardized structured clinical data entry, NAMASTE portal terminology, and ICD-11/TM2 coding.',
    'technical',
    '["EHR Entry", "NAMASTE Portal", "ICD-11 Traditional Medicine Module"]'::JSONB
  ),
  (
    '22222222-0000-0000-0000-000000000009',
    '11111111-0000-0000-0000-000000000006',
    'Ayurvedic Dietetics (Ahara & Pathya-Apathya)',
    'ayurvedic-dietetics-ahara',
    'Formulating individualized nutritional plans according to Agni, Ritu, and disease pathology.',
    'clinical',
    '["Ahara Planning", "Pathya Apathya", "Dietary Counseling"]'::JSONB
  )
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. INDUSTRY CAREER ROLES
-- ------------------------------------------------------------------------------

INSERT INTO career_roles (id, name, slug, description, domain) VALUES
  (
    '33333333-0000-0000-0000-000000000001',
    'Clinical Research & Trials Intern',
    'clinical-research-intern',
    'Supports clinical trial operations, investigator brochures, subject monitoring, and GCP compliance for AYUSH clinical studies.',
    'AYUSH Research'
  ),
  (
    '33333333-0000-0000-0000-000000000002',
    'Herbal Product R&D Intern',
    'herbal-product-rd-intern',
    'Assists in botanical raw material identification, extraction parameter optimization, and herbal formulation prototyping.',
    'AYUSH Industry & Manufacturing'
  ),
  (
    '33333333-0000-0000-0000-000000000003',
    'Quality Assurance & Regulatory Intern',
    'quality-regulatory-intern',
    'Conducts pharmacopoeial testing, stability study monitoring, and regulatory dossier preparation under Schedule T.',
    'Pharmaceutical & Quality'
  ),
  (
    '33333333-0000-0000-0000-000000000004',
    'Integrative Wellness & Clinic Operations Intern',
    'wellness-operations-intern',
    'Coordinates patient consultation pipelines, Panchakarma schedule management, and lifestyle counseling programs.',
    'Hospital & Clinical Practice'
  )
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. ROLE SKILLS MAPPINGS (Powers Matching Engine)
-- ------------------------------------------------------------------------------

-- Clinical Research Intern Skills
INSERT INTO role_skills (role_id, skill_id, importance, is_mandatory, minimum_level) VALUES
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000005', 95, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000006', 90, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000008', 75, FALSE, 'beginner')
ON CONFLICT (role_id, skill_id) DO NOTHING;

-- Herbal Product R&D Intern Skills
INSERT INTO role_skills (role_id, skill_id, importance, is_mandatory, minimum_level) VALUES
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000003', 95, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000004', 85, TRUE, 'beginner'),
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000007', 70, FALSE, 'beginner')
ON CONFLICT (role_id, skill_id) DO NOTHING;

-- Quality Assurance & Regulatory Intern Skills
INSERT INTO role_skills (role_id, skill_id, importance, is_mandatory, minimum_level) VALUES
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000007', 95, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000003', 85, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000004', 75, FALSE, 'beginner')
ON CONFLICT (role_id, skill_id) DO NOTHING;

-- Integrative Wellness Intern Skills
INSERT INTO role_skills (role_id, skill_id, importance, is_mandatory, minimum_level) VALUES
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001', 90, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000002', 85, TRUE, 'intermediate'),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000009', 80, FALSE, 'beginner'),
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000008', 65, FALSE, 'beginner')
ON CONFLICT (role_id, skill_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 5. REFERENCE DEMO INSTITUTIONS & DEPARTMENTS
-- ------------------------------------------------------------------------------

INSERT INTO institutions (id, name, short_name, type, location, website_url, is_verified) VALUES
  (
    '44444444-0000-0000-0000-000000000001',
    'All India Institute of Ayurveda',
    'AIIA',
    'ayurveda_college',
    'Sarita Vihar, New Delhi, India',
    'https://aiia.gov.in',
    TRUE
  ),
  (
    '44444444-0000-0000-0000-000000000002',
    'Morarji Desai National Institute of Yoga',
    'MDNIY',
    'yoga_institute',
    'Ashoka Road, New Delhi, India',
    'https://yogamdniy.nic.in',
    TRUE
  ),
  (
    '44444444-0000-0000-0000-000000000003',
    'National Institute of Unani Medicine',
    'NIUM',
    'unani_college',
    'Magadi Main Road, Bengaluru, Karnataka',
    'https://nium.in',
    TRUE
  ),
  (
    '44444444-0000-0000-0000-000000000004',
    'National Institute of Siddha',
    'NIS',
    'siddha_college',
    'Tambaram Sanatorium, Chennai, Tamil Nadu',
    'https://nischennai.org',
    TRUE
  ),
  (
    '44444444-0000-0000-0000-000000000005',
    'National Institute of Homoeopathy',
    'NIH',
    'homoeopathy_college',
    'Salt Lake, Kolkata, West Bengal',
    'https://nih.nic.in',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO departments (id, institution_id, name, code) VALUES
  ('55555555-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', 'Kayachikitsa (Internal Medicine)', 'AIIA-KC'),
  ('55555555-0000-0000-0000-000000000002', '44444444-0000-0000-0000-000000000001', 'Dravyaguna (Pharmacology)', 'AIIA-DG'),
  ('55555555-0000-0000-0000-000000000003', '44444444-0000-0000-0000-000000000001', 'Panchakarma (Detoxification Therapy)', 'AIIA-PK'),
  ('55555555-0000-0000-0000-000000000004', '44444444-0000-0000-0000-000000000001', 'Samhita & Siddhanta (Fundamental Principles)', 'AIIA-SS'),
  ('55555555-0000-0000-0000-000000000005', '44444444-0000-0000-0000-000000000002', 'Yoga Therapy & Applied Research', 'MDNIY-YT'),
  ('55555555-0000-0000-0000-000000000006', '44444444-0000-0000-0000-000000000003', 'Ilmul Advia (Unani Pharmacology)', 'NIUM-IA'),
  ('55555555-0000-0000-0000-000000000007', '44444444-0000-0000-0000-000000000004', 'Maruthuvam (Siddha Medicine)', 'NIS-MM'),
  ('55555555-0000-0000-0000-000000000008', '44444444-0000-0000-0000-000000000005', 'Materia Medica & Therapeutics', 'NIH-MM')
ON CONFLICT (id) DO NOTHING;

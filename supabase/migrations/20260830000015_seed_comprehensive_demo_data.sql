-- ==============================================================================
-- AYUSH SkillBridge - Phase 8 Migration 015: Comprehensive Deterministic Demo Dataset
-- SIH26044: Complete Multi-Role Dataset for Students, Industry, Faculty, Institutions & Admin
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SEED 5 CANONICAL INSTITUTIONS
-- ------------------------------------------------------------------------------
INSERT INTO public.institutions (id, name, short_name, type, location, website_url, is_verified, created_at, updated_at)
VALUES
  (
    '44444444-0000-0000-0000-000000000001',
    'All India Institute of Ayurveda',
    'AIIA',
    'ayurveda_college',
    'New Delhi, Delhi',
    'https://aiia.gov.in',
    TRUE,
    NOW() - INTERVAL '365 days',
    NOW()
  ),
  (
    '44444444-0000-0000-0000-000000000002',
    'Morarji Desai National Institute of Yoga',
    'MDNIY',
    'yoga_institute',
    'New Delhi, Delhi',
    'https://yogamdniy.nic.in',
    TRUE,
    NOW() - INTERVAL '365 days',
    NOW()
  ),
  (
    '44444444-0000-0000-0000-000000000003',
    'National Institute of Unani Medicine',
    'NIUM',
    'unani_college',
    'Bengaluru, Karnataka',
    'https://nium.in',
    TRUE,
    NOW() - INTERVAL '365 days',
    NOW()
  ),
  (
    '44444444-0000-0000-0000-000000000004',
    'National Institute of Siddha',
    'NIS',
    'siddha_college',
    'Chennai, Tamil Nadu',
    'https://nischennai.org',
    TRUE,
    NOW() - INTERVAL '365 days',
    NOW()
  ),
  (
    '44444444-0000-0000-0000-000000000005',
    'National Institute of Homoeopathy',
    'NIH',
    'homoeopathy_college',
    'Kolkata, West Bengal',
    'https://nih.nic.in',
    TRUE,
    NOW() - INTERVAL '365 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  type = EXCLUDED.type,
  location = EXCLUDED.location,
  website_url = EXCLUDED.website_url,
  is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 2. SEED DEPARTMENTS
-- ------------------------------------------------------------------------------
INSERT INTO public.departments (id, institution_id, name, code, created_at, updated_at)
VALUES
  ('55555555-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', 'Department of Panchakarma', 'PK-AIIA', NOW() - INTERVAL '300 days', NOW()),
  ('55555555-0000-0000-0000-000000000002', '44444444-0000-0000-0000-000000000001', 'Department of Dravyaguna & Pharmacology', 'DG-AIIA', NOW() - INTERVAL '300 days', NOW()),
  ('55555555-0000-0000-0000-000000000003', '44444444-0000-0000-0000-000000000002', 'Department of Yoga Therapy & Clinical Research', 'YT-MDNIY', NOW() - INTERVAL '300 days', NOW()),
  ('55555555-0000-0000-0000-000000000004', '44444444-0000-0000-0000-000000000003', 'Department of Ilmul Advia (Pharmacology)', 'IA-NIUM', NOW() - INTERVAL '300 days', NOW()),
  ('55555555-0000-0000-0000-000000000005', '44444444-0000-0000-0000-000000000004', 'Department of Maruthuvam (Medicine)', 'MM-NIS', NOW() - INTERVAL '300 days', NOW())
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  code = EXCLUDED.code,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 3. SEED 25 MULTI-ROLE PROFILES
-- ------------------------------------------------------------------------------

-- 3A. 5 Students
INSERT INTO public.profiles (id, auth_user_id, role, full_name, bio, institution_id, department_id, is_active, created_at, updated_at)
VALUES
  (
    '11111111-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'student',
    'Aarav Sharma',
    'Final year BAMS scholar specializing in Panchakarma therapy, clinical protocol execution, and standardized pulse diagnosis.',
    '44444444-0000-0000-0000-000000000001',
    '55555555-0000-0000-0000-000000000001',
    TRUE,
    NOW() - INTERVAL '180 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000002',
    'student',
    'Ananya Verma',
    'BAMS clinical student with foundational training in Panchakarma detox protocols and holistic patient assessment.',
    '44444444-0000-0000-0000-000000000001',
    '55555555-0000-0000-0000-000000000001',
    TRUE,
    NOW() - INTERVAL '150 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000003',
    'student',
    'Riya Patel',
    'BAMS graduate focusing on constitutional Nadi Pariksha analysis and Ayurvedic lifestyle consultations.',
    '44444444-0000-0000-0000-000000000001',
    '55555555-0000-0000-0000-000000000001',
    TRUE,
    NOW() - INTERVAL '120 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000004',
    'student',
    'Kabir Singh',
    'Homeopathic medical researcher with clinical trial experience and extensive standardized procedure training.',
    '44444444-0000-0000-0000-000000000005',
    NULL,
    TRUE,
    NOW() - INTERVAL '90 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000005',
    '00000000-0000-0000-0000-000000000005',
    'student',
    'Meera Nair',
    'First-year BAMS student exploring clinical training pathways and baseline assessment programs.',
    '44444444-0000-0000-0000-000000000001',
    '55555555-0000-0000-0000-000000000001',
    TRUE,
    NOW() - INTERVAL '30 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  bio = EXCLUDED.bio,
  role = EXCLUDED.role,
  institution_id = EXCLUDED.institution_id,
  department_id = EXCLUDED.department_id,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 3B. 5 Industry Users
INSERT INTO public.profiles (id, auth_user_id, role, full_name, bio, is_active, created_at, updated_at)
VALUES
  (
    '11111111-0000-0000-0000-000000000011',
    '00000000-0000-0000-0000-000000000011',
    'industry',
    'Dr. Rajeshwar Hegde (AIIA Clinical Director)',
    'Director of Clinical Trials & Research Partnerships at All India Institute of Ayurveda.',
    TRUE,
    NOW() - INTERVAL '200 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000012',
    '00000000-0000-0000-0000-000000000012',
    'industry',
    'Dr. Sunita Deshmukh (Dabur Research Foundation)',
    'Head of Phytochemistry & Herbal Drug Standardization at Dabur Research.',
    TRUE,
    NOW() - INTERVAL '190 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000013',
    '00000000-0000-0000-0000-000000000013',
    'industry',
    'Acharya Balkrishna (Patanjali Research Institute)',
    'Lead Scientific Coordinator for Integrative Clinical Trials and Diagnostic Protocols.',
    TRUE,
    NOW() - INTERVAL '180 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000014',
    '00000000-0000-0000-0000-000000000014',
    'industry',
    'Dr. Aslam Siddiqui (Hamdard Laboratories R&D)',
    'Principal Investigator for Unani Formulations and Clinical Documentation.',
    TRUE,
    NOW() - INTERVAL '170 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000015',
    '00000000-0000-0000-0000-000000000015',
    'industry',
    'Dr. K. Swaminathan (Santhigiri Healthcare)',
    'Director of Traditional Siddha Pharmacology & Clinical Practice.',
    TRUE,
    NOW() - INTERVAL '160 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  bio = EXCLUDED.bio,
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 3C. 5 Faculty Users
INSERT INTO public.profiles (id, auth_user_id, role, full_name, bio, institution_id, department_id, is_active, created_at, updated_at)
VALUES
  (
    '11111111-0000-0000-0000-000000000021',
    '00000000-0000-0000-0000-000000000021',
    'faculty',
    'Prof. K. Ramachandran (Ayurveda Clinical)',
    'Professor of Kayachikitsa & Panchakarma Therapy with 20+ years of academic research.',
    '44444444-0000-0000-0000-000000000001',
    '55555555-0000-0000-0000-000000000001',
    TRUE,
    NOW() - INTERVAL '250 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000022',
    '00000000-0000-0000-0000-000000000022',
    'faculty',
    'Dr. Vandana Joshi (Herbal Pharmacology)',
    'Associate Professor of Dravyaguna Vignana specializing in chromatographic standardization.',
    '44444444-0000-0000-0000-000000000001',
    '55555555-0000-0000-0000-000000000002',
    TRUE,
    NOW() - INTERVAL '240 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000023',
    '00000000-0000-0000-0000-000000000023',
    'faculty',
    'Dr. Ishwar Basavaraddi (Yoga Sciences)',
    'Senior Academician in Yoga Therapy, Physiological Assessment, and Evidence-Based Wellness.',
    '44444444-0000-0000-0000-000000000002',
    '55555555-0000-0000-0000-000000000003',
    TRUE,
    NOW() - INTERVAL '230 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000024',
    '00000000-0000-0000-0000-000000000024',
    'faculty',
    'Prof. Abdul Mannan (Unani Medicine)',
    'Professor of Ilmul Advia and Traditional Pharmacology at NIUM Bengaluru.',
    '44444444-0000-0000-0000-000000000003',
    '55555555-0000-0000-0000-000000000004',
    TRUE,
    NOW() - INTERVAL '220 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000025',
    '00000000-0000-0000-0000-000000000025',
    'faculty',
    'Dr. R. Meenakshi (Siddha Varma)',
    'Associate Professor in Gunapadam and Maruthuvam Clinical Research at NIS Chennai.',
    '44444444-0000-0000-0000-000000000004',
    '55555555-0000-0000-0000-000000000005',
    TRUE,
    NOW() - INTERVAL '210 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  bio = EXCLUDED.bio,
  role = EXCLUDED.role,
  institution_id = EXCLUDED.institution_id,
  department_id = EXCLUDED.department_id,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 3D. 5 Institution Coordinators
INSERT INTO public.profiles (id, auth_user_id, role, full_name, bio, institution_id, is_active, created_at, updated_at)
VALUES
  (
    '11111111-0000-0000-0000-000000000031',
    '00000000-0000-0000-0000-000000000031',
    'institution',
    'AIIA Academic Dean Office',
    'Institutional coordinator for academic programs and skill accreditation at AIIA.',
    '44444444-0000-0000-0000-000000000001',
    TRUE,
    NOW() - INTERVAL '300 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000032',
    '00000000-0000-0000-0000-000000000032',
    'institution',
    'MDNIY Registrar Office',
    'Yoga education governance and national certification administration.',
    '44444444-0000-0000-0000-000000000002',
    TRUE,
    NOW() - INTERVAL '290 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000033',
    '00000000-0000-0000-0000-000000000033',
    'institution',
    'NIUM Academic Cell',
    'Postgraduate studies and hospital clinical training oversight at NIUM.',
    '44444444-0000-0000-0000-000000000003',
    TRUE,
    NOW() - INTERVAL '280 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000034',
    '00000000-0000-0000-0000-000000000034',
    'institution',
    'NIS Dean Secretariat',
    'Siddha medical education and research clinical governance.',
    '44444444-0000-0000-0000-000000000004',
    TRUE,
    NOW() - INTERVAL '270 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000035',
    '00000000-0000-0000-0000-000000000035',
    'institution',
    'NIH Kolkata Academic Council',
    'Homoeopathic medicine residency and academic placement coordinating desk.',
    '44444444-0000-0000-0000-000000000005',
    TRUE,
    NOW() - INTERVAL '260 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  bio = EXCLUDED.bio,
  role = EXCLUDED.role,
  institution_id = EXCLUDED.institution_id,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- 3E. 5 Admin Users
INSERT INTO public.profiles (id, auth_user_id, role, full_name, bio, is_active, created_at, updated_at)
VALUES
  (
    '11111111-0000-0000-0000-000000000041',
    '00000000-0000-0000-0000-000000000041',
    'admin',
    'Ministry of AYUSH Central Administrator',
    'Super administrator for national skill taxonomy, institution onboarding, and system audit logs.',
    TRUE,
    NOW() - INTERVAL '365 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000042',
    '00000000-0000-0000-0000-000000000042',
    'admin',
    'NCISM Skill Registry Officer',
    'National Commission for Indian System of Medicine standards auditor.',
    TRUE,
    NOW() - INTERVAL '350 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000043',
    '00000000-0000-0000-0000-000000000043',
    'admin',
    'Placement & Industry Bridge Manager',
    'National placement coordinator for AYUSH industry-academia collaboration.',
    TRUE,
    NOW() - INTERVAL '340 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000044',
    '00000000-0000-0000-0000-000000000044',
    'admin',
    'Assessment Quality Auditor',
    'Independent psychometrician and clinical assessment benchmark auditor.',
    TRUE,
    NOW() - INTERVAL '330 days',
    NOW()
  ),
  (
    '11111111-0000-0000-0000-000000000045',
    '00000000-0000-0000-0000-000000000045',
    'admin',
    'Security & Compliance Officer',
    'Information security, privacy compliance, and RLS integrity supervisor.',
    TRUE,
    NOW() - INTERVAL '320 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  bio = EXCLUDED.bio,
  role = EXCLUDED.role,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 4. SEED 5 STUDENT ACADEMIC PROFILES
-- ------------------------------------------------------------------------------
INSERT INTO public.student_academic_profiles (id, profile_id, degree, program, cgpa, graduation_year, verification_status, created_at, updated_at)
VALUES
  (
    '22222222-1000-0000-0000-000000000001',
    '11111111-0000-0000-0000-000000000001',
    'BAMS',
    'Ayurvedic Medicine & Surgery',
    8.70,
    2026,
    'verified',
    NOW() - INTERVAL '180 days',
    NOW()
  ),
  (
    '22222222-1000-0000-0000-000000000002',
    '11111111-0000-0000-0000-000000000002',
    'BAMS',
    'Ayurvedic Medicine & Surgery',
    8.10,
    2026,
    'verified',
    NOW() - INTERVAL '150 days',
    NOW()
  ),
  (
    '22222222-1000-0000-0000-000000000003',
    '11111111-0000-0000-0000-000000000003',
    'BAMS',
    'Ayurvedic Medicine & Surgery',
    8.50,
    2026,
    'verified',
    NOW() - INTERVAL '120 days',
    NOW()
  ),
  (
    '22222222-1000-0000-0000-000000000004',
    '11111111-0000-0000-0000-000000000004',
    'BHMS',
    'Homoeopathic Medicine & Surgery',
    6.40,
    2026,
    'verified',
    NOW() - INTERVAL '90 days',
    NOW()
  ),
  (
    '22222222-1000-0000-0000-000000000005',
    '11111111-0000-0000-0000-000000000005',
    'BAMS',
    'Ayurvedic Medicine & Surgery',
    7.80,
    2027,
    'verified',
    NOW() - INTERVAL '30 days',
    NOW()
  )
ON CONFLICT (profile_id) DO UPDATE SET
  degree = EXCLUDED.degree,
  program = EXCLUDED.program,
  cgpa = EXCLUDED.cgpa,
  graduation_year = EXCLUDED.graduation_year,
  verification_status = EXCLUDED.verification_status,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 5. SEED ASSESSMENTS (5 ACTIVE + 1 DRAFT)
-- ------------------------------------------------------------------------------
INSERT INTO public.assessments (id, title, description, assessment_type, career_role_id, duration_minutes, is_active, created_at, updated_at)
VALUES
  (
    '66666666-0000-0000-0000-000000000001',
    'AYUSH Clinical Research Fundamentals',
    'Evaluates core competencies in clinical trial protocol design, ethical clearances, informed consent pipelines, and systematic literature synthesis under ICMR/AYUSH guidelines.',
    'domain',
    NULL,
    25,
    TRUE,
    NOW() - INTERVAL '200 days',
    NOW()
  ),
  (
    '66666666-0000-0000-0000-000000000002',
    'Panchakarma Protocol Administration',
    'Specialized assessment for Clinical Research Intern roles covering GCP compliance, trial monitoring, Panchakarma clinical protocols, and diagnostic validation.',
    'technical',
    '33333333-0000-0000-0000-000000000001',
    30,
    TRUE,
    NOW() - INTERVAL '200 days',
    NOW()
  ),
  (
    '66666666-0000-0000-0000-000000000003',
    'Nadi Pariksha & Diagnostic Assessment',
    'Standardized pulse examination, constitutional Dosha balance profiling, and diagnostic interpretation benchmark.',
    'domain',
    '33333333-0000-0000-0000-000000000001',
    20,
    TRUE,
    NOW() - INTERVAL '200 days',
    NOW()
  ),
  (
    '66666666-0000-0000-0000-000000000004',
    'Herbal Drug Standardization & Pharmacognosy',
    'Evaluates botanical pharmacognosy, chromatographic active marker extraction, TLC/HPTLC profiling, and quality validation.',
    'technical',
    '33333333-0000-0000-0000-000000000002',
    25,
    TRUE,
    NOW() - INTERVAL '200 days',
    NOW()
  ),
  (
    '66666666-0000-0000-0000-000000000005',
    'AYUSH Clinical Documentation & Research Compliance',
    'Evaluates structured EHR/EMR clinical documentation, NAMASTE portal terminology, ICD-11 Traditional Medicine Module 2, and Schedule T WHO-GMP compliance.',
    'technical',
    '33333333-0000-0000-0000-000000000003',
    20,
    TRUE,
    NOW() - INTERVAL '200 days',
    NOW()
  ),
  (
    '66666666-0000-0000-0000-000000000006',
    'Advanced Rasashastra & Mineral Processing',
    'Draft syllabus covering purification (Shodhana) and calcination (Marana) standards for classical herbo-mineral preparations.',
    'technical',
    NULL,
    35,
    FALSE,
    NOW() - INTERVAL '30 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  assessment_type = EXCLUDED.assessment_type,
  career_role_id = EXCLUDED.career_role_id,
  duration_minutes = EXCLUDED.duration_minutes,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 6. SEED ASSESSMENT QUESTIONS
-- ------------------------------------------------------------------------------
INSERT INTO public.assessment_questions (id, assessment_id, question_type, question_text, skill_id, difficulty, points, sequence, options, correct_answer, explanation, is_active)
VALUES
  (
    '77777777-0000-0000-0000-000000000001',
    '66666666-0000-0000-0000-000000000001',
    'single_choice',
    'Under Good Clinical Practice (GCP) guidelines for traditional medicine, what is the mandatory first step before initiating human clinical trials with a proprietary polyherbal formulation?',
    '22222222-0000-0000-0000-000000000005',
    'intermediate',
    10,
    1,
    '[{"id":"opt-1","text":"Directly administer formulation to open OPD volunteers"},{"id":"opt-2","text":"Obtain Institutional Ethics Committee (IEC) clearance and CTRI registration"},{"id":"opt-3","text":"Publish an observational case study in an open-access journal"},{"id":"opt-4","text":"Procure marketing authorization under classical generic license"}]'::JSONB,
    '{"selected_option_id":"opt-2"}'::JSONB,
    'IEC approval and Clinical Trials Registry - India (CTRI) registration are statutory prerequisites prior to clinical trial enrollment.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000002',
    '66666666-0000-0000-0000-000000000002',
    'single_choice',
    'During standard Snehapana (internal oleation) preceding Vamana or Virechana, what clinical parameter primarily indicates optimal Samyak Snigdha Lakshana?',
    '22222222-0000-0000-0000-000000000001',
    'advanced',
    10,
    1,
    '[{"id":"opt-1","text":"Sudden spike in arterial systolic blood pressure"},{"id":"opt-2","text":"Asnigdha Pureesha and severe digestive hyperacidity"},{"id":"opt-3","text":"Vatanulomana, Deeptagni, Snigdha Pureesha, and Snehodvega"},{"id":"opt-4","text":"Total cessation of perspiration and acute generalized stiffness"}]'::JSONB,
    '{"selected_option_id":"opt-3"}'::JSONB,
    'Classical Charaka Samhita texts define Samyak Snigdha Lakshana by Vatanulomana (downward wind evacuation), Deeptagni (increased digestive fire), unctuous stool, and aversion to lipid intake.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000003',
    '66666666-0000-0000-0000-000000000003',
    'single_choice',
    'When evaluating radial pulse (Nadi) at sunrise for a healthy Pitta-predominant individual, what characteristic waveform pattern is classically observed under the index/middle finger position?',
    '22222222-0000-0000-0000-000000000002',
    'intermediate',
    10,
    1,
    '[{"id":"opt-1","text":"Sarpa Gati (curved slithering movement under index finger)"},{"id":"opt-2","text":"Manduka Gati (jumping frog-like bounding pulse under middle finger)"},{"id":"opt-3","text":"Hamsa Gati (slow gliding swan movement under ring finger)"},{"id":"opt-4","text":"Kaka Gati (irregular erratic crow pecking rhythm)"}]'::JSONB,
    '{"selected_option_id":"opt-2"}'::JSONB,
    'Manduka Gati (jumping frog waveform) is the classical representation of elevated Pitta pulse velocity.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000004',
    '66666666-0000-0000-0000-000000000004',
    'single_choice',
    'What analytical chromatographic technique is specified by the Ayurvedic Pharmacopoeia of India (API) to quantify marker compounds such as Withaferin-A or Curcuminoids in raw drug samples?',
    '22222222-0000-0000-0000-000000000003',
    'advanced',
    10,
    1,
    '[{"id":"opt-1","text":"High-Performance Thin-Layer Chromatography (HPTLC) / HPLC"},{"id":"opt-2","text":"Simple paper wick capillary diffusion chromatography"},{"id":"opt-3","text":"Manual visual organoleptic refractive index estimation"},{"id":"opt-4","text":"Gravimetric boiling water loss on drying alone"}]'::JSONB,
    '{"selected_option_id":"opt-1"}'::JSONB,
    'API standards mandate validated HPTLC or reverse-phase HPLC fingerprinting with densitometric scanning for marker quantification.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000005',
    '66666666-0000-0000-0000-000000000005',
    'single_choice',
    'In digital healthcare integration, which standardized terminological framework is endorsed by the Ministry of AYUSH for national EHR/EMR coding and ICD-11 TM2 linkage?',
    '22222222-0000-0000-0000-000000000008',
    'intermediate',
    10,
    1,
    '[{"id":"opt-1","text":"NAMASTE Portal Terminology & Standardized Morbidity Codes"},{"id":"opt-2","text":"Uncontrolled free-text clinical ward diary entries"},{"id":"opt-3","text":"Generic commercial billing barcodes without diagnostic mapping"},{"id":"opt-4","text":"Manual prescription slips with local abbreviations"}]'::JSONB,
    '{"selected_option_id":"opt-1"}'::JSONB,
    'The NAMASTE portal provides the standardized National AYUSH Morbidity Codes mapped to WHO ICD-11 Traditional Medicine Module.',
    TRUE
  )
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  options = EXCLUDED.options,
  correct_answer = EXCLUDED.correct_answer,
  explanation = EXCLUDED.explanation,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 7. SEED ASSESSMENT ATTEMPTS (DETERMINISTIC HISTORIES)
-- ------------------------------------------------------------------------------
INSERT INTO public.assessment_attempts (id, assessment_id, student_id, status, started_at, submitted_at, score, max_score, percentage, created_at, updated_at)
VALUES
  -- Student 1: 3 submitted + 1 in_progress
  (
    '88888888-0000-0000-0000-000000000001',
    '66666666-0000-0000-0000-000000000002', -- Panchakarma
    '11111111-0000-0000-0000-000000000001',
    'submitted',
    NOW() - INTERVAL '150 days',
    NOW() - INTERVAL '150 days' + INTERVAL '22 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '150 days',
    NOW()
  ),
  (
    '88888888-0000-0000-0000-000000000002',
    '66666666-0000-0000-0000-000000000003', -- Nadi Pariksha
    '11111111-0000-0000-0000-000000000001',
    'submitted',
    NOW() - INTERVAL '75 days',
    NOW() - INTERVAL '75 days' + INTERVAL '18 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '75 days',
    NOW()
  ),
  (
    '88888888-0000-0000-0000-000000000003',
    '66666666-0000-0000-0000-000000000004', -- Herbal Drug Standardization
    '11111111-0000-0000-0000-000000000001',
    'submitted',
    NOW() - INTERVAL '20 days',
    NOW() - INTERVAL '20 days' + INTERVAL '24 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '20 days',
    NOW()
  ),
  (
    '88888888-0000-0000-0000-000000000004',
    '66666666-0000-0000-0000-000000000001', -- Clinical Research (in_progress)
    '11111111-0000-0000-0000-000000000001',
    'in_progress',
    NOW() - INTERVAL '10 minutes',
    NULL,
    0,
    10,
    0.00,
    NOW() - INTERVAL '10 minutes',
    NOW()
  ),

  -- Student 2: 2 submitted
  (
    '88888888-0000-0000-0000-000000000005',
    '66666666-0000-0000-0000-000000000002', -- Panchakarma
    '11111111-0000-0000-0000-000000000002',
    'submitted',
    NOW() - INTERVAL '120 days',
    NOW() - INTERVAL '120 days' + INTERVAL '25 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '120 days',
    NOW()
  ),
  (
    '88888888-0000-0000-0000-000000000006',
    '66666666-0000-0000-0000-000000000003', -- Nadi Pariksha (beginner level score)
    '11111111-0000-0000-0000-000000000002',
    'submitted',
    NOW() - INTERVAL '60 days',
    NOW() - INTERVAL '60 days' + INTERVAL '20 minutes',
    0,
    10,
    0.00,
    NOW() - INTERVAL '60 days',
    NOW()
  ),

  -- Student 3: 1 submitted
  (
    '88888888-0000-0000-0000-000000000007',
    '66666666-0000-0000-0000-000000000003', -- Nadi Pariksha (expert)
    '11111111-0000-0000-0000-000000000003',
    'submitted',
    NOW() - INTERVAL '90 days',
    NOW() - INTERVAL '90 days' + INTERVAL '16 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '90 days',
    NOW()
  ),

  -- Student 4: 3 submitted (All mandatory skills passed, but academically ineligible)
  (
    '88888888-0000-0000-0000-000000000008',
    '66666666-0000-0000-0000-000000000002', -- Panchakarma
    '11111111-0000-0000-0000-000000000004',
    'submitted',
    NOW() - INTERVAL '80 days',
    NOW() - INTERVAL '80 days' + INTERVAL '21 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '80 days',
    NOW()
  ),
  (
    '88888888-0000-0000-0000-000000000009',
    '66666666-0000-0000-0000-000000000004', -- Herbal Drug
    '11111111-0000-0000-0000-000000000004',
    'submitted',
    NOW() - INTERVAL '40 days',
    NOW() - INTERVAL '40 days' + INTERVAL '25 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '40 days',
    NOW()
  ),
  (
    '88888888-0000-0000-0000-000000000010',
    '66666666-0000-0000-0000-000000000001', -- Clinical Research
    '11111111-0000-0000-0000-000000000004',
    'submitted',
    NOW() - INTERVAL '15 days',
    NOW() - INTERVAL '15 days' + INTERVAL '19 minutes',
    10,
    10,
    100.00,
    NOW() - INTERVAL '15 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  status = EXCLUDED.status,
  score = EXCLUDED.score,
  max_score = EXCLUDED.max_score,
  percentage = EXCLUDED.percentage,
  submitted_at = EXCLUDED.submitted_at,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 8. SEED SKILL EVIDENCE (WITH DIVERSE STATUSES & REAL FRESHNESS DATES)
-- ------------------------------------------------------------------------------
INSERT INTO public.skill_evidence (id, student_id, skill_id, evidence_type, title, description, source_reference, verification_status, confidence_score, evidence_date, metadata, created_at, updated_at)
VALUES
  -- Student 1: 3 Verified Evidence proofs linked to real attempts + 1 Pending faculty review
  (
    '99999999-0000-0000-0000-000000000001',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000001', -- Panchakarma (~150 days old)
    'assessment',
    'Standardized Panchakarma Protocol Assessment',
    'Verified 100% score on Purva/Pradhana/Paschat Karma administration benchmark.',
    '88888888-0000-0000-0000-000000000001',
    'verified',
    95,
    NOW() - INTERVAL '150 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000001"}'::JSONB,
    NOW() - INTERVAL '150 days',
    NOW()
  ),
  (
    '99999999-0000-0000-0000-000000000002',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000002', -- Nadi Pariksha (~75 days old)
    'assessment',
    'Nadi Pariksha Diagnostic Clinical Evaluation',
    'Verified demonstration of radial pulse diagnostics and Prakriti constitution profiling.',
    '88888888-0000-0000-0000-000000000002',
    'verified',
    90,
    NOW() - INTERVAL '75 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000002"}'::JSONB,
    NOW() - INTERVAL '75 days',
    NOW()
  ),
  (
    '99999999-0000-0000-0000-000000000003',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000003', -- Herbal Drug Standardization (Recent: ~20 days old)
    'assessment',
    'Pharmacognosy & Herbal Standardization Assessment',
    'Verified high competence in API monographs, ash value testing, and HPTLC extraction standards.',
    '88888888-0000-0000-0000-000000000003',
    'verified',
    92,
    NOW() - INTERVAL '20 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000003"}'::JSONB,
    NOW() - INTERVAL '20 days',
    NOW()
  ),
  (
    '99999999-0000-0000-0000-000000000004',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000009', -- Ayurvedic Dietetics (Pending review)
    'project',
    'Clinical Dietetics Case Series (Pathya-Apathya)',
    'Documented therapeutic diet plans for metabolic syndrome submitted for faculty review.',
    'case-study-pk-2026',
    'pending',
    50,
    NOW() - INTERVAL '5 days',
    '{"reviewer_id":"11111111-0000-0000-0000-000000000021"}'::JSONB,
    NOW() - INTERVAL '5 days',
    NOW()
  ),

  -- Student 2: 1 Verified Panchakarma + 1 Self-declared Nadi
  (
    '99999999-0000-0000-0000-000000000005',
    '11111111-0000-0000-0000-000000000002',
    '22222222-0000-0000-0000-000000000001', -- Panchakarma (~120 days old)
    'assessment',
    'Panchakarma Protocol Assessment',
    'Verified completion of clinical detox protocols.',
    '88888888-0000-0000-0000-000000000005',
    'verified',
    88,
    NOW() - INTERVAL '120 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000005"}'::JSONB,
    NOW() - INTERVAL '120 days',
    NOW()
  ),
  (
    '99999999-0000-0000-0000-000000000006',
    '11111111-0000-0000-0000-000000000002',
    '22222222-0000-0000-0000-000000000002', -- Nadi (Self-declared)
    'mentor',
    'Self-Reported Pulse Diagnosis Training',
    'Attended introductory college workshop on Dosha identification.',
    'self-decl-ananya',
    'pending',
    20,
    NOW() - INTERVAL '60 days',
    '{}'::JSONB,
    NOW() - INTERVAL '60 days',
    NOW()
  ),

  -- Student 3: 1 Verified Nadi (Expert) + Self-declared Beginner Panchakarma
  (
    '99999999-0000-0000-0000-000000000007',
    '11111111-0000-0000-0000-000000000003',
    '22222222-0000-0000-0000-000000000002', -- Nadi (~90 days old)
    'assessment',
    'Nadi Pariksha Diagnostic Clinical Evaluation',
    'Verified high score on pulse velocity and constitutional diagnostics.',
    '88888888-0000-0000-0000-000000000007',
    'verified',
    94,
    NOW() - INTERVAL '90 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000007"}'::JSONB,
    NOW() - INTERVAL '90 days',
    NOW()
  ),
  (
    '99999999-0000-0000-0000-000000000008',
    '11111111-0000-0000-0000-000000000003',
    '22222222-0000-0000-0000-000000000001', -- Panchakarma (Self-declared beginner)
    'certificate',
    'Introductory Panchakarma Observer Certificate',
    'Observer attendance at hospital ward.',
    'cert-riya-pk-obs',
    'pending',
    15,
    NOW() - INTERVAL '300 days',
    '{}'::JSONB,
    NOW() - INTERVAL '300 days',
    NOW()
  ),

  -- Student 4: 2 Verified Evidence rows
  (
    '99999999-0000-0000-0000-000000000009',
    '11111111-0000-0000-0000-000000000004',
    '22222222-0000-0000-0000-000000000001',
    'assessment',
    'Panchakarma Protocol Assessment',
    'Verified clinical detox protocol performance.',
    '88888888-0000-0000-0000-000000000008',
    'verified',
    90,
    NOW() - INTERVAL '80 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000008"}'::JSONB,
    NOW() - INTERVAL '80 days',
    NOW()
  ),
  (
    '99999999-0000-0000-0000-000000000010',
    '11111111-0000-0000-0000-000000000004',
    '22222222-0000-0000-0000-000000000003',
    'assessment',
    'Herbal Drug Standardization Assessment',
    'Verified herbal quality testing.',
    '88888888-0000-0000-0000-000000000009',
    'verified',
    90,
    NOW() - INTERVAL '40 days',
    '{"attempt_id":"88888888-0000-0000-0000-000000000009"}'::JSONB,
    NOW() - INTERVAL '40 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  verification_status = EXCLUDED.verification_status,
  confidence_score = EXCLUDED.confidence_score,
  evidence_date = EXCLUDED.evidence_date,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 9. SEED STUDENT SKILLS (GENOME SNAPSHOTS)
-- ------------------------------------------------------------------------------
INSERT INTO public.student_skills (id, student_id, skill_id, level, confidence_score, freshness_score, industry_relevance_score, self_declared, created_at, updated_at)
VALUES
  -- Student 1: Panchakarma (expert), Nadi (intermediate), Herbal Drug (advanced)
  (
    '33333333-1000-0000-0000-000000000001',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000001',
    'expert',
    95,
    90,
    95,
    FALSE,
    NOW() - INTERVAL '150 days',
    NOW()
  ),
  (
    '33333333-1000-0000-0000-000000000002',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000002',
    'intermediate',
    85,
    95,
    90,
    FALSE,
    NOW() - INTERVAL '75 days',
    NOW()
  ),
  (
    '33333333-1000-0000-0000-000000000003',
    '11111111-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000003',
    'advanced',
    90,
    100,
    92,
    FALSE,
    NOW() - INTERVAL '20 days',
    NOW()
  ),

  -- Student 2: Panchakarma (expert), Nadi (beginner)
  (
    '33333333-1000-0000-0000-000000000004',
    '11111111-0000-0000-0000-000000000002',
    '22222222-0000-0000-0000-000000000001',
    'expert',
    88,
    85,
    90,
    FALSE,
    NOW() - INTERVAL '120 days',
    NOW()
  ),
  (
    '33333333-1000-0000-0000-000000000005',
    '11111111-0000-0000-0000-000000000002',
    '22222222-0000-0000-0000-000000000002',
    'beginner',
    30,
    70,
    50,
    TRUE,
    NOW() - INTERVAL '60 days',
    NOW()
  ),

  -- Student 3: Panchakarma (beginner), Nadi (expert)
  (
    '33333333-1000-0000-0000-000000000006',
    '11111111-0000-0000-0000-000000000003',
    '22222222-0000-0000-0000-000000000001',
    'beginner',
    25,
    40,
    40,
    TRUE,
    NOW() - INTERVAL '300 days',
    NOW()
  ),
  (
    '33333333-1000-0000-0000-000000000007',
    '11111111-0000-0000-0000-000000000002',
    'expert',
    94,
    90,
    95,
    FALSE,
    NOW() - INTERVAL '90 days',
    NOW()
  ),

  -- Student 4: All mandatory skills met (Panchakarma advanced, Nadi intermediate, Herbal Drug advanced)
  (
    '33333333-1000-0000-0000-000000000008',
    '11111111-0000-0000-0000-000000000004',
    '22222222-0000-0000-0000-000000000001',
    'advanced',
    90,
    90,
    90,
    FALSE,
    NOW() - INTERVAL '80 days',
    NOW()
  ),
  (
    '33333333-1000-0000-0000-000000000009',
    '11111111-0000-0000-0000-000000000002',
    '22222222-0000-0000-0000-000000000002',
    'intermediate',
    80,
    85,
    85,
    FALSE,
    NOW() - INTERVAL '60 days',
    NOW()
  ),
  (
    '33333333-1000-0000-0000-000000000010',
    '11111111-0000-0000-0000-000000000004',
    '22222222-0000-0000-0000-000000000003',
    'advanced',
    90,
    95,
    90,
    FALSE,
    NOW() - INTERVAL '40 days',
    NOW()
  )
ON CONFLICT (student_id, skill_id) DO UPDATE SET
  level = EXCLUDED.level,
  confidence_score = EXCLUDED.confidence_score,
  freshness_score = EXCLUDED.freshness_score,
  industry_relevance_score = EXCLUDED.industry_relevance_score,
  self_declared = EXCLUDED.self_declared,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 10. SEED 10 OPPORTUNITIES (5 PUBLISHED, 2 DRAFT, 1 CLOSED, 1 EXPIRED, 1 NO-ROUTE)
-- ------------------------------------------------------------------------------
INSERT INTO public.opportunities (id, industry_profile_id, title, description, opportunity_type, domain, location, work_mode, duration, stipend, application_email, application_url, deadline, status, is_demo, created_at, updated_at)
VALUES
  -- 1. Primary Published Opportunity (AIIA)
  (
    '44444444-0000-0000-0000-000000000001',
    '11111111-0000-0000-0000-000000000011',
    'Clinical Trials & Panchakarma Research Intern',
    'Participate in GCP-compliant clinical trials and standardized Panchakarma therapy administration at All India Institute of Ayurveda.',
    'internship',
    'Ayurveda',
    'New Delhi, Delhi',
    'on_site',
    '6 Months',
    '₹25,000 / month',
    'recruitment@aiia.gov.in',
    'https://aiia.gov.in/careers/clinical-trials-intern',
    NOW() + INTERVAL '120 days',
    'published',
    TRUE,
    NOW() - INTERVAL '30 days',
    NOW()
  ),

  -- 2. Published (Dabur)
  (
    '44444444-0000-0000-0000-000000000002',
    '11111111-0000-0000-0000-000000000012',
    'Herbal Formulation & Standardization Analyst',
    'Quality control, botanical identification, and HPTLC chromatographic profiling of polyherbal extract batches.',
    'entry_level_job',
    'Ayurveda R&D',
    'Ghaziabad, Uttar Pradesh',
    'on_site',
    'Full Time',
    '₹35,000 / month',
    'careers@dabur.com',
    'https://dabur.com/careers',
    NOW() + INTERVAL '90 days',
    'published',
    TRUE,
    NOW() - INTERVAL '25 days',
    NOW()
  ),

  -- 3. Published (Patanjali)
  (
    '44444444-0000-0000-0000-000000000003',
    '11111111-0000-0000-0000-000000000013',
    'Integrative Clinical Protocol Fellow',
    'Observational study management, pulse diagnostic data acquisition, and clinical outcome documentation.',
    'internship',
    'Integrative Medicine',
    'Haridwar, Uttarakhand',
    'on_site',
    '12 Months',
    '₹30,000 / month',
    'hr@patanjaliresearch.com',
    'https://patanjaliresearch.org/careers',
    NOW() + INTERVAL '60 days',
    'published',
    TRUE,
    NOW() - INTERVAL '20 days',
    NOW()
  ),

  -- 4. Published (Hamdard)
  (
    '44444444-0000-0000-0000-000000000004',
    '11111111-0000-0000-0000-000000000014',
    'Unani Clinical Documentation & Trial Associate',
    'EMR case documentation, NAMASTE portal integration, and observational Unani trials monitoring.',
    'internship',
    'Unani Clinical Research',
    'New Delhi, Delhi',
    'hybrid',
    '6 Months',
    '₹22,000 / month',
    'trials@hamdard.in',
    'https://hamdard.com/careers',
    NOW() + INTERVAL '45 days',
    'published',
    TRUE,
    NOW() - INTERVAL '15 days',
    NOW()
  ),

  -- 5. Published (Santhigiri)
  (
    '44444444-0000-0000-0000-000000000005',
    '11111111-0000-0000-0000-000000000015',
    'Siddha Pharmacology & Varma Therapy Intern',
    'Clinical support in Varma therapy applications, classical preparation quality control, and clinical audits.',
    'internship',
    'Siddha Medicine',
    'Thiruvananthapuram, Kerala',
    'on_site',
    '6 Months',
    '₹20,000 / month',
    'research@santhigiri.com',
    'https://santhigiri.com/careers',
    NOW() + INTERVAL '60 days',
    'published',
    TRUE,
    NOW() - INTERVAL '10 days',
    NOW()
  ),

  -- 6. Published WITHOUT Application Route
  (
    '44444444-0000-0000-0000-000000000006',
    '11111111-0000-0000-0000-000000000011',
    'Yoga Clinical Biomechanics Trainee',
    'Specialized posture alignment assessment and therapeutic yoga data collection program.',
    'internship',
    'Yoga Sciences',
    'New Delhi, Delhi',
    'on_site',
    '3 Months',
    '₹18,000 / month',
    NULL,
    NULL,
    NOW() + INTERVAL '90 days',
    'published',
    TRUE,
    NOW() - INTERVAL '8 days',
    NOW()
  ),

  -- 7. Draft Opportunity 1
  (
    '44444444-0000-0000-0000-000000000007',
    '11111111-0000-0000-0000-000000000012',
    'Classical Formulation Quality Control Intern',
    'Draft proposal for GMP audit and batch record digitization trainee program.',
    'internship',
    'Ayurveda Manufacturing',
    'Jhansi, Uttar Pradesh',
    'on_site',
    '6 Months',
    '₹15,000 / month',
    'qc@baidyanath.co.in',
    NULL,
    NOW() + INTERVAL '90 days',
    'draft',
    TRUE,
    NOW() - INTERVAL '5 days',
    NOW()
  ),

  -- 8. Draft Opportunity 2
  (
    '44444444-0000-0000-0000-000000000008',
    '11111111-0000-0000-0000-000000000014',
    'Homeopathic Clinical Trial Protocol Designer',
    'Draft position for randomized controlled trial design fellow.',
    'project',
    'Homoeopathy Research',
    'Noida, Uttar Pradesh',
    'remote',
    '3 Months',
    '₹20,000 Total',
    'trials@bakson.net',
    NULL,
    NOW() + INTERVAL '60 days',
    'draft',
    TRUE,
    NOW() - INTERVAL '3 days',
    NOW()
  ),

  -- 9. Closed Opportunity
  (
    '44444444-0000-0000-0000-000000000009',
    '11111111-0000-0000-0000-000000000011',
    'Ayurvedic Medical Informatics Fellow',
    'Closed cohort for national NAMASTE portal terminology harmonization.',
    'mentorship',
    'Health Informatics',
    'New Delhi, Delhi',
    'hybrid',
    '6 Months',
    '₹30,000 / month',
    'informatics@aiia.gov.in',
    'https://aiia.gov.in',
    NOW() - INTERVAL '10 days',
    'closed',
    TRUE,
    NOW() - INTERVAL '100 days',
    NOW()
  ),

  -- 10. Expired Opportunity (Deadline in past, status published)
  (
    '44444444-0000-0000-0000-000000000010',
    '11111111-0000-0000-0000-000000000013',
    'AYUSH Pharmacovigilance Junior Associate',
    'Adverse drug reaction monitoring and Schedule T reporting cohort.',
    'internship',
    'Regulatory Affairs',
    'New Delhi, Delhi',
    'on_site',
    '6 Months',
    '₹22,000 / month',
    'pv@ayush.gov.in',
    'https://ayush.gov.in',
    NOW() - INTERVAL '5 days',
    'published',
    TRUE,
    NOW() - INTERVAL '90 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  opportunity_type = EXCLUDED.opportunity_type,
  domain = EXCLUDED.domain,
  location = EXCLUDED.location,
  work_mode = EXCLUDED.work_mode,
  duration = EXCLUDED.duration,
  stipend = EXCLUDED.stipend,
  application_email = EXCLUDED.application_email,
  application_url = EXCLUDED.application_url,
  deadline = EXCLUDED.deadline,
  status = EXCLUDED.status,
  is_demo = EXCLUDED.is_demo,
  updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 11. SEED OPPORTUNITY SKILLS & ELIGIBILITY RULES
-- ------------------------------------------------------------------------------

-- Opportunity 1 Skills (Primary AIIA Opportunity)
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('44444444-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 50, TRUE, 'advanced'),   -- Panchakarma (Advanced, Mandatory)
  ('44444444-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000002', 30, FALSE, 'intermediate'), -- Nadi Pariksha (Intermediate, Optional)
  ('44444444-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000003', 20, FALSE, 'advanced')     -- Herbal Drug (Advanced, Optional)
ON CONFLICT (opportunity_id, skill_id) DO UPDATE SET
  importance = EXCLUDED.importance,
  is_mandatory = EXCLUDED.is_mandatory,
  minimum_level = EXCLUDED.minimum_level;

-- Opportunity 1 Eligibility Rules
INSERT INTO public.opportunity_eligibility_rules (opportunity_id, minimum_cgpa, allowed_degrees, graduation_year_min, graduation_year_max, allowed_work_modes, requires_verified_profile)
VALUES
  (
    '44444444-0000-0000-0000-000000000001',
    7.50,
    '["BAMS"]'::JSONB,
    2024,
    2027,
    '["on_site"]'::JSONB,
    TRUE
  )
ON CONFLICT (opportunity_id) DO UPDATE SET
  minimum_cgpa = EXCLUDED.minimum_cgpa,
  allowed_degrees = EXCLUDED.allowed_degrees,
  graduation_year_min = EXCLUDED.graduation_year_min,
  graduation_year_max = EXCLUDED.graduation_year_max,
  allowed_work_modes = EXCLUDED.allowed_work_modes,
  requires_verified_profile = EXCLUDED.requires_verified_profile,
  updated_at = NOW();

-- Opportunity 2 Skills & Eligibility (Dabur)
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('44444444-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000003', 70, TRUE, 'advanced'),
  ('44444444-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000004', 30, FALSE, 'intermediate')
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

INSERT INTO public.opportunity_eligibility_rules (opportunity_id, minimum_cgpa, allowed_degrees, graduation_year_min, graduation_year_max, requires_verified_profile)
VALUES ('44444444-0000-0000-0000-000000000002', 8.00, '["BAMS", "B.Pharm (Ayurveda)"]'::JSONB, 2024, 2026, TRUE)
ON CONFLICT (opportunity_id) DO UPDATE SET minimum_cgpa = EXCLUDED.minimum_cgpa, allowed_degrees = EXCLUDED.allowed_degrees;

-- Opportunity 3 Skills & Eligibility (Patanjali)
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('44444444-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000002', 60, TRUE, 'advanced'),
  ('44444444-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000001', 40, FALSE, 'intermediate')
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

INSERT INTO public.opportunity_eligibility_rules (opportunity_id, minimum_cgpa, allowed_degrees, graduation_year_min, graduation_year_max, requires_verified_profile)
VALUES ('44444444-0000-0000-0000-000000000003', 7.00, '["BAMS"]'::JSONB, 2024, 2027, TRUE)
ON CONFLICT (opportunity_id) DO NOTHING;

-- Opportunity 4 Skills & Eligibility (Hamdard)
INSERT INTO public.opportunity_skills (opportunity_id, skill_id, importance, is_mandatory, minimum_level)
VALUES
  ('44444444-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000008', 60, TRUE, 'intermediate'),
  ('44444444-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000005', 40, FALSE, 'intermediate')
ON CONFLICT (opportunity_id, skill_id) DO NOTHING;

INSERT INTO public.opportunity_eligibility_rules (opportunity_id, minimum_cgpa, allowed_degrees, graduation_year_min, graduation_year_max, requires_verified_profile)
VALUES ('44444444-0000-0000-0000-000000000004', 6.50, '["BUMS", "BAMS"]'::JSONB, 2024, 2027, TRUE)
ON CONFLICT (opportunity_id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 12. SEED 4 REALISTIC INTERVIEW SESSIONS
-- ------------------------------------------------------------------------------

-- Interview 1: Student 1 (Completed with 5 Q&As and Evaluations)
INSERT INTO public.interviews (id, student_id, career_role_id, opportunity_id, mode, interview_language, status, current_question_index, blueprint, started_at, completed_at, created_at, updated_at)
VALUES
  (
    '77777777-1000-0000-0000-000000000001',
    '11111111-0000-0000-0000-000000000001',
    '33333333-0000-0000-0000-000000000001',
    '44444444-0000-0000-0000-000000000001',
    'text',
    'en',
    'completed',
    5,
    '{"role_title":"Clinical Research & Trials Intern","primary_skills":["Panchakarma Protocol Administration","Nadi Pariksha"]}'::JSONB,
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days' + INTERVAL '35 minutes',
    NOW() - INTERVAL '3 days',
    NOW()
  ),

  -- Interview 2: Student 2 (In progress)
  (
    '77777777-1000-0000-0000-000000000002',
    '11111111-0000-0000-0000-000000000002',
    '33333333-0000-0000-0000-000000000002',
    '44444444-0000-0000-0000-000000000002',
    'text',
    'en',
    'in_progress',
    2,
    '{"role_title":"Herbal Product R&D Intern"}'::JSONB,
    NOW() - INTERVAL '1 day',
    NULL,
    NOW() - INTERVAL '1 day',
    NOW()
  ),

  -- Interview 3: Student 1 (Voice Mode Completed Session)
  (
    '77777777-1000-0000-0000-000000000003',
    '11111111-0000-0000-0000-000000000001',
    '33333333-0000-0000-0000-000000000003',
    NULL,
    'voice',
    'en',
    'completed',
    1,
    '{"role_title":"Quality Assurance & Regulatory Intern"}'::JSONB,
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days' + INTERVAL '12 minutes',
    NOW() - INTERVAL '2 days',
    NOW()
  ),

  -- Interview 4: Student 3 (In progress)
  (
    '77777777-1000-0000-0000-000000000004',
    '11111111-0000-0000-0000-000000000003',
    '33333333-0000-0000-0000-000000000001',
    '44444444-0000-0000-0000-000000000003',
    'text',
    'en',
    'in_progress',
    1,
    '{"role_title":"Integrative Clinical Protocol Fellow"}'::JSONB,
    NOW() - INTERVAL '12 hours',
    NULL,
    NOW() - INTERVAL '12 hours',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  status = EXCLUDED.status,
  current_question_index = EXCLUDED.current_question_index,
  completed_at = EXCLUDED.completed_at,
  updated_at = NOW();

-- Interview 1 Questions
INSERT INTO public.interview_questions (id, interview_id, skill_id, question_number, category, difficulty, question_text, question_type, purpose)
VALUES
  (
    '88888888-2000-0000-0000-000000000001',
    '77777777-1000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000001',
    1,
    'technical',
    'advanced',
    'Explain the clinical titration of Snehapana dosage in a patient scheduled for Virechana in a GCP-compliant clinical trial.',
    'primary',
    'Evaluate understanding of clinical lipid titration and monitoring parameters.'
  ),
  (
    '88888888-2000-0000-0000-000000000002',
    '77777777-1000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000001',
    2,
    'situational',
    'advanced',
    'If a trial participant exhibits signs of Asamyak Snigdha after day 5 of Snehapana, how do you adjust the protocol?',
    'follow_up',
    'Assess clinical problem solving and risk mitigation.'
  )
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  purpose = EXCLUDED.purpose;

-- Interview 1 Answers
INSERT INTO public.interview_answers (id, question_id, interview_id, answer_text, answer_source, duration_seconds)
VALUES
  (
    '99999999-2000-0000-0000-000000000001',
    '88888888-2000-0000-0000-000000000001',
    '77777777-1000-0000-0000-000000000001',
    'I calculate starting Hrasva Matra based on Agni and Kostha, monitoring digestion time, appetite return, and lipid excretion before escalating daily dose until Samyak Snigdha Lakshana is achieved.',
    'text',
    145
  ),
  (
    '99999999-2000-0000-0000-000000000002',
    '88888888-2000-0000-0000-000000000002',
    '77777777-1000-0000-0000-000000000001',
    'I pause escalation, assess for Ama or digestive blockage, administer Deepana-Pachana medicines with warm water, and extend internal oleation strictly within the 7-day canonical ceiling while logging adverse events.',
    'text',
    160
  )
ON CONFLICT (id) DO UPDATE SET
  answer_text = EXCLUDED.answer_text,
  answer_source = EXCLUDED.answer_source;

-- Interview 1 Evaluations
INSERT INTO public.interview_evaluations (id, answer_id, interview_id, question_id, relevance, correctness, reasoning, clarity, completeness, skill_signal, strengths, gaps, should_follow_up, follow_up_reason)
VALUES
  (
    'aaaa1111-0000-0000-0000-000000000001',
    '99999999-2000-0000-0000-000000000001',
    '77777777-1000-0000-0000-000000000001',
    '88888888-2000-0000-0000-000000000001',
    95,
    92,
    90,
    94,
    90,
    92,
    '["Accurate reference to Agni and Kostha assessment","Structured dosage titration sequence"]'::JSONB,
    '["Could detail exact fluid intake timing"]'::JSONB,
    TRUE,
    'Clarify abnormal response management.'
  ),
  (
    'aaaa1111-0000-0000-0000-000000000002',
    '99999999-2000-0000-0000-000000000002',
    '77777777-1000-0000-0000-000000000001',
    '88888888-2000-0000-0000-000000000002',
    98,
    95,
    96,
    95,
    95,
    96,
    '["Demonstrates mastery of 7-day Snehapana limit","Clear patient safety and clinical trial logging protocol"]'::JSONB,
    '[]'::JSONB,
    FALSE,
    NULL
  )
ON CONFLICT (id) DO UPDATE SET
  relevance = EXCLUDED.relevance,
  correctness = EXCLUDED.correctness,
  reasoning = EXCLUDED.reasoning,
  clarity = EXCLUDED.clarity,
  completeness = EXCLUDED.completeness,
  skill_signal = EXCLUDED.skill_signal;

-- Interview 3 (Voice) Question & Answer
INSERT INTO public.interview_questions (id, interview_id, skill_id, question_number, category, difficulty, question_text, question_type, purpose)
VALUES
  (
    '88888888-2000-0000-0000-000000000003',
    '77777777-1000-0000-0000-000000000003',
    '22222222-0000-0000-0000-000000000007',
    1,
    'technical',
    'intermediate',
    'Describe the mandatory documentation requirements for Schedule T WHO-GMP compliance in Ayurvedic manufacturing.',
    'primary',
    'Evaluate knowledge of GMP compliance and Batch Manufacturing Records.'
  )
ON CONFLICT (id) DO UPDATE SET question_text = EXCLUDED.question_text;

INSERT INTO public.interview_answers (id, question_id, interview_id, answer_text, answer_source, duration_seconds)
VALUES
  (
    '99999999-2000-0000-0000-000000000003',
    '88888888-2000-0000-0000-000000000003',
    '77777777-1000-0000-0000-000000000003',
    'Schedule T compliance requires comprehensive Batch Manufacturing Records (BMR), raw material certificate of analysis (COA), equipment calibration logs, microbial limit testing reports, and stability study data.',
    'voice_transcript',
    42
  )
ON CONFLICT (id) DO UPDATE SET
  answer_text = EXCLUDED.answer_text,
  answer_source = EXCLUDED.answer_source;

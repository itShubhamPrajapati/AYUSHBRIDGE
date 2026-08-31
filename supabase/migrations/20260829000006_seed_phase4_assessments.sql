-- ==============================================================================
-- AYUSH SkillBridge - Phase 4 Migration 006: Seed Assessments & Questions
-- SIH26044: Deterministic Assessment Data Set for AYUSH Skill Genome
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SEED ASSESSMENTS
-- ------------------------------------------------------------------------------

INSERT INTO assessments (id, title, description, assessment_type, career_role_id, duration_minutes, is_active) VALUES
  (
    '66666666-0000-0000-0000-000000000001',
    'AYUSH Research Fundamentals',
    'Evaluates core competencies in clinical trial protocol design, ethical clearances, informed consent pipelines, and systematic literature synthesis under ICMR/AYUSH guidelines.',
    'domain',
    NULL,
    25,
    TRUE
  ),
  (
    '66666666-0000-0000-0000-000000000002',
    'Clinical Research & Trials Evaluation',
    'Specialized assessment for Clinical Research Intern roles covering GCP compliance, trial monitoring, Panchakarma clinical protocols, and diagnostic validation.',
    'technical',
    '33333333-0000-0000-0000-000000000001',
    30,
    TRUE
  ),
  (
    '66666666-0000-0000-0000-000000000003',
    'Scientific Communication & Literature Review',
    'Focuses on evidence synthesis from classical AYUSH texts and modern biomedical databases using PRISMA rubrics and critical appraisal standards.',
    'domain',
    NULL,
    20,
    TRUE
  ),
  (
    '66666666-0000-0000-0000-000000000004',
    'Digital Health & Regulatory Compliance',
    'Evaluates structured EHR/EMR clinical documentation, NAMASTE portal terminology, ICD-11 Traditional Medicine Module 2, and Schedule T WHO-GMP compliance.',
    'technical',
    '33333333-0000-0000-0000-000000000003',
    20,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. SEED QUESTIONS FOR ASSESSMENT 1: AYUSH Research Fundamentals
-- ------------------------------------------------------------------------------

INSERT INTO assessment_questions (id, assessment_id, question_type, question_text, skill_id, difficulty, points, sequence, options, correct_answer, explanation, is_active) VALUES
  (
    '77777777-0000-0000-0000-000000000001',
    '66666666-0000-0000-0000-000000000001',
    'single_choice',
    'Under Good Clinical Practice (GCP) guidelines for traditional medicine, what is the mandatory first step before initiating human clinical trials with a proprietary polyherbal formulation?',
    '22222222-0000-0000-0000-000000000005',
    'intermediate',
    10,
    1,
    '[
      {"id": "opt_a", "text": "Institutional Ethics Committee (IEC) review and clearance"},
      {"id": "opt_b", "text": "Marketing authorization from the local licensing authority"},
      {"id": "opt_c", "text": "Direct publication of the trial protocol in an international journal"},
      {"id": "opt_d", "text": "Conducting open-label patient trials without informed consent"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'IEC approval is legally and ethically required prior to any clinical intervention or human participant enrollment.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000002',
    '66666666-0000-0000-0000-000000000001',
    'multiple_choice',
    'Which of the following components are mandatory in a PRISMA-compliant systematic literature review of an Ayurvedic formulation? (Select all that apply)',
    '22222222-0000-0000-0000-000000000006',
    'intermediate',
    10,
    2,
    '[
      {"id": "opt_a", "text": "Explicit inclusion and exclusion criteria"},
      {"id": "opt_b", "text": "Flow diagram documenting records identified, screened, and included"},
      {"id": "opt_c", "text": "Risk of bias assessment across included studies"},
      {"id": "opt_d", "text": "Unpublished personal opinions of investigators"}
    ]'::JSONB,
    '{"option_ids": ["opt_a", "opt_b", "opt_c"]}'::JSONB,
    'PRISMA guidelines strictly mandate predefined eligibility criteria, a 4-phase flow diagram, and structured risk of bias evaluation.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000003',
    '66666666-0000-0000-0000-000000000001',
    'scenario',
    'Scenario: A clinical trial on Ashwagandha in generalized anxiety disorder records a 15% drop-out rate during Phase 2. As the clinical research coordinator, what is the best methodological approach to handle the missing participant data in the primary outcome analysis?',
    '22222222-0000-0000-0000-000000000005',
    'advanced',
    15,
    3,
    '[
      {"id": "opt_a", "text": "Perform Intention-To-Treat (ITT) analysis using appropriate imputation methods (e.g. multiple imputation)", "points": 15},
      {"id": "opt_b", "text": "Conduct Per-Protocol (PP) analysis only, completely omitting drop-out patients", "points": 7},
      {"id": "opt_c", "text": "Replace dropped-out patient records with newly recruited patients without documentation", "points": 0},
      {"id": "opt_d", "text": "Assume all drop-out patients had complete symptom recovery", "points": 0}
    ]'::JSONB,
    '{"option_points": {"opt_a": 15, "opt_b": 7, "opt_c": 0, "opt_d": 0}}'::JSONB,
    'ITT preserves trial randomization integrity and prevents optimistic bias in efficacy estimation.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000004',
    '66666666-0000-0000-0000-000000000001',
    'single_choice',
    'In randomized controlled clinical trials for Ayurvedic interventions, what is the primary purpose of registering the protocol in the Clinical Trials Registry - India (CTRI)?',
    '22222222-0000-0000-0000-000000000005',
    'beginner',
    10,
    4,
    '[
      {"id": "opt_a", "text": "Ensure public transparency, prevent publication bias, and track pre-specified endpoints"},
      {"id": "opt_b", "text": "Automatically patent the Ayurvedic classical formulation"},
      {"id": "opt_c", "text": "Waive the requirement for informed consent from patients"},
      {"id": "opt_d", "text": "Bypass institutional ethics committee oversight"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'CTRI registration is mandatory for all clinical trials in India to promote research integrity, transparency, and accountability.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000005',
    '66666666-0000-0000-0000-000000000001',
    'single_choice',
    'When structuring a search strategy for systematic review in PubMed/MEDLINE for Ayurveda studies, which Boolean logic best combines synonymous keywords?',
    '22222222-0000-0000-0000-000000000006',
    'intermediate',
    10,
    5,
    '[
      {"id": "opt_a", "text": "(Ayurveda OR Ayurvedic OR Traditional Indian Medicine) AND (Diabetes OR Madhumeha)"},
      {"id": "opt_b", "text": "(Ayurveda AND Ayurvedic AND Traditional Indian Medicine) OR (Diabetes NOT Madhumeha)"},
      {"id": "opt_c", "text": "Ayurveda NOT (Madhumeha AND Diabetes)"},
      {"id": "opt_d", "text": "Madhumeha AND NOT Ayurveda"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'OR expands synonymous terms within a concept group; AND combines the distinct concepts together.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000006',
    '66666666-0000-0000-0000-000000000001',
    'scenario',
    'Scenario: A clinical trial participant expresses anxiety about potential drug-herb interactions with their prescribed anti-hypertensive medication. As a trial investigator, how should you respond?',
    '22222222-0000-0000-0000-000000000005',
    'intermediate',
    15,
    6,
    '[
      {"id": "opt_a", "text": "Document the concern in the trial log, review pharmacology data with the principal investigator and consulting physician, and explain the safety monitoring protocol to the participant", "points": 15},
      {"id": "opt_b", "text": "Advise the patient to immediately stop all allopathic medications without consulting their physician", "points": 0},
      {"id": "opt_c", "text": "Dismiss the concern by asserting that all natural herbs are unconditionally safe", "points": 0},
      {"id": "opt_d", "text": "Exclude the patient from the trial without recording the interaction inquiry", "points": 4}
    ]'::JSONB,
    '{"option_points": {"opt_a": 15, "opt_b": 0, "opt_c": 0, "opt_d": 4}}'::JSONB,
    'Patient safety and documented interdisciplinary oversight are fundamental pillars of GCP compliance.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000007',
    '66666666-0000-0000-0000-000000000001',
    'single_choice',
    'Which standardized tool is widely recommended for assessing Risk of Bias in randomized controlled trials of traditional interventions?',
    '22222222-0000-0000-0000-000000000006',
    'advanced',
    10,
    7,
    '[
      {"id": "opt_a", "text": "Cochrane RoB 2 (Risk of Bias 2.0 tool)"},
      {"id": "opt_b", "text": "STP Chromatography Index"},
      {"id": "opt_c", "text": "Schedule T Audit Matrix"},
      {"id": "opt_d", "text": "ICD-11 Diagnostic Tree"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'Cochrane RoB 2 is the international gold standard for assessing randomization bias, deviation from intended interventions, and outcome measurement.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000008',
    '66666666-0000-0000-0000-000000000001',
    'single_choice',
    'What does the principle of "Equipoise" signify in the context of conducting comparative AYUSH clinical research?',
    '22222222-0000-0000-0000-000000000005',
    'intermediate',
    10,
    8,
    '[
      {"id": "opt_a", "text": "Genuine uncertainty within the expert scientific community about the relative therapeutic merits of the intervention versus comparator"},
      {"id": "opt_b", "text": "Equal weight of raw herbal ingredients in a tablet formulation"},
      {"id": "opt_c", "text": "Equal number of male and female investigators on the trial committee"},
      {"id": "opt_d", "text": "Pre-determined guarantee that the traditional medicine will outperform the placebo"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'Clinical equipoise is the ethical justification for conducting a randomized trial requiring uncertainty between comparison arms.',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. SEED QUESTIONS FOR ASSESSMENT 2: Clinical Research & Trials Evaluation
-- ------------------------------------------------------------------------------

INSERT INTO assessment_questions (id, assessment_id, question_type, question_text, skill_id, difficulty, points, sequence, options, correct_answer, explanation, is_active) VALUES
  (
    '77777777-0000-0000-0000-000000000009',
    '66666666-0000-0000-0000-000000000002',
    'single_choice',
    'In classical Panchakarma administration, what clinical signs indicate attainment of Samyak Snehana (optimal internal oleation) prior to Shodhana therapy?',
    '22222222-0000-0000-0000-000000000001',
    'intermediate',
    10,
    1,
    '[
      {"id": "opt_a", "text": "Vatanulomana (downward movement of Vata), Deepta Agni (stimulated digestive power), and Snigdha Purisha (unctuous stools)"},
      {"id": "opt_b", "text": "Severe diarrhea, extreme thirst, and severe exhaustion"},
      {"id": "opt_c", "text": "Dryness of skin, constipation, and loss of appetite"},
      {"id": "opt_d", "text": "Immediate cessation of all bodily secretions"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'Classical Samhitas define Samyak Snigdha Lakshana by Vatanulomana, stimulated digestive fire, and smooth unctuous bowel movements.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000010',
    '66666666-0000-0000-0000-000000000002',
    'scenario',
    'Scenario: A patient undergoing classical Virechana therapy develops severe dehydration, hypokalemia, and hypotension after passing 25 watery stools. What is the immediate clinical evaluation and action required?',
    '22222222-0000-0000-0000-000000000001',
    'advanced',
    15,
    2,
    '[
      {"id": "opt_a", "text": "Recognize Atiyoga (excessive purgation), immediately initiate IV fluids and electrolyte replenishment, administer Stambhana measures, and record as a Serious Adverse Event (SAE)", "points": 15},
      {"id": "opt_b", "text": "Continue the procedure as standard detox response without medical intervention", "points": 0},
      {"id": "opt_c", "text": "Give further purgative herbal decoction to flush remaining toxins", "points": 0},
      {"id": "opt_d", "text": "Administer cold water bath and discharge patient immediately", "points": 0}
    ]'::JSONB,
    '{"option_points": {"opt_a": 15, "opt_b": 0, "opt_c": 0, "opt_d": 0}}'::JSONB,
    'Atiyoga of Virechana requires urgent emergency electrolyte stabilization, cessation of purgation, and SAE protocol logging.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000011',
    '66666666-0000-0000-0000-000000000002',
    'single_choice',
    'During standardized Nadi Pariksha examination, where on the radial artery should the examiner place their index finger (Tarjani) to assess Vata Dosha pulsation in a clinical research protocol?',
    '22222222-0000-0000-0000-000000000002',
    'intermediate',
    10,
    3,
    '[
      {"id": "opt_a", "text": "Directly proximal to the radial styloid process (closest to the root of the thumb)"},
      {"id": "opt_b", "text": "At the middle position over the ulnar artery"},
      {"id": "opt_c", "text": "At the distal end near the elbow crease"},
      {"id": "opt_d", "text": "Under the ring finger near the wrist crease"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'Under traditional and standardized Nadi examination protocols, the index finger under the radial styloid assesses Vata movement.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000012',
    '66666666-0000-0000-0000-000000000002',
    'multiple_choice',
    'Which parameters are systematically recorded during standardized Prakriti Assessment for clinical trials stratification? (Select all that apply)',
    '22222222-0000-0000-0000-000000000002',
    'intermediate',
    10,
    4,
    '[
      {"id": "opt_a", "text": "Sharirika (Anatomical & Physical traits such as skin texture and body frame)"},
      {"id": "opt_b", "text": "Manasika (Psychological traits such as memory retention and emotional temperament)"},
      {"id": "opt_c", "text": "Physiological traits (such as appetite regularity, bowel habits, and thermal tolerance)"},
      {"id": "opt_d", "text": "Current market stock price of pharmaceutical sponsors"}
    ]'::JSONB,
    '{"option_ids": ["opt_a", "opt_b", "opt_c"]}'::JSONB,
    'Validated Prakriti scoring tools (e.g. Ayurgenomics questionnaires) evaluate anatomical, physiological, and psychological attributes.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000013',
    '66666666-0000-0000-0000-000000000002',
    'single_choice',
    'In Ayurvedic clinical research documentation, what constitutes a Serious Adverse Event (SAE) requiring reporting within 24 hours to the Ethics Committee?',
    '22222222-0000-0000-0000-000000000005',
    'intermediate',
    10,
    5,
    '[
      {"id": "opt_a", "text": "Any event resulting in death, inpatient hospitalization, persistent disability, or life-threatening situation"},
      {"id": "opt_b", "text": "Mild transient bitter taste after consuming herbal decoction"},
      {"id": "opt_c", "text": "Patient arriving 10 minutes late for the morning consultation"},
      {"id": "opt_d", "text": "Routine refill of prescribed baseline dietary supplements"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'ICMR & CDSCO guidelines mandate reporting all deaths, life-threatening events, or unplanned hospitalizations as SAEs within 24 hours.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000014',
    '66666666-0000-0000-0000-000000000002',
    'single_choice',
    'What is the primary role of the Data Safety Monitoring Board (DSMB) in a multi-center randomized clinical trial of an AYUSH drug?',
    '22222222-0000-0000-0000-000000000005',
    'advanced',
    10,
    6,
    '[
      {"id": "opt_a", "text": "Independently review accumulating safety and efficacy data to recommend trial continuation, modification, or termination"},
      {"id": "opt_b", "text": "Handle marketing and commercial distribution of trial products"},
      {"id": "opt_c", "text": "Administer daily Panchakarma therapies directly to patients"},
      {"id": "opt_d", "text": "Publish trial advertisements in local newspapers"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'The DSMB provides independent safety and efficacy oversight with predefined stopping rules.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000015',
    '66666666-0000-0000-0000-000000000002',
    'scenario',
    'Scenario: In an osteoarthritis trial, the protocol requires a standardized Dashamula Kwatha. A clinical audit reveals the research pharmacy substituted one component herb with another unlisted species without protocol amendment. What is the correct quality and compliance action?',
    '22222222-0000-0000-0000-000000000005',
    'advanced',
    15,
    7,
    '[
      {"id": "opt_a", "text": "Issue an immediate Major Protocol Deviation report, quarantine the batch, notify the IEC, and evaluate affected subject safety data", "points": 15},
      {"id": "opt_b", "text": "Ignore the substitution if the patient did not complain of taste change", "points": 0},
      {"id": "opt_c", "text": "Alter the batch manufacturing records retroactively to hide the substitution", "points": 0},
      {"id": "opt_d", "text": "Re-label the container with the correct species name without testing", "points": 0}
    ]'::JSONB,
    '{"option_points": {"opt_a": 15, "opt_b": 0, "opt_c": 0, "opt_d": 0}}'::JSONB,
    'Unauthorized botanical substitution in clinical trial investigational medicinal products constitutes a major deviation requiring formal reporting and quarantine.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000016',
    '66666666-0000-0000-0000-000000000002',
    'single_choice',
    'Which outcome measure represents a validated patient-reported outcome measure (PROM) suitable for integrating with Ayurvedic musculoskeletal clinical trials?',
    '22222222-0000-0000-0000-000000000005',
    'intermediate',
    10,
    8,
    '[
      {"id": "opt_a", "text": "WOMAC (Western Ontario and McMaster Universities Osteoarthritis Index)"},
      {"id": "opt_b", "text": "TLC Retention Factor"},
      {"id": "opt_c", "text": "Schedule M Manufacturing Log"},
      {"id": "opt_d", "text": "Ash Value Titration Index"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'WOMAC is a validated clinical PROM assessing pain, stiffness, and physical disability in clinical trials.',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. SEED QUESTIONS FOR ASSESSMENT 3 & 4
-- ------------------------------------------------------------------------------

INSERT INTO assessment_questions (id, assessment_id, question_type, question_text, skill_id, difficulty, points, sequence, options, correct_answer, explanation, is_active) VALUES
  (
    '77777777-0000-0000-0000-000000000017',
    '66666666-0000-0000-0000-000000000003',
    'single_choice',
    'When evaluating Ayurvedic classical formulations in a systematic review, how should terms from classical treatises (e.g., Charaka Samhita) be harmonized with modern MeSH descriptors?',
    '22222222-0000-0000-0000-000000000006',
    'intermediate',
    10,
    1,
    '[
      {"id": "opt_a", "text": "Through dual-concept mapping using standardized WHO International Terminology and ICD-11 TM2 classifications alongside Sanskrit terms"},
      {"id": "opt_b", "text": "By discarding all Sanskrit terminology completely from the search string"},
      {"id": "opt_c", "text": "By only searching in local non-indexed university magazines"},
      {"id": "opt_d", "text": "By using machine translation without domain expert validation"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'Dual-concept mapping bridges traditional medical taxonomy with international indexing standards without loss of semantic meaning.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000018',
    '66666666-0000-0000-0000-000000000003',
    'single_choice',
    'In a meta-analysis Forest Plot, what does the vertical solid line at value 0 (for continuous outcomes) or value 1 (for odds ratio/risk ratio) represent?',
    '22222222-0000-0000-0000-000000000006',
    'intermediate',
    10,
    2,
    '[
      {"id": "opt_a", "text": "Line of No Effect (indicating no statistically significant difference between intervention and control)"},
      {"id": "opt_b", "text": "The maximum dosage limit of the herbal preparation"},
      {"id": "opt_c", "text": "The publication year threshold of included studies"},
      {"id": "opt_d", "text": "The total number of patients enrolled in the largest trial"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'The Line of No Effect determines whether confidence intervals crossing it indicate absence of statistically significant difference.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000019',
    '66666666-0000-0000-0000-000000000004',
    'single_choice',
    'What is the primary function of the NAMASTE (National AYUSH Morbidity and Standardized Terminologies Electronic) portal in electronic health record documentation?',
    '22222222-0000-0000-0000-000000000008',
    'beginner',
    10,
    1,
    '[
      {"id": "opt_a", "text": "Provide standardized morbidity codes and standardized terminologies for Ayurveda, Siddha, and Unani interoperability with ICD-11"},
      {"id": "opt_b", "text": "Process online credit card payments for private clinics"},
      {"id": "opt_c", "text": "Conduct automatic social media marketing for AYUSH hospitals"},
      {"id": "opt_d", "text": "Print paper prescription pads without digital storage"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'NAMASTE provides standardized electronic diagnostic coding conforming to National Health Portal and WHO ICD-11 TM2 standards.',
    TRUE
  ),
  (
    '77777777-0000-0000-0000-000000000020',
    '66666666-0000-0000-0000-000000000004',
    'single_choice',
    'Under Schedule T of the Drugs and Cosmetics Rules for Ayurvedic pharmacies, what is the mandatory requirement for Raw Material Quality Testing?',
    '22222222-0000-0000-0000-000000000007',
    'intermediate',
    10,
    2,
    '[
      {"id": "opt_a", "text": "Every batch must be tested for botanical identity, foreign matter, heavy metals, microbial load, and pesticide residues according to Ayurvedic Pharmacopoeia of India (API)"},
      {"id": "opt_b", "text": "Testing is voluntary and required only if consumer complaints are lodged"},
      {"id": "opt_c", "text": "Visual inspection by warehouse helpers is legally sufficient"},
      {"id": "opt_d", "text": "Only exported batches require quality testing"}
    ]'::JSONB,
    '{"option_id": "opt_a"}'::JSONB,
    'Schedule T mandates comprehensive laboratory testing against Ayurvedic Pharmacopoeia standards for every raw botanical and finished batch.',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

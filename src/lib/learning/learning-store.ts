import type {
  LearningProgram,
  LearningProgramSkill,
  LearningEnrollment,
  Skill,
  StudentLearningSummary,
} from "@/types/domain";

// Canonical Skills reference cache
export const DEMO_CANONICAL_SKILLS: Record<string, Skill> = {
  "22222222-0000-0000-0000-000000000001": {
    id: "22222222-0000-0000-0000-000000000001",
    category_id: "11111111-0000-0000-0000-000000000001",
    name: "Panchakarma Protocol Administration",
    slug: "panchakarma-protocol-administration",
    description: "Execution and monitoring of Purva, Pradhana, and Paschat Karma procedures in clinical settings.",
    skill_type: "clinical",
    aliases: ["Panchakarma Procedures", "Ayurvedic Detox Protocols"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000002": {
    id: "22222222-0000-0000-0000-000000000002",
    category_id: "11111111-0000-0000-0000-000000000001",
    name: "Nadi Pariksha & Prakriti Diagnostic Assessment",
    slug: "nadi-pariksha-prakriti-assessment",
    description: "Standardized pulse diagnosis, Dosha imbalance profiling, and constitutional assessment.",
    skill_type: "clinical",
    aliases: ["Pulse Diagnosis", "Dosha Assessment"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000003": {
    id: "22222222-0000-0000-0000-000000000003",
    category_id: "11111111-0000-0000-0000-000000000002",
    name: "Herbal Drug Standardization & Pharmacognosy",
    slug: "herbal-drug-standardization",
    description: "Macroscopic and microscopic analysis, moisture content, ash values, and extractive values determination.",
    skill_type: "core_domain",
    aliases: ["Pharmacognosy", "Herbal Standardization"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000004": {
    id: "22222222-0000-0000-0000-000000000004",
    category_id: "11111111-0000-0000-0000-000000000002",
    name: "Phytochemical Extraction & Chromatography",
    slug: "phytochemical-extraction-chromatography",
    description: "TLC/HPTLC profiling, spectrophotometric quantification, and active marker identification.",
    skill_type: "technical",
    aliases: ["HPTLC", "Phytochemistry"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000005": {
    id: "22222222-0000-0000-0000-000000000005",
    category_id: "11111111-0000-0000-0000-000000000003",
    name: "AYUSH Clinical Trial Protocol & GCP Compliance",
    slug: "ayush-clinical-trial-protocol",
    description: "Designing randomized controlled trials, informed consent documentation, and Good Clinical Practice guidelines.",
    skill_type: "research",
    aliases: ["Clinical Trials", "GCP Compliance"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000006": {
    id: "22222222-0000-0000-0000-000000000006",
    category_id: "11111111-0000-0000-0000-000000000003",
    name: "Systematic Literature Review & Meta-Analysis",
    slug: "systematic-literature-review",
    description: "Evidence synthesis from classical Samhitas and contemporary biomedical publications using PRISMA rubrics.",
    skill_type: "research",
    aliases: ["Evidence Synthesis", "PRISMA Guidelines"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000007": {
    id: "22222222-0000-0000-0000-000000000007",
    category_id: "11111111-0000-0000-0000-000000000004",
    name: "WHO-GMP & AYUSH Regulatory Compliance",
    slug: "who-gmp-ayush-compliance",
    description: "Adherence to Schedule T of Drugs & Cosmetics Act, stability testing, and batch manufacturing records.",
    skill_type: "regulatory",
    aliases: ["Schedule T Compliance", "AYUSH GMP"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000008": {
    id: "22222222-0000-0000-0000-000000000008",
    category_id: "11111111-0000-0000-0000-000000000005",
    name: "Electronic Health Record (EHR) Documentation",
    slug: "ehr-clinical-documentation",
    description: "Standardized structured clinical data entry, NAMASTE portal terminology, and ICD-11/TM2 coding.",
    skill_type: "technical",
    aliases: ["EHR Entry", "NAMASTE Portal"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000009": {
    id: "22222222-0000-0000-0000-000000000009",
    category_id: "11111111-0000-0000-0000-000000000006",
    name: "Ayurvedic Dietetics (Ahara & Pathya-Apathya)",
    slug: "ayurvedic-dietetics-ahara",
    description: "Personalized dietary planning based on Agni, Prakriti, Ritu, and disease stage.",
    skill_type: "clinical",
    aliases: ["Pathya Apathya", "Ayurvedic Nutrition"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  "22222222-0000-0000-0000-000000000010": {
    id: "22222222-0000-0000-0000-000000000010",
    category_id: "11111111-0000-0000-0000-000000000006",
    name: "Holistic Patient Communication & Therapeutic Empathy",
    slug: "patient-communication-empathy",
    description: "Doctor-patient counseling, compliance facilitation, and empathetic bedside communication.",
    skill_type: "soft_skill",
    aliases: ["Clinical Empathy", "Patient Counseling"],
    is_active: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
};

// 10 Deterministic Demo Programs
export const SEEDED_DEMO_PROGRAMS: (LearningProgram & { company_name: string })[] = [
  {
    id: "88888888-0000-0000-0000-000000000001",
    industry_profile_id: "22222222-0000-0000-0000-000000000001",
    company_name: "Dabur Research & Development",
    title: "Herbal Formulation R&D & Standardization Certification",
    description: "Comprehensive 4-week industry training on botanical pharmacognosy, chromatographic fingerprinting (HPTLC), and Pharmacopoeial quality testing standards for commercial herbal products.",
    program_type: "certification",
    domain: "Herbal Formulation & Pharmacology",
    delivery_mode: "hybrid",
    duration: "4 Weeks",
    start_date: "2026-09-15T09:00:00.000Z",
    end_date: "2026-10-15T17:00:00.000Z",
    registration_deadline: "2026-09-10T23:59:59.000Z",
    capacity: 40,
    is_published: true,
    status: "published",
    certificate_available: true,
    created_at: "2026-08-25T00:00:00.000Z",
    updated_at: "2026-08-25T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000002",
    industry_profile_id: "22222222-0000-0000-0000-000000000002",
    company_name: "Patanjali Research Institute",
    title: "Panchakarma Clinical Protocols & Safety Documentation Workshop",
    description: "Interactive clinical workshop covering standardized administration of Snehana, Swedana, Vamana, and Virechana protocols, temperature-controlled drug delivery, and adverse event logging.",
    program_type: "workshop",
    domain: "Clinical & Diagnostic Procedures",
    delivery_mode: "on_site",
    duration: "3 Days",
    start_date: "2026-09-20T09:00:00.000Z",
    end_date: "2026-09-23T17:00:00.000Z",
    registration_deadline: "2026-09-18T23:59:59.000Z",
    capacity: 30,
    is_published: true,
    status: "published",
    certificate_available: true,
    created_at: "2026-08-26T00:00:00.000Z",
    updated_at: "2026-08-26T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000003",
    industry_profile_id: "22222222-0000-0000-0000-000000000003",
    company_name: "Himalaya Wellness Company",
    title: "AYUSH Clinical Trial Protocols & GCP Compliance Masterclass",
    description: "In-depth professional training on designing randomized controlled trials, Institutional Ethics Committee clearance workflows, and GCP compliance for polyherbal therapeutic formulations.",
    program_type: "training",
    domain: "Evidence-Based Research & Trials",
    delivery_mode: "online",
    duration: "6 Weeks",
    start_date: "2026-09-12T10:00:00.000Z",
    end_date: "2026-10-24T18:00:00.000Z",
    registration_deadline: "2026-09-08T23:59:59.000Z",
    capacity: 60,
    is_published: true,
    status: "published",
    certificate_available: true,
    created_at: "2026-08-27T00:00:00.000Z",
    updated_at: "2026-08-27T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000004",
    industry_profile_id: "22222222-0000-0000-0000-000000000004",
    company_name: "Charak Pharma Clinical Wing",
    title: "Nadi Pariksha & Prakriti Diagnostic Assessment Certification",
    description: "Hands-on diagnostic training on pulse velocity, Gati assessment, constitutional dosha profiling, and digital diagnostic validation.",
    program_type: "certification",
    domain: "Clinical & Diagnostic Procedures",
    delivery_mode: "hybrid",
    duration: "2 Weeks",
    start_date: "2026-09-25T09:00:00.000Z",
    end_date: "2026-10-09T17:00:00.000Z",
    registration_deadline: "2026-09-22T23:59:59.000Z",
    capacity: 25,
    is_published: true,
    status: "published",
    certificate_available: true,
    created_at: "2026-08-28T00:00:00.000Z",
    updated_at: "2026-08-28T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000005",
    industry_profile_id: "22222222-0000-0000-0000-000000000005",
    company_name: "Baidyanath Research Foundation",
    title: "Industry Mentorship in Systematic Literature Review & Evidence Synthesis",
    description: "One-on-one mentorship by senior AYUSH researchers on PRISMA guidelines, classical text collation, and biomedical database indexing for peer-reviewed journal publication.",
    program_type: "mentorship",
    domain: "Evidence-Based Research & Trials",
    delivery_mode: "online",
    duration: "8 Weeks",
    start_date: "2026-10-01T10:00:00.000Z",
    end_date: "2026-11-26T18:00:00.000Z",
    registration_deadline: "2026-09-28T23:59:59.000Z",
    capacity: 15,
    is_published: true,
    status: "published",
    certificate_available: true,
    created_at: "2026-08-28T00:00:00.000Z",
    updated_at: "2026-08-28T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000006",
    industry_profile_id: "22222222-0000-0000-0000-000000000001",
    company_name: "Dabur Research & Development",
    title: "WHO-GMP Schedule T Compliance & Quality Assurance Training",
    description: "Industrial training program on batch manufacturing records, stability chambers, microbial limit testing, and AYUSH regulatory compliance.",
    program_type: "training",
    domain: "Quality Standards & Regulatory Compliance",
    delivery_mode: "online",
    duration: "3 Weeks",
    start_date: "2026-10-05T09:00:00.000Z",
    end_date: "2026-10-26T17:00:00.000Z",
    registration_deadline: "2026-10-01T23:59:59.000Z",
    capacity: 50,
    is_published: true,
    status: "published",
    certificate_available: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000007",
    industry_profile_id: "22222222-0000-0000-0000-000000000003",
    company_name: "Himalaya Wellness Company",
    title: "Advanced Phytochemical Isolation & HPTLC Profiling Workshop",
    description: "Specialized laboratory training on preparative chromatography and active marker isolation. Draft pending final lab schedule.",
    program_type: "workshop",
    domain: "Herbal Formulation & Pharmacology",
    delivery_mode: "on_site",
    duration: "5 Days",
    start_date: "2026-11-01T09:00:00.000Z",
    end_date: "2026-11-05T17:00:00.000Z",
    registration_deadline: "2026-10-25T23:59:59.000Z",
    capacity: 20,
    is_published: false,
    status: "draft",
    certificate_available: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000008",
    industry_profile_id: "22222222-0000-0000-0000-000000000004",
    company_name: "Charak Pharma Clinical Wing",
    title: "Digital EHR, NAMASTE Portal & ICD-11 TM2 Documentation Certification",
    description: "Certification covering clinical informatics, standardized AYUSH nomenclature, and ICD-11 module 2 dual coding.",
    program_type: "certification",
    domain: "Digital Health & Clinical Informatics",
    delivery_mode: "online",
    duration: "2 Weeks",
    start_date: "2026-11-10T09:00:00.000Z",
    end_date: "2026-11-24T17:00:00.000Z",
    registration_deadline: "2026-11-05T23:59:59.000Z",
    capacity: 45,
    is_published: false,
    status: "draft",
    certificate_available: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000009",
    industry_profile_id: "22222222-0000-0000-0000-000000000002",
    company_name: "Patanjali Research Institute",
    title: "Ayurvedic Dietetics (Pathya-Apathya) & Clinical Nutrition Training",
    description: "Clinical dietary planning protocols. Registration closed for this cohort.",
    program_type: "training",
    domain: "Patient Counseling & Lifestyle Medicine",
    delivery_mode: "online",
    duration: "3 Weeks",
    start_date: "2026-08-01T09:00:00.000Z",
    end_date: "2026-08-21T17:00:00.000Z",
    registration_deadline: "2026-07-28T23:59:59.000Z",
    capacity: 35,
    is_published: false,
    status: "closed",
    certificate_available: true,
    created_at: "2026-07-15T00:00:00.000Z",
    updated_at: "2026-07-29T00:00:00.000Z",
  },
  {
    id: "88888888-0000-0000-0000-000000000010",
    industry_profile_id: "22222222-0000-0000-0000-000000000005",
    company_name: "Baidyanath Research Foundation",
    title: "Therapeutic Empathy & Holistic Counseling Mentorship Cohort 1",
    description: "Dedicated clinical communication cohort. Completed program archived for verification proofs.",
    program_type: "mentorship",
    domain: "Patient Counseling & Lifestyle Medicine",
    delivery_mode: "online",
    duration: "4 Weeks",
    start_date: "2026-07-01T09:00:00.000Z",
    end_date: "2026-07-28T17:00:00.000Z",
    registration_deadline: "2026-06-25T23:59:59.000Z",
    capacity: 20,
    is_published: false,
    status: "completed",
    certificate_available: true,
    created_at: "2026-06-15T00:00:00.000Z",
    updated_at: "2026-07-29T00:00:00.000Z",
  },
];

// Mapped Skills for Demo Programs
export const SEEDED_PROGRAM_SKILLS: LearningProgramSkill[] = [
  // Prog 1: Herbal Standardization (Certification)
  {
    id: "99999999-0000-0000-0000-000000000001",
    program_id: "88888888-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000003",
    target_level: "advanced",
    importance: 5,
    is_primary: true,
    learning_outcome: "Demonstrate rigorous TLC/HPTLC fingerprinting and pharmacopoeial standardization.",
    created_at: "2026-08-25T00:00:00.000Z",
  },
  {
    id: "99999999-0000-0000-0000-000000000002",
    program_id: "88888888-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000004",
    target_level: "intermediate",
    importance: 4,
    is_primary: false,
    learning_outcome: "Operate solvent extraction apparatus and analyze active phytochemical yields.",
    created_at: "2026-08-25T00:00:00.000Z",
  },

  // Prog 2: Panchakarma (Workshop)
  {
    id: "99999999-0000-0000-0000-000000000003",
    program_id: "88888888-0000-0000-0000-000000000002",
    skill_id: "22222222-0000-0000-0000-000000000001",
    target_level: "advanced",
    importance: 5,
    is_primary: true,
    learning_outcome: "Execute safe administration of clinical detoxification protocols and manage Vega vitals.",
    created_at: "2026-08-26T00:00:00.000Z",
  },

  // Prog 3: Clinical Trials GCP (Training)
  {
    id: "99999999-0000-0000-0000-000000000004",
    program_id: "88888888-0000-0000-0000-000000000003",
    skill_id: "22222222-0000-0000-0000-000000000005",
    target_level: "advanced",
    importance: 5,
    is_primary: true,
    learning_outcome: "Formulate GCP-compliant clinical trial designs and ethical clearance documentation.",
    created_at: "2026-08-27T00:00:00.000Z",
  },
  {
    id: "99999999-0000-0000-0000-000000000005",
    program_id: "88888888-0000-0000-0000-000000000003",
    skill_id: "22222222-0000-0000-0000-000000000006",
    target_level: "intermediate",
    importance: 3,
    is_primary: false,
    learning_outcome: "Perform systematic evidence synthesis using PRISMA rubrics.",
    created_at: "2026-08-27T00:00:00.000Z",
  },

  // Prog 4: Nadi Pariksha (Certification)
  {
    id: "99999999-0000-0000-0000-000000000006",
    program_id: "88888888-0000-0000-0000-000000000004",
    skill_id: "22222222-0000-0000-0000-000000000002",
    target_level: "advanced",
    importance: 5,
    is_primary: true,
    learning_outcome: "Accurately identify tri-dosha variations and constitutional imbalance through radial pulse diagnosis.",
    created_at: "2026-08-28T00:00:00.000Z",
  },

  // Prog 5: Systematic Review (Mentorship)
  {
    id: "99999999-0000-0000-0000-000000000007",
    program_id: "88888888-0000-0000-0000-000000000005",
    skill_id: "22222222-0000-0000-0000-000000000006",
    target_level: "intermediate",
    importance: 5,
    is_primary: true,
    learning_outcome: "Publish peer-reviewed literature reviews adhering to international PRISMA standards.",
    created_at: "2026-08-28T00:00:00.000Z",
  },

  // Prog 6: WHO-GMP (Training)
  {
    id: "99999999-0000-0000-0000-000000000008",
    program_id: "88888888-0000-0000-0000-000000000006",
    skill_id: "22222222-0000-0000-0000-000000000007",
    target_level: "advanced",
    importance: 5,
    is_primary: true,
    learning_outcome: "Maintain Schedule T audit compliance and quality batch manufacturing logs.",
    created_at: "2026-08-29T00:00:00.000Z",
  },
];

// Seeded Enrollments
export const SEEDED_DEMO_ENROLLMENTS: LearningEnrollment[] = [
  // Student 1 (Aarav Sharma) - Completed Program 1
  {
    id: "77777777-0000-0000-0000-000000000101",
    student_id: "11111111-0000-0000-0000-000000000001",
    program_id: "88888888-0000-0000-0000-000000000001",
    status: "completed",
    progress_percent: 100,
    enrolled_at: "2026-08-10T10:00:00.000Z",
    started_at: "2026-08-11T09:00:00.000Z",
    completed_at: "2026-08-26T16:00:00.000Z",
    certificate_url: "https://ayush-skillbridge.gov.in/certs/aarav-herbal-cert",
    certificate_reference: "CERT-AYUSH-2026-0801",
    student_notes: "Completed all 4 modules and submitted laboratory HPTLC chromatogram report.",
    created_at: "2026-08-10T10:00:00.000Z",
    updated_at: "2026-08-26T16:00:00.000Z",
  },
  // Student 1 - In Progress Program 3
  {
    id: "77777777-0000-0000-0000-000000000102",
    student_id: "11111111-0000-0000-0000-000000000001",
    program_id: "88888888-0000-0000-0000-000000000003",
    status: "in_progress",
    progress_percent: 60,
    enrolled_at: "2026-08-20T11:00:00.000Z",
    started_at: "2026-08-21T09:00:00.000Z",
    completed_at: null,
    certificate_url: null,
    certificate_reference: null,
    student_notes: "Studying clinical trial ethics clearance module.",
    created_at: "2026-08-20T11:00:00.000Z",
    updated_at: "2026-08-28T12:00:00.000Z",
  },
  // Student 1 - Enrolled Program 2
  {
    id: "77777777-0000-0000-0000-000000000103",
    student_id: "11111111-0000-0000-0000-000000000001",
    program_id: "88888888-0000-0000-0000-000000000002",
    status: "enrolled",
    progress_percent: 0,
    enrolled_at: "2026-08-29T14:00:00.000Z",
    started_at: null,
    completed_at: null,
    certificate_url: null,
    certificate_reference: null,
    student_notes: "Registered for upcoming Panchakarma clinical workshop.",
    created_at: "2026-08-29T14:00:00.000Z",
    updated_at: "2026-08-29T14:00:00.000Z",
  },
  // Student 2 (Ananya Verma) - In Progress Program 2
  {
    id: "77777777-0000-0000-0000-000000000104",
    student_id: "11111111-0000-0000-0000-000000000002",
    program_id: "88888888-0000-0000-0000-000000000002",
    status: "in_progress",
    progress_percent: 40,
    enrolled_at: "2026-08-22T09:00:00.000Z",
    started_at: "2026-08-23T10:00:00.000Z",
    completed_at: null,
    certificate_url: null,
    certificate_reference: null,
    student_notes: "Advancing Panchakarma practical knowledge.",
    created_at: "2026-08-22T09:00:00.000Z",
    updated_at: "2026-08-27T10:00:00.000Z",
  },
];

// Global in-memory storage layer
const globalLearningPrograms = new Map<string, LearningProgram & { company_name: string }>();
const globalProgramSkills = new Map<string, LearningProgramSkill>();
const globalEnrollments = new Map<string, LearningEnrollment>();

// Initialize Store
function initializeLearningStore() {
  if (globalLearningPrograms.size === 0) {
    for (const p of SEEDED_DEMO_PROGRAMS) {
      globalLearningPrograms.set(p.id, { ...p });
    }
    for (const s of SEEDED_PROGRAM_SKILLS) {
      globalProgramSkills.set(s.id, { ...s });
    }
    for (const e of SEEDED_DEMO_ENROLLMENTS) {
      globalEnrollments.set(e.id, { ...e });
    }
  }
}

// ------------------------------------------------------------------------------
// Store Query Functions
// ------------------------------------------------------------------------------

export function getStorePrograms(filter?: { domain?: string; program_type?: string; is_published_only?: boolean; industry_id?: string }): (LearningProgram & { company_name: string })[] {
  initializeLearningStore();
  let list = Array.from(globalLearningPrograms.values());

  if (filter?.is_published_only) {
    list = list.filter((p) => p.status === "published" && p.is_published);
  }

  if (filter?.industry_id) {
    list = list.filter((p) => p.industry_profile_id === filter.industry_id);
  }

  if (filter?.domain) {
    list = list.filter((p) => p.domain.toLowerCase().includes(filter.domain!.toLowerCase()));
  }

  if (filter?.program_type) {
    list = list.filter((p) => p.program_type === filter.program_type);
  }

  return list;
}

export function getStoreProgramById(programId: string): (LearningProgram & { company_name: string }) | null {
  initializeLearningStore();
  return globalLearningPrograms.get(programId) || null;
}

export function getStoreProgramSkills(programId: string): (LearningProgramSkill & { skill: Skill })[] {
  initializeLearningStore();
  return Array.from(globalProgramSkills.values())
    .filter((ps) => ps.program_id === programId)
    .map((ps) => ({
      ...ps,
      skill: DEMO_CANONICAL_SKILLS[ps.skill_id] || {
        id: ps.skill_id,
        category_id: "11111111-0000-0000-0000-000000000001",
        name: "Canonical AYUSH Skill",
        slug: "canonical-ayush-skill",
        description: "Standardized AYUSH skill competency.",
        skill_type: "core_domain",
        aliases: [],
        is_active: true,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
      },
    }));
}

export function getStoreEnrollmentsByStudent(studentId: string): (LearningEnrollment & { program?: LearningProgram & { company_name?: string } })[] {
  initializeLearningStore();
  return Array.from(globalEnrollments.values())
    .filter((e) => e.student_id === studentId)
    .map((e) => ({
      ...e,
      program: globalLearningPrograms.get(e.program_id),
    }))
    .sort((a, b) => new Date(b.enrolled_at).getTime() - new Date(a.enrolled_at).getTime());
}

export function getStoreEnrollmentByStudentAndProgram(studentId: string, programId: string): LearningEnrollment | null {
  initializeLearningStore();
  return (
    Array.from(globalEnrollments.values()).find(
      (e) => e.student_id === studentId && e.program_id === programId
    ) || null
  );
}

export function getStoreEnrollmentById(enrollmentId: string, studentId?: string): (LearningEnrollment & { program?: LearningProgram }) | null {
  initializeLearningStore();
  const e = globalEnrollments.get(enrollmentId);
  if (!e) return null;
  if (studentId && e.student_id !== studentId) return null;
  return {
    ...e,
    program: globalLearningPrograms.get(e.program_id),
  };
}

export function setStoreEnrollment(enrollment: LearningEnrollment) {
  initializeLearningStore();
  globalEnrollments.set(enrollment.id, { ...enrollment });
}

export function setStoreProgram(program: LearningProgram & { company_name: string }) {
  initializeLearningStore();
  globalLearningPrograms.set(program.id, { ...program });
}

export function setStoreProgramSkill(skill: LearningProgramSkill) {
  initializeLearningStore();
  globalProgramSkills.set(skill.id, { ...skill });
}

export function calculateStudentLearningSummary(enrollments: LearningEnrollment[]): StudentLearningSummary {
  return {
    totalEnrolled: enrollments.length,
    inProgress: enrollments.filter((e) => e.status === "in_progress" || e.status === "enrolled").length,
    completed: enrollments.filter((e) => e.status === "completed").length,
    certificatesEarned: enrollments.filter((e) => e.status === "completed" && Boolean(e.certificate_url || e.certificate_reference)).length,
  };
}

import type {
  StudentProject,
  StudentAchievement,
  StudentDocument,
  StudentPortfolioSettings,
} from "@/types/domain";

// ------------------------------------------------------------------------------
// Seeded Demo Projects
// ------------------------------------------------------------------------------
export const SEEDED_STUDENT_PROJECTS: StudentProject[] = [
  // Student 1 (Aarav Sharma) - Project 1 (Verified)
  {
    id: "eeeeeeee-0000-0000-0000-000000000001",
    student_id: "11111111-0000-0000-0000-000000000001",
    title: "Standardized Snehana & Swedana Protocol in Rheumatoid Arthritis (Amavata)",
    description: "Prospective clinical case documentation of 25 outpatient cases evaluating pre-procedure snehapana dosage titration, pulse assessment parameters, and symptom relief scoring aligned with ACR-20 criteria.",
    domain: "Panchakarma Clinical Protocols",
    role: "Lead Student Investigator",
    organization_name: "All India Institute of Ayurveda — Kayachikitsa OPD",
    project_url: "https://aiia.gov.in/research/amavata-clinical-protocol",
    start_date: "2026-01-10",
    end_date: "2026-06-30",
    verification_status: "verified",
    verified_by: "11111111-0000-0000-0000-000000000021", // Prof. K. Ramachandran
    verified_at: "2026-07-05T10:00:00.000Z",
    created_at: "2026-01-10T00:00:00.000Z",
    updated_at: "2026-07-05T10:00:00.000Z",
  },
  // Student 1 (Aarav Sharma) - Project 2 (Self-reported)
  {
    id: "eeeeeeee-0000-0000-0000-000000000002",
    student_id: "11111111-0000-0000-0000-000000000001",
    title: "Comparative Phytochemical Profiling of Classical Triphala Formulations",
    description: "Laboratory investigation performing high-performance thin-layer chromatography (HPTLC) fingerprinting to compare gallic acid and ellagic acid markers across aqueous and hydro-alcoholic extracts.",
    domain: "Herbal Formulation & Standardization",
    role: "Undergraduate Co-Investigator",
    organization_name: "Dravyaguna Analytical Chemistry Laboratory",
    project_url: null,
    start_date: "2026-03-01",
    end_date: "2026-05-15",
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    created_at: "2026-03-01T00:00:00.000Z",
    updated_at: "2026-03-01T00:00:00.000Z",
  },
  // Student 2 (Ananya Verma) - Project 1 (Self-reported)
  {
    id: "eeeeeeee-0000-0000-0000-000000000003",
    student_id: "11111111-0000-0000-0000-000000000002",
    title: "Quality Assurance Assays for Traditional Asava-Arishta Preparations",
    description: "Monitoring self-generated alcohol percentage and specific gravity during standard fermentation cycles using classical Dhataki Pushpa inoculants.",
    domain: "Quality Standards & Regulatory Compliance",
    role: "Student Analyst",
    organization_name: "Rasashastra Laboratory",
    project_url: null,
    start_date: "2026-02-15",
    end_date: "2026-04-20",
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    created_at: "2026-02-15T00:00:00.000Z",
    updated_at: "2026-02-15T00:00:00.000Z",
  },
  // Student 4 (Kabir Singh) - Project 1 (Self-reported)
  {
    id: "eeeeeeee-0000-0000-0000-000000000004",
    student_id: "11111111-0000-0000-0000-000000000004",
    title: "Digital Herbarium of Medico-Botanical Flora of Western Ghats",
    description: "Field collection, photographic documentation, and botanical taxonomic classification of 120 medicinal plant species according to the Ayurvedic Pharmacopoeia of India (API).",
    domain: "Dravyaguna & Botanical Taxonomy",
    role: "Field Researcher",
    organization_name: "Western Ghats Ethnomedicinal Survey Team",
    project_url: "https://ayush-herbarium.demo.in/western-ghats",
    start_date: "2025-11-01",
    end_date: "2026-03-31",
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    created_at: "2025-11-01T00:00:00.000Z",
    updated_at: "2025-11-01T00:00:00.000Z",
  },
];

// ------------------------------------------------------------------------------
// Seeded Demo Achievements
// ------------------------------------------------------------------------------
export const SEEDED_STUDENT_ACHIEVEMENTS: StudentAchievement[] = [
  // Student 1 (Aarav Sharma) - Achievement 1 (Verified)
  {
    id: "ffffffff-0000-0000-0000-000000000001",
    student_id: "11111111-0000-0000-0000-000000000001",
    title: "Gold Medal — National AYUSH Clinical Innovation Challenge 2026",
    description: "Awarded 1st prize for developing a digitized Nadi Pariksha waveform recording method for standardized multi-center clinical trials.",
    achievement_type: "innovation",
    issuer: "Ministry of AYUSH & All India Institute of Ayurveda",
    achievement_date: "2026-07-28",
    reference_url: "https://ayush.gov.in/awards/clinical-innovation-2026",
    verification_status: "verified",
    verified_by: "11111111-0000-0000-0000-000000000041", // Ministry Admin
    verified_at: "2026-07-30T14:00:00.000Z",
    created_at: "2026-07-28T00:00:00.000Z",
    updated_at: "2026-07-30T14:00:00.000Z",
  },
  // Student 1 (Aarav Sharma) - Achievement 2 (Self-reported)
  {
    id: "ffffffff-0000-0000-0000-000000000002",
    student_id: "11111111-0000-0000-0000-000000000001",
    title: "Oral Research Presentation on Pulse Wave Telemetry at WAC 2026",
    description: "Delivered scientific oral presentation in the Clinical Diagnosis & Prognostics track at the 10th World Ayurveda Congress.",
    achievement_type: "presentation",
    issuer: "World Ayurveda Congress Scientific Committee",
    achievement_date: "2026-05-12",
    reference_url: null,
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    created_at: "2026-05-12T00:00:00.000Z",
    updated_at: "2026-05-12T00:00:00.000Z",
  },
  // Student 3 (Riya Patel) - Achievement 1 (Self-reported)
  {
    id: "ffffffff-0000-0000-0000-000000000003",
    student_id: "11111111-0000-0000-0000-000000000003",
    title: "Certified International Day of Yoga Youth Ambassador 2026",
    description: "Led institutional youth wellness workshops demonstrating evidence-based Common Yoga Protocol routines.",
    achievement_type: "volunteering",
    issuer: "Morarji Desai National Institute of Yoga (MDNIY)",
    achievement_date: "2026-06-21",
    reference_url: null,
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    created_at: "2026-06-21T00:00:00.000Z",
    updated_at: "2026-06-21T00:00:00.000Z",
  },
];

// ------------------------------------------------------------------------------
// Seeded Demo Secure Documents Metadata
// ------------------------------------------------------------------------------
export const SEEDED_STUDENT_DOCUMENTS: StudentDocument[] = [
  // Student 1 (Aarav Sharma) - Resume
  {
    id: "10101010-0000-0000-0000-000000000001",
    student_id: "11111111-0000-0000-0000-000000000001",
    document_type: "resume",
    title: "Aarav Sharma — Official Verified CV & Skill Portfolio",
    file_name: "Aarav_Sharma_CV_Verified_2026.pdf",
    storage_path: "student-documents/11111111-0000-0000-0000-000000000001/Aarav_Sharma_CV_Verified_2026.pdf",
    mime_type: "application/pdf",
    file_size: 245760, // 240 KB
    verification_status: "verified",
    verified_by: "11111111-0000-0000-0000-000000000021",
    verified_at: "2026-08-01T10:00:00.000Z",
    uploaded_at: "2026-07-15T09:00:00.000Z",
    created_at: "2026-07-15T09:00:00.000Z",
    updated_at: "2026-08-01T10:00:00.000Z",
  },
  // Student 1 (Aarav Sharma) - Academic Record
  {
    id: "10101010-0000-0000-0000-000000000002",
    student_id: "11111111-0000-0000-0000-000000000001",
    document_type: "academic_record",
    title: "BAMS Consolidated Semester Grade Sheet (Semesters I–VII)",
    file_name: "Aarav_Sharma_BAMS_Transcript_Consolidated.pdf",
    storage_path: "student-documents/11111111-0000-0000-0000-000000000001/Aarav_Sharma_BAMS_Transcript_Consolidated.pdf",
    mime_type: "application/pdf",
    file_size: 1258291, // 1.2 MB
    verification_status: "verified",
    verified_by: "11111111-0000-0000-0000-000000000031", // AIIA Dean Office
    verified_at: "2026-07-20T12:00:00.000Z",
    uploaded_at: "2026-07-18T11:00:00.000Z",
    created_at: "2026-07-18T11:00:00.000Z",
    updated_at: "2026-07-20T12:00:00.000Z",
  },
  // Student 1 (Aarav Sharma) - Clinical Certificate
  {
    id: "10101010-0000-0000-0000-000000000003",
    student_id: "11111111-0000-0000-0000-000000000001",
    document_type: "certificate",
    title: "NABH / AYUSH Standardized Panchakarma Procedural Certification",
    file_name: "Panchakarma_Clinical_Competency_Certificate_Aarav.pdf",
    storage_path: "student-documents/11111111-0000-0000-0000-000000000001/Panchakarma_Clinical_Competency_Certificate_Aarav.pdf",
    mime_type: "application/pdf",
    file_size: 870400, // 850 KB
    verification_status: "verified",
    verified_by: "11111111-0000-0000-0000-000000000021",
    verified_at: "2026-08-05T15:00:00.000Z",
    uploaded_at: "2026-08-04T10:30:00.000Z",
    created_at: "2026-08-04T10:30:00.000Z",
    updated_at: "2026-08-05T15:00:00.000Z",
  },
  // Student 2 (Ananya Verma) - Resume
  {
    id: "10101010-0000-0000-0000-000000000004",
    student_id: "11111111-0000-0000-0000-000000000002",
    document_type: "resume",
    title: "Ananya Verma — Academic Resume Draft",
    file_name: "Ananya_Verma_Resume_Draft.pdf",
    storage_path: "student-documents/11111111-0000-0000-0000-000000000002/Ananya_Verma_Resume_Draft.pdf",
    mime_type: "application/pdf",
    file_size: 184320, // 180 KB
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    uploaded_at: "2026-08-10T14:00:00.000Z",
    created_at: "2026-08-10T14:00:00.000Z",
    updated_at: "2026-08-10T14:00:00.000Z",
  },
  // Student 4 (Kabir Singh) - Resume
  {
    id: "10101010-0000-0000-0000-000000000005",
    student_id: "11111111-0000-0000-0000-000000000004",
    document_type: "resume",
    title: "Kabir Singh — Botanical Taxonomy & Pharmacology CV",
    file_name: "Kabir_Singh_Botanical_CV.pdf",
    storage_path: "student-documents/11111111-0000-0000-0000-000000000004/Kabir_Singh_Botanical_CV.pdf",
    mime_type: "application/pdf",
    file_size: 317440, // 310 KB
    verification_status: "unverified",
    verified_by: null,
    verified_at: null,
    uploaded_at: "2026-08-12T16:00:00.000Z",
    created_at: "2026-08-12T16:00:00.000Z",
    updated_at: "2026-08-12T16:00:00.000Z",
  },
];

// ------------------------------------------------------------------------------
// Seeded Demo Portfolio Settings
// ------------------------------------------------------------------------------
export const SEEDED_PORTFOLIO_SETTINGS: StudentPortfolioSettings[] = [
  {
    id: "20202020-0000-0000-0000-000000000001",
    student_id: "11111111-0000-0000-0000-000000000001",
    is_public: true,
    share_token: "aarav-sharma-aiia-2026",
    show_cgpa: true,
    show_contact: false,
    show_assessments: true,
    show_projects: true,
    show_achievements: true,
    show_certifications: true,
    created_at: "2026-08-01T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
  {
    id: "20202020-0000-0000-0000-000000000002",
    student_id: "11111111-0000-0000-0000-000000000002",
    is_public: false,
    share_token: "ananya-verma-2026",
    show_cgpa: false,
    show_contact: false,
    show_assessments: true,
    show_projects: true,
    show_achievements: true,
    show_certifications: true,
    created_at: "2026-08-02T00:00:00.000Z",
    updated_at: "2026-08-02T00:00:00.000Z",
  },
  {
    id: "20202020-0000-0000-0000-000000000003",
    student_id: "11111111-0000-0000-0000-000000000003",
    is_public: false,
    share_token: "riya-patel-2026",
    show_cgpa: false,
    show_contact: false,
    show_assessments: true,
    show_projects: true,
    show_achievements: true,
    show_certifications: true,
    created_at: "2026-08-03T00:00:00.000Z",
    updated_at: "2026-08-03T00:00:00.000Z",
  },
  {
    id: "20202020-0000-0000-0000-000000000004",
    student_id: "11111111-0000-0000-0000-000000000004",
    is_public: true,
    share_token: "kabir-singh-2026",
    show_cgpa: false,
    show_contact: false,
    show_assessments: true,
    show_projects: true,
    show_achievements: true,
    show_certifications: true,
    created_at: "2026-08-04T00:00:00.000Z",
    updated_at: "2026-08-04T00:00:00.000Z",
  },
  {
    id: "20202020-0000-0000-0000-000000000005",
    student_id: "11111111-0000-0000-0000-000000000005",
    is_public: false,
    share_token: "meera-nair-2026",
    show_cgpa: false,
    show_contact: false,
    show_assessments: false,
    show_projects: false,
    show_achievements: false,
    show_certifications: false,
    created_at: "2026-08-05T00:00:00.000Z",
    updated_at: "2026-08-05T00:00:00.000Z",
  },
];

// Global in-memory storage maps
const globalStudentProjects = new Map<string, StudentProject>();
const globalStudentAchievements = new Map<string, StudentAchievement>();
const globalStudentDocuments = new Map<string, StudentDocument>();
const globalPortfolioSettings = new Map<string, StudentPortfolioSettings>();

let storeInitialized = false;

function initializePortfolioStore() {
  if (!storeInitialized) {
    SEEDED_STUDENT_PROJECTS.forEach((p) => globalStudentProjects.set(p.id, { ...p }));
    SEEDED_STUDENT_ACHIEVEMENTS.forEach((a) => globalStudentAchievements.set(a.id, { ...a }));
    SEEDED_STUDENT_DOCUMENTS.forEach((d) => globalStudentDocuments.set(d.id, { ...d }));
    SEEDED_PORTFOLIO_SETTINGS.forEach((s) => globalPortfolioSettings.set(s.student_id, { ...s }));
    storeInitialized = true;
  }
}

// ------------------------------------------------------------------------------
// Store Read & Write Accessors
// ------------------------------------------------------------------------------

export function getStoreStudentProjects(studentId?: string): StudentProject[] {
  initializePortfolioStore();
  const all = Array.from(globalStudentProjects.values());
  if (studentId) return all.filter((p) => p.student_id === studentId);
  return all;
}

export function getStoreStudentProjectById(id: string): StudentProject | null {
  initializePortfolioStore();
  return globalStudentProjects.get(id) || null;
}

export function addStoreStudentProject(project: StudentProject) {
  initializePortfolioStore();
  globalStudentProjects.set(project.id, { ...project });
}
export const setStoreStudentProject = addStoreStudentProject;

export function updateStoreStudentProject(project: StudentProject) {
  initializePortfolioStore();
  globalStudentProjects.set(project.id, { ...project });
}

export function deleteStoreStudentProject(id: string) {
  initializePortfolioStore();
  globalStudentProjects.delete(id);
}

export function getStoreStudentAchievements(studentId?: string): StudentAchievement[] {
  initializePortfolioStore();
  const all = Array.from(globalStudentAchievements.values());
  if (studentId) return all.filter((a) => a.student_id === studentId);
  return all;
}

export function getStoreStudentAchievementById(id: string): StudentAchievement | null {
  initializePortfolioStore();
  return globalStudentAchievements.get(id) || null;
}

export function addStoreStudentAchievement(achievement: StudentAchievement) {
  initializePortfolioStore();
  globalStudentAchievements.set(achievement.id, { ...achievement });
}
export const setStoreStudentAchievement = addStoreStudentAchievement;

export function updateStoreStudentAchievement(achievement: StudentAchievement) {
  initializePortfolioStore();
  globalStudentAchievements.set(achievement.id, { ...achievement });
}

export function deleteStoreStudentAchievement(id: string) {
  initializePortfolioStore();
  globalStudentAchievements.delete(id);
}

export function getStoreStudentDocuments(studentId?: string): StudentDocument[] {
  initializePortfolioStore();
  const all = Array.from(globalStudentDocuments.values());
  if (studentId) return all.filter((d) => d.student_id === studentId);
  return all;
}

export function getStoreStudentDocumentById(id: string): StudentDocument | null {
  initializePortfolioStore();
  return globalStudentDocuments.get(id) || null;
}

export function addStoreStudentDocument(document: StudentDocument) {
  initializePortfolioStore();
  globalStudentDocuments.set(document.id, { ...document });
}
export const setStoreStudentDocument = addStoreStudentDocument;

export function deleteStoreStudentDocument(id: string) {
  initializePortfolioStore();
  globalStudentDocuments.delete(id);
}

export function generateSecureShareToken(): string {
  return `sec_port_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

export function getStorePortfolioSettings(studentId: string): StudentPortfolioSettings {
  initializePortfolioStore();
  let settings = globalPortfolioSettings.get(studentId);
  if (!settings) {
    settings = {
      id: crypto.randomUUID(),
      student_id: studentId,
      is_public: false,
      share_token: generateSecureShareToken(),
      show_cgpa: false,
      show_contact: false,
      show_assessments: true,
      show_projects: true,
      show_achievements: true,
      show_certifications: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    globalPortfolioSettings.set(studentId, settings);
  }
  return settings;
}

export function getStorePortfolioSettingsByToken(shareToken: string): StudentPortfolioSettings | null {
  initializePortfolioStore();
  return (
    Array.from(globalPortfolioSettings.values()).find(
      (s) => s.share_token.toLowerCase() === shareToken.toLowerCase()
    ) || null
  );
}

export function setStorePortfolioSettings(settings: StudentPortfolioSettings) {
  initializePortfolioStore();
  globalPortfolioSettings.set(settings.student_id, { ...settings });
}

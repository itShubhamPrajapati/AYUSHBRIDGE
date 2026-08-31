import type {
  CollaborationOpportunity,
  CollaborationOpportunitySkill,
  FacultyCollaborationApplication,
  CollaborationParticipation,
  FacultyCollaborationSummary,
  OrganizerCollaborationSummary,
  Skill,
} from "@/types/domain";
import { DEMO_CANONICAL_SKILLS } from "@/lib/learning/learning-store";

// 12 Deterministic Demo Collaboration Opportunities
export const SEEDED_COLLABORATION_OPPORTUNITIES: CollaborationOpportunity[] = [
  // 1. Faculty Internship (Industry 1 - Dabur R&D)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000001",
    organizer_profile_id: "11111111-0000-0000-0000-000000000011",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Dabur Research & Development",
    title: "Senior Faculty Summer Research Internship in Standardization & HPTLC",
    description: "Immersive 8-week industrial faculty residency working alongside Dabur Senior Scientists on modern chromatography, botanical quality assurance protocols, and Schedule T regulatory manufacturing pipelines.",
    collaboration_type: "faculty_internship",
    domain: "Herbal Formulation & Pharmacology",
    delivery_mode: "hybrid",
    duration: "8 Weeks",
    start_date: "2026-10-01T09:00:00.000Z",
    end_date: "2026-11-26T17:00:00.000Z",
    registration_deadline: "2026-09-25T23:59:59.000Z",
    capacity: 6,
    eligibility_description: "Open to AYUSH faculty members with at least 3 years teaching/research experience in Dravyaguna, Rasashastra, or Pharmacology.",
    required_qualification: "MD/MS (Ayurveda) or PhD in Pharmacognosy / Pharmacology",
    required_department: "Dravyaguna / Rasashastra",
    min_experience_years: 3,
    status: "published",
    is_published: true,
    created_at: "2026-08-20T00:00:00.000Z",
    updated_at: "2026-08-20T00:00:00.000Z",
  },
  // 2. Faculty Internship (Industry 3 - Himalaya)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000002",
    organizer_profile_id: "11111111-0000-0000-0000-000000000013",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Himalaya Wellness Company",
    title: "Clinical Trial Protocol Design & GCP Faculty Sabbatical Internship",
    description: "6-week clinical research fellowship focused on clinical trial design, ethical committee filings, and Good Clinical Practice (GCP) auditing for herbal nutraceuticals.",
    collaboration_type: "faculty_internship",
    domain: "Evidence-Based Research & Trials",
    delivery_mode: "on_site",
    duration: "6 Weeks",
    start_date: "2026-10-15T09:00:00.000Z",
    end_date: "2026-11-30T17:00:00.000Z",
    registration_deadline: "2026-10-01T23:59:59.000Z",
    capacity: 4,
    eligibility_description: "Open to clinical faculty members engaged in postgraduate clinical research supervision.",
    required_qualification: "MD (Kayachikitsa / Shalya / Kaumarbhritya)",
    required_department: "Kayachikitsa",
    min_experience_years: 4,
    status: "published",
    is_published: true,
    created_at: "2026-08-21T00:00:00.000Z",
    updated_at: "2026-08-21T00:00:00.000Z",
  },
  // 3. Industrial Training (Industry 2 - Patanjali)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000003",
    organizer_profile_id: "11111111-0000-0000-0000-000000000012",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Patanjali Research Institute",
    title: "Advanced Phytochemical Isolation & Industrial Scale-Up Training",
    description: "Intensive 4-week training in pilot extraction, rotary evaporation, supercritical CO2 extraction, and analytical validation for academic educators.",
    collaboration_type: "industrial_training",
    domain: "Herbal Formulation & Pharmacology",
    delivery_mode: "hybrid",
    duration: "4 Weeks",
    start_date: "2026-10-05T09:00:00.000Z",
    end_date: "2026-11-02T17:00:00.000Z",
    registration_deadline: "2026-09-28T23:59:59.000Z",
    capacity: 10,
    eligibility_description: "Faculty teaching BAMS / MD curricula in phytochemistry and herbal formulation.",
    required_qualification: "Postgraduate Degree in AYUSH discipline",
    required_department: "Dravyaguna / Rasashastra",
    min_experience_years: 2,
    status: "published",
    is_published: true,
    created_at: "2026-08-22T00:00:00.000Z",
    updated_at: "2026-08-22T00:00:00.000Z",
  },
  // 4. Industrial Training (Industry 1 - Dabur)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000004",
    organizer_profile_id: "11111111-0000-0000-0000-000000000011",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Dabur Research & Development",
    title: "Schedule T & WHO-GMP Quality Audit Masterclass for Educators",
    description: "Hands-on regulatory compliance practicum covering batch manufacturing records, stability chambers, microbial limits, and heavy metal testing.",
    collaboration_type: "industrial_training",
    domain: "Quality Standards & Regulatory Compliance",
    delivery_mode: "online",
    duration: "3 Weeks",
    start_date: "2026-10-10T10:00:00.000Z",
    end_date: "2026-10-31T18:00:00.000Z",
    registration_deadline: "2026-10-05T23:59:59.000Z",
    capacity: 25,
    eligibility_description: "Open to all AYUSH university and college faculty.",
    required_qualification: "BAMS / BHMS / BUMS / BSMS with faculty appointment",
    required_department: "All Departments",
    min_experience_years: 1,
    status: "published",
    is_published: true,
    created_at: "2026-08-23T00:00:00.000Z",
    updated_at: "2026-08-23T00:00:00.000Z",
  },
  // 5. Faculty Development Program (FDP) (Institution 1 - AIIA)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000005",
    organizer_profile_id: "11111111-0000-0000-0000-000000000031",
    organizer_institution_id: "44444444-0000-0000-0000-000000000001",
    organizer_type: "institution",
    organization_name: "All India Institute of Ayurveda",
    title: "National FDP: Evidence-Based Pedagogies in Panchakarma Clinical Training",
    description: "Comprehensive 2-week National Faculty Development Program on objective clinical competency assessment, bedside OSCE evaluations, and standardized procedure rubrics.",
    collaboration_type: "fdp",
    domain: "Clinical & Diagnostic Procedures",
    delivery_mode: "hybrid",
    duration: "2 Weeks",
    start_date: "2026-09-15T09:00:00.000Z",
    end_date: "2026-09-30T17:00:00.000Z",
    registration_deadline: "2026-09-10T23:59:59.000Z",
    capacity: 30,
    eligibility_description: "Recognized faculty in Panchakarma and Kayachikitsa departments.",
    required_qualification: "MD (Panchakarma / Kayachikitsa)",
    required_department: "Panchakarma / Kayachikitsa",
    min_experience_years: 2,
    status: "published",
    is_published: true,
    created_at: "2026-08-24T00:00:00.000Z",
    updated_at: "2026-08-24T00:00:00.000Z",
  },
  // 6. Consultancy Opportunity (Industry 4 - Hamdard)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000006",
    organizer_profile_id: "11111111-0000-0000-0000-000000000014",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Hamdard Laboratories",
    title: "Academic Consultancy: Formulation Optimization of Unani Hepatoprotective Syrup",
    description: "Industry advisory consultancy seeking academic expert in Unani pharmacology (Ilmul Advia) to review stability assays and therapeutic dosage titration.",
    collaboration_type: "consultancy",
    domain: "Herbal Formulation & Pharmacology",
    delivery_mode: "online",
    duration: "3 Months",
    start_date: "2026-10-01T09:00:00.000Z",
    end_date: "2026-12-31T17:00:00.000Z",
    registration_deadline: "2026-09-20T23:59:59.000Z",
    capacity: 2,
    eligibility_description: "Senior academicians with published research in Unani polyherbal formulations.",
    required_qualification: "MD / PhD in Ilmul Advia or Pharmacology",
    required_department: "Ilmul Advia",
    min_experience_years: 5,
    status: "published",
    is_published: true,
    created_at: "2026-08-24T00:00:00.000Z",
    updated_at: "2026-08-24T00:00:00.000Z",
  },
  // 7. Research Collaboration (Industry 5 & Institution 3 - Santhigiri / NIUM)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000007",
    organizer_profile_id: "11111111-0000-0000-0000-000000000015",
    organizer_institution_id: "44444444-0000-0000-0000-000000000003",
    organizer_type: "industry",
    organization_name: "Santhigiri Healthcare",
    title: "Joint Clinical Research Project on Siddha-Ayurveda Anti-inflammatory Formulations",
    description: "Multi-center observational study evaluating clinical efficacy and safety markers of standardized traditional formulations in osteoarthritis management.",
    collaboration_type: "research_collaboration",
    domain: "Evidence-Based Research & Trials",
    delivery_mode: "hybrid",
    duration: "6 Months",
    start_date: "2026-06-01T09:00:00.000Z",
    end_date: "2026-12-01T17:00:00.000Z",
    registration_deadline: "2026-05-25T23:59:59.000Z",
    capacity: 8,
    eligibility_description: "Faculty with active hospital attachment and clinical trial experience.",
    required_qualification: "MD / PhD in clinical discipline",
    required_department: "Kayachikitsa / Gunapadam",
    min_experience_years: 3,
    status: "published",
    is_published: true,
    created_at: "2026-05-15T00:00:00.000Z",
    updated_at: "2026-05-15T00:00:00.000Z",
  },
  // 8. Mentorship Program (Industry 2 - Patanjali)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000008",
    organizer_profile_id: "11111111-0000-0000-0000-000000000012",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Patanjali Research Institute",
    title: "Industry-to-Academia Research Mentorship Cohort 2026",
    description: "Structured 1-on-1 mentorship connecting senior industrial scientists with junior AYUSH faculty to guide grant writing, patent filings, and journal publications.",
    collaboration_type: "mentorship",
    domain: "Evidence-Based Research & Trials",
    delivery_mode: "online",
    duration: "12 Weeks",
    start_date: "2026-10-01T10:00:00.000Z",
    end_date: "2026-12-24T18:00:00.000Z",
    registration_deadline: "2026-09-26T23:59:59.000Z",
    capacity: 12,
    eligibility_description: "Assistant Professors and junior lecturers in AYUSH institutions.",
    required_qualification: "Postgraduate Degree in AYUSH discipline",
    required_department: "All Departments",
    min_experience_years: 1,
    status: "published",
    is_published: true,
    created_at: "2026-08-25T00:00:00.000Z",
    updated_at: "2026-08-25T00:00:00.000Z",
  },
  // 9. Interactive Workshop (Institution 2 - MDNIY)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000009",
    organizer_profile_id: "11111111-0000-0000-0000-000000000032",
    organizer_institution_id: "44444444-0000-0000-0000-000000000002",
    organizer_type: "institution",
    organization_name: "Morarji Desai National Institute of Yoga",
    title: "Evidence-Based Yoga Therapy & Autonomic Biomarkers Workshop for Academicians",
    description: "3-day hands-on workshop on HRV telemetry, respiratory gas analysis, and standardized therapeutic yoga protocols in clinical trials.",
    collaboration_type: "workshop",
    domain: "Patient Counseling & Lifestyle Medicine",
    delivery_mode: "on_site",
    duration: "3 Days",
    start_date: "2026-10-20T09:00:00.000Z",
    end_date: "2026-10-23T17:00:00.000Z",
    registration_deadline: "2026-10-15T23:59:59.000Z",
    capacity: 20,
    eligibility_description: "Faculty in Yoga, Swasthavritta, and Integrative Medicine.",
    required_qualification: "BNYS / MD (Yoga & Naturopathy) / MD (Swasthavritta)",
    required_department: "Yoga / Swasthavritta",
    min_experience_years: 1,
    status: "published",
    is_published: true,
    created_at: "2026-08-26T00:00:00.000Z",
    updated_at: "2026-08-26T00:00:00.000Z",
  },
  // 10. Live Industry Project (Draft - Industry 1)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000010",
    organizer_profile_id: "11111111-0000-0000-0000-000000000011",
    organizer_institution_id: null,
    organizer_type: "industry",
    organization_name: "Dabur Research & Development",
    title: "Live Industry Project: Herbal Bio-availability Enhancers & Pharmacokinetics",
    description: "Collaborative laboratory project investigating piperine-synergized formulations. Draft pending final protocol clearance.",
    collaboration_type: "live_industry_project",
    domain: "Herbal Formulation & Pharmacology",
    delivery_mode: "hybrid",
    duration: "4 Months",
    start_date: "2026-11-01T09:00:00.000Z",
    end_date: "2027-02-28T17:00:00.000Z",
    registration_deadline: "2026-10-20T23:59:59.000Z",
    capacity: 4,
    eligibility_description: "Pharmacology & Dravyaguna faculty with lab analytical experience.",
    required_qualification: "MD / PhD in Pharmacology",
    required_department: "Dravyaguna / Pharmacology",
    min_experience_years: 3,
    status: "draft",
    is_published: false,
    created_at: "2026-08-27T00:00:00.000Z",
    updated_at: "2026-08-27T00:00:00.000Z",
  },
  // 11. Guest Lecture Series (Closed - Institution 4)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000011",
    organizer_profile_id: "11111111-0000-0000-0000-000000000034",
    organizer_institution_id: "44444444-0000-0000-0000-000000000004",
    organizer_type: "institution",
    organization_name: "National Institute of Siddha",
    title: "Distinguished Guest Lecture Series on Siddha Varma Anatomy",
    description: "Invited academic guest lecture series on vital points (Varma Pulligal) and neurological rehabilitation. Registrations closed for this academic term.",
    collaboration_type: "guest_lecture",
    domain: "Clinical & Diagnostic Procedures",
    delivery_mode: "online",
    duration: "4 Days",
    start_date: "2026-08-10T09:00:00.000Z",
    end_date: "2026-08-14T17:00:00.000Z",
    registration_deadline: "2026-08-05T23:59:59.000Z",
    capacity: 50,
    eligibility_description: "Siddha and Ayurveda anatomy faculty.",
    required_qualification: "Postgraduate Degree in Siddha / Ayurveda",
    required_department: "Rachana Sharir / Maruthuvam",
    min_experience_years: 2,
    status: "closed",
    is_published: false,
    created_at: "2026-07-20T00:00:00.000Z",
    updated_at: "2026-08-06T00:00:00.000Z",
  },
  // 12. Innovation Challenge (Completed - Institution 1)
  {
    id: "aaaaaaaa-0000-0000-0000-000000000012",
    organizer_profile_id: "11111111-0000-0000-0000-000000000031",
    organizer_institution_id: "44444444-0000-0000-0000-000000000001",
    organizer_type: "institution",
    organization_name: "All India Institute of Ayurveda",
    title: "National AYUSH Digital Health Innovation Challenge 2026",
    description: "Academic hackathon for faculty and student teams to develop AI-assisted NAMASTE EHR terminology solutions. Concluded and outcomes archived.",
    collaboration_type: "innovation_challenge",
    domain: "Digital Health & Clinical Informatics",
    delivery_mode: "hybrid",
    duration: "1 Month",
    start_date: "2026-07-01T09:00:00.000Z",
    end_date: "2026-07-31T17:00:00.000Z",
    registration_deadline: "2026-06-25T23:59:59.000Z",
    capacity: 15,
    eligibility_description: "Faculty leads with biomedical informatics interests.",
    required_qualification: "Faculty appointment in AYUSH institution",
    required_department: "All Departments",
    min_experience_years: 2,
    status: "completed",
    is_published: false,
    created_at: "2026-06-10T00:00:00.000Z",
    updated_at: "2026-08-01T00:00:00.000Z",
  },
];

// Mapped Skills for Collaboration Opportunities
export const SEEDED_COLLABORATION_SKILLS: CollaborationOpportunitySkill[] = [
  {
    id: "bbbbbbbb-0000-0000-0000-000000000001",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000001", // Dabur Internship
    skill_id: "22222222-0000-0000-0000-000000000003", // Herbal Drug Standardization
    minimum_level: "advanced",
    importance: 5,
    is_primary: true,
    created_at: "2026-08-20T00:00:00.000Z",
  },
  {
    id: "bbbbbbbb-0000-0000-0000-000000000002",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000004", // Phytochemical Extraction
    minimum_level: "intermediate",
    importance: 4,
    is_primary: false,
    created_at: "2026-08-20T00:00:00.000Z",
  },
  {
    id: "bbbbbbbb-0000-0000-0000-000000000003",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000002", // Himalaya Internship
    skill_id: "22222222-0000-0000-0000-000000000005", // Clinical Trials
    minimum_level: "advanced",
    importance: 5,
    is_primary: true,
    created_at: "2026-08-21T00:00:00.000Z",
  },
  {
    id: "bbbbbbbb-0000-0000-0000-000000000004",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000005", // AIIA FDP
    skill_id: "22222222-0000-0000-0000-000000000001", // Panchakarma Protocol
    minimum_level: "advanced",
    importance: 5,
    is_primary: true,
    created_at: "2026-08-24T00:00:00.000Z",
  },
  {
    id: "bbbbbbbb-0000-0000-0000-000000000005",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000007", // Santhigiri Research
    skill_id: "22222222-0000-0000-0000-000000000005", // Clinical Trials
    minimum_level: "intermediate",
    importance: 5,
    is_primary: true,
    created_at: "2026-05-15T00:00:00.000Z",
  },
];

// Seeded Faculty Applications Matching Prompt Requirements
export const SEEDED_FACULTY_APPLICATIONS: FacultyCollaborationApplication[] = [
  // Faculty 1 (Prof. K. Ramachandran): Accepted FDP (Opportunity 5)
  {
    id: "cccccccc-0000-0000-0000-000000000001",
    faculty_id: "11111111-0000-0000-0000-000000000021",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000005",
    status: "accepted",
    cover_note: "Applying as Senior Kayachikitsa faculty to contribute to national clinical pedagogy benchmarks.",
    experience_years: 20,
    specialization: "Kayachikitsa & Panchakarma Clinical Protocols",
    applied_at: "2026-08-25T10:00:00.000Z",
    updated_at: "2026-08-28T14:00:00.000Z",
    created_at: "2026-08-25T10:00:00.000Z",
  },
  // Faculty 2 (Dr. Vandana Joshi): Under Review Industrial Training (Opportunity 3)
  {
    id: "cccccccc-0000-0000-0000-000000000002",
    faculty_id: "11111111-0000-0000-0000-000000000022",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000003",
    status: "under_review",
    cover_note: "Seeking industrial scale-up exposure to modernize laboratory teaching modules.",
    experience_years: 12,
    specialization: "Dravyaguna Vignana & Phytochemical Standardization",
    applied_at: "2026-08-26T11:30:00.000Z",
    updated_at: "2026-08-27T09:00:00.000Z",
    created_at: "2026-08-26T11:30:00.000Z",
  },
  // Faculty 3 (Dr. Ishwar Basavaraddi): Rejected Consultancy (Opportunity 6)
  {
    id: "cccccccc-0000-0000-0000-000000000003",
    faculty_id: "11111111-0000-0000-0000-000000000023",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000006",
    status: "rejected",
    cover_note: "Expressing interest in lifestyle and wellness formulation advisory.",
    experience_years: 18,
    specialization: "Yoga Therapy & Wellness Protocols",
    applied_at: "2026-08-25T12:00:00.000Z",
    updated_at: "2026-08-27T16:00:00.000Z",
    created_at: "2026-08-25T12:00:00.000Z",
  },
  // Faculty 4 (Prof. Abdul Mannan): Completed Research Collaboration (Opportunity 7)
  {
    id: "cccccccc-0000-0000-0000-000000000004",
    faculty_id: "11111111-0000-0000-0000-000000000024",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000007",
    status: "completed",
    cover_note: "Collaborating as Principal Co-Investigator from NIUM for joint multi-center trial.",
    experience_years: 15,
    specialization: "Ilmul Advia & Traditional Drug Standardization",
    applied_at: "2026-05-20T09:00:00.000Z",
    updated_at: "2026-08-20T17:00:00.000Z",
    created_at: "2026-05-20T09:00:00.000Z",
  },
];

// Seeded Participation Records
export const SEEDED_COLLABORATION_PARTICIPATION: CollaborationParticipation[] = [
  // Faculty 1: Accepted FDP Participation (In Progress)
  {
    id: "dddddddd-0000-0000-0000-000000000001",
    application_id: "cccccccc-0000-0000-0000-000000000001",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000005",
    faculty_id: "11111111-0000-0000-0000-000000000021",
    participation_status: "in_progress",
    started_at: "2026-09-15T09:00:00.000Z",
    completed_at: null,
    outcome: null,
    outcome_reference: null,
    organizer_notes: "Accepted participant for AIIA Panchakarma National FDP cohort.",
    created_at: "2026-08-28T14:00:00.000Z",
    updated_at: "2026-08-28T14:00:00.000Z",
  },
  // Faculty 4: Completed Research Collaboration Participation
  {
    id: "dddddddd-0000-0000-0000-000000000002",
    application_id: "cccccccc-0000-0000-0000-000000000004",
    opportunity_id: "aaaaaaaa-0000-0000-0000-000000000007",
    faculty_id: "11111111-0000-0000-0000-000000000024",
    participation_status: "completed",
    started_at: "2026-06-01T09:00:00.000Z",
    completed_at: "2026-08-20T17:00:00.000Z",
    outcome: "Successfully completed joint multi-center observational clinical study. Co-authored standardized research monograph and multi-herbal stability monograph.",
    outcome_reference: "PUB-SANTHIGIRI-NIUM-2026-01",
    organizer_notes: "Exemplary academic contribution to traditional formula validation.",
    created_at: "2026-06-01T09:00:00.000Z",
    updated_at: "2026-08-20T17:00:00.000Z",
  },
];

// Global in-memory storage maps
const globalCollaborationOpportunities = new Map<string, CollaborationOpportunity>();
const globalCollaborationSkills = new Map<string, CollaborationOpportunitySkill>();
const globalFacultyApplications = new Map<string, FacultyCollaborationApplication>();
const globalCollaborationParticipation = new Map<string, CollaborationParticipation>();

function initializeCollaborationStore() {
  if (globalCollaborationOpportunities.size === 0) {
    for (const opp of SEEDED_COLLABORATION_OPPORTUNITIES) {
      globalCollaborationOpportunities.set(opp.id, { ...opp });
    }
    for (const sk of SEEDED_COLLABORATION_SKILLS) {
      globalCollaborationSkills.set(sk.id, { ...sk });
    }
    for (const app of SEEDED_FACULTY_APPLICATIONS) {
      globalFacultyApplications.set(app.id, { ...app });
    }
    for (const part of SEEDED_COLLABORATION_PARTICIPATION) {
      globalCollaborationParticipation.set(part.id, { ...part });
    }
  }
}

// ------------------------------------------------------------------------------
// Store Read & Write Accessors
// ------------------------------------------------------------------------------

export function getStoreCollaborationOpportunities(filter?: {
  is_published_only?: boolean;
  organizer_profile_id?: string;
  domain?: string;
  collaboration_type?: string;
  status?: string;
}): CollaborationOpportunity[] {
  initializeCollaborationStore();
  let list = Array.from(globalCollaborationOpportunities.values());

  if (filter?.is_published_only) {
    list = list.filter((o) => o.status === "published" && o.is_published);
  }

  if (filter?.organizer_profile_id) {
    list = list.filter((o) => o.organizer_profile_id === filter.organizer_profile_id);
  }

  if (filter?.domain) {
    list = list.filter((o) => o.domain.toLowerCase().includes(filter.domain!.toLowerCase()));
  }

  if (filter?.collaboration_type && filter.collaboration_type !== "all") {
    list = list.filter((o) => o.collaboration_type === filter.collaboration_type);
  }

  if (filter?.status) {
    list = list.filter((o) => o.status === filter.status);
  }

  return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function getStoreCollaborationOpportunityById(opportunityId: string): CollaborationOpportunity | null {
  initializeCollaborationStore();
  return globalCollaborationOpportunities.get(opportunityId) || null;
}

export function getStoreCollaborationSkills(opportunityId: string): (CollaborationOpportunitySkill & { skill: Skill })[] {
  initializeCollaborationStore();
  return Array.from(globalCollaborationSkills.values())
    .filter((s) => s.opportunity_id === opportunityId)
    .map((s) => ({
      ...s,
      skill: DEMO_CANONICAL_SKILLS[s.skill_id] || {
        id: s.skill_id,
        category_id: "11111111-0000-0000-0000-000000000001",
        name: "Canonical AYUSH Competency",
        slug: "canonical-ayush-competency",
        description: "Standardized competency.",
        skill_type: "core_domain",
        aliases: [],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    }));
}

export function getStoreFacultyApplications(facultyId: string): FacultyCollaborationApplication[] {
  initializeCollaborationStore();
  return Array.from(globalFacultyApplications.values())
    .filter((a) => a.faculty_id === facultyId)
    .sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime());
}

export function getStoreFacultyApplicationByOpp(facultyId: string, opportunityId: string): FacultyCollaborationApplication | null {
  initializeCollaborationStore();
  return (
    Array.from(globalFacultyApplications.values()).find(
      (a) => a.faculty_id === facultyId && a.opportunity_id === opportunityId
    ) || null
  );
}

export function getStoreFacultyApplicationById(applicationId: string, facultyId?: string): FacultyCollaborationApplication | null {
  initializeCollaborationStore();
  const a = globalFacultyApplications.get(applicationId);
  if (!a) return null;
  if (facultyId && a.faculty_id !== facultyId) return null;
  return a;
}

export function getStoreOpportunityApplicants(opportunityId: string): FacultyCollaborationApplication[] {
  initializeCollaborationStore();
  return Array.from(globalFacultyApplications.values())
    .filter((a) => a.opportunity_id === opportunityId)
    .sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime());
}

export function getStoreParticipationByApplicationId(applicationId: string): CollaborationParticipation | null {
  initializeCollaborationStore();
  return (
    Array.from(globalCollaborationParticipation.values()).find(
      (p) => p.application_id === applicationId
    ) || null
  );
}

export function getStoreParticipationByFaculty(facultyId: string): CollaborationParticipation[] {
  initializeCollaborationStore();
  return Array.from(globalCollaborationParticipation.values())
    .filter((p) => p.faculty_id === facultyId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function setStoreCollaborationOpportunity(opportunity: CollaborationOpportunity) {
  initializeCollaborationStore();
  globalCollaborationOpportunities.set(opportunity.id, { ...opportunity });
}

export function setStoreCollaborationSkill(skill: CollaborationOpportunitySkill) {
  initializeCollaborationStore();
  globalCollaborationSkills.set(skill.id, { ...skill });
}

export function setStoreFacultyApplication(application: FacultyCollaborationApplication) {
  initializeCollaborationStore();
  globalFacultyApplications.set(application.id, { ...application });
}

export function setStoreCollaborationParticipation(participation: CollaborationParticipation) {
  initializeCollaborationStore();
  globalCollaborationParticipation.set(participation.id, { ...participation });
}

export function calculateFacultyCollaborationSummary(applications: FacultyCollaborationApplication[]): FacultyCollaborationSummary {
  return {
    totalApplications: applications.length,
    underReview: applications.filter((a) => a.status === "under_review" || a.status === "applied" || a.status === "shortlisted").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    completed: applications.filter((a) => a.status === "completed").length,
  };
}

export function calculateOrganizerCollaborationSummary(
  opportunities: CollaborationOpportunity[],
  allApplicants: FacultyCollaborationApplication[]
): OrganizerCollaborationSummary {
  return {
    totalOpportunities: opportunities.length,
    published: opportunities.filter((o) => o.status === "published" && o.is_published).length,
    draft: opportunities.filter((o) => o.status === "draft").length,
    totalApplicants: allApplicants.length,
    acceptedParticipants: allApplicants.filter((a) => a.status === "accepted" || a.status === "completed").length,
  };
}

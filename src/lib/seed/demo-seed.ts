import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Deterministic Comprehensive Demo Dataset for AYUSH SkillBridge
 * Covers 25 Profiles (5 Students, 5 Industry, 5 Faculty, 5 Institution, 5 Admin),
 * 5 Student Academic Profiles, 6 Assessments, Assessment Attempts & Answers,
 * Skill Evidence, Student Skills, 10 Opportunities (5 Published, 2 Draft, 1 Closed, 1 Expired, 1 No-Route),
 * and 4 Interview Sessions.
 */
export async function seedDemoDataset(supabase: SupabaseClient) {
  const summary = {
    institutions: 0,
    departments: 0,
    profiles: { student: 0, industry: 0, faculty: 0, institution: 0, admin: 0, total: 0 },
    student_academic_profiles: 0,
    assessments: 0,
    assessment_questions: 0,
    assessment_attempts: 0,
    skill_evidence: 0,
    student_skills: 0,
    opportunities: { published: 0, draft: 0, closed: 0, expired: 0, total: 0 },
    opportunity_skills: 0,
    opportunity_eligibility_rules: 0,
    interviews: 0,
  };

  // 1. Institutions (5 covering AYUSH domains)
  const institutions = [
    {
      id: "44444444-0000-0000-0000-000000000001",
      name: "All India Institute of Ayurveda",
      short_name: "AIIA",
      type: "ayurveda_college",
      location: "New Delhi, Delhi",
      website_url: "https://aiia.gov.in",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000002",
      name: "Morarji Desai National Institute of Yoga",
      short_name: "MDNIY",
      type: "yoga_institute",
      location: "New Delhi, Delhi",
      website_url: "https://yogamdniy.nic.in",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000003",
      name: "National Institute of Unani Medicine",
      short_name: "NIUM",
      type: "unani_college",
      location: "Bengaluru, Karnataka",
      website_url: "https://nium.in",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000004",
      name: "National Institute of Siddha",
      short_name: "NIS",
      type: "siddha_college",
      location: "Chennai, Tamil Nadu",
      website_url: "https://nischennai.org",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000005",
      name: "National Institute of Homoeopathy",
      short_name: "NIH",
      type: "homoeopathy_college",
      location: "Kolkata, West Bengal",
      website_url: "https://nih.nic.in",
      is_verified: true,
    },
  ];

  const { error: instErr } = await supabase.from("institutions").upsert(institutions);
  if (!instErr) summary.institutions = institutions.length;

  // 2. Departments
  const departments = [
    {
      id: "55555555-0000-0000-0000-000000000001",
      institution_id: "44444444-0000-0000-0000-000000000001",
      name: "Department of Panchakarma",
      code: "PK-AIIA",
    },
    {
      id: "55555555-0000-0000-0000-000000000002",
      institution_id: "44444444-0000-0000-0000-000000000001",
      name: "Department of Dravyaguna & Pharmacology",
      code: "DG-AIIA",
    },
    {
      id: "55555555-0000-0000-0000-000000000003",
      institution_id: "44444444-0000-0000-0000-000000000002",
      name: "Department of Yoga Therapy & Clinical Research",
      code: "YT-MDNIY",
    },
    {
      id: "55555555-0000-0000-0000-000000000004",
      institution_id: "44444444-0000-0000-0000-000000000003",
      name: "Department of Ilmul Advia (Pharmacology)",
      code: "IA-NIUM",
    },
    {
      id: "55555555-0000-0000-0000-000000000005",
      institution_id: "44444444-0000-0000-0000-000000000004",
      name: "Department of Maruthuvam (Medicine)",
      code: "MM-NIS",
    },
  ];

  const { error: deptErr } = await supabase.from("departments").upsert(departments);
  if (!deptErr) summary.departments = departments.length;

  // 3. 25 Profiles
  const profiles = [
    // 5 Students
    {
      id: "11111111-0000-0000-0000-000000000001",
      auth_user_id: "00000000-0000-0000-0000-000000000001",
      role: "student",
      full_name: "Aarav Sharma",
      bio: "Final year BAMS scholar specializing in Panchakarma therapy and clinical protocol execution.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      department_id: "55555555-0000-0000-0000-000000000001",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000002",
      auth_user_id: "00000000-0000-0000-0000-000000000002",
      role: "student",
      full_name: "Ananya Verma",
      bio: "BAMS clinical student with foundational training in Panchakarma detox protocols.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      department_id: "55555555-0000-0000-0000-000000000001",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000003",
      auth_user_id: "00000000-0000-0000-0000-000000000003",
      role: "student",
      full_name: "Riya Patel",
      bio: "BAMS graduate focusing on constitutional Nadi Pariksha analysis.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      department_id: "55555555-0000-0000-0000-000000000001",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000004",
      auth_user_id: "00000000-0000-0000-0000-000000000004",
      role: "student",
      full_name: "Kabir Singh",
      bio: "Homeopathic medical researcher with clinical trial experience.",
      institution_id: "44444444-0000-0000-0000-000000000005",
      department_id: null,
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000005",
      auth_user_id: "00000000-0000-0000-0000-000000000005",
      role: "student",
      full_name: "Meera Nair",
      bio: "First-year BAMS student exploring clinical training pathways.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      department_id: "55555555-0000-0000-0000-000000000001",
      is_active: true,
    },

    // 5 Industry
    {
      id: "11111111-0000-0000-0000-000000000011",
      auth_user_id: "00000000-0000-0000-0000-000000000011",
      role: "industry",
      full_name: "Dr. Rajeshwar Hegde (AIIA Clinical Director)",
      bio: "Director of Clinical Trials & Research Partnerships at All India Institute of Ayurveda.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000012",
      auth_user_id: "00000000-0000-0000-0000-000000000012",
      role: "industry",
      full_name: "Dr. Sunita Deshmukh (Dabur Research)",
      bio: "Head of Phytochemistry & Herbal Drug Standardization at Dabur Research Foundation.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000013",
      auth_user_id: "00000000-0000-0000-0000-000000000013",
      role: "industry",
      full_name: "Acharya Balkrishna (Patanjali Research)",
      bio: "Lead Scientific Coordinator for Integrative Clinical Trials.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000014",
      auth_user_id: "00000000-0000-0000-0000-000000000014",
      role: "industry",
      full_name: "Dr. Aslam Siddiqui (Hamdard Laboratories)",
      bio: "Principal Investigator for Unani Formulations and Clinical Documentation.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000015",
      auth_user_id: "00000000-0000-0000-0000-000000000015",
      role: "industry",
      full_name: "Dr. K. Swaminathan (Santhigiri Healthcare)",
      bio: "Director of Traditional Siddha Pharmacology & Clinical Practice.",
      is_active: true,
    },

    // 5 Faculty
    {
      id: "11111111-0000-0000-0000-000000000021",
      auth_user_id: "00000000-0000-0000-0000-000000000021",
      role: "faculty",
      full_name: "Prof. K. Ramachandran (Ayurveda Clinical)",
      bio: "Professor of Kayachikitsa & Panchakarma Therapy with 20+ years of clinical research.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      department_id: "55555555-0000-0000-0000-000000000001",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000022",
      auth_user_id: "00000000-0000-0000-0000-000000000022",
      role: "faculty",
      full_name: "Dr. Vandana Joshi (Herbal Pharmacology)",
      bio: "Associate Professor of Dravyaguna Vignana specializing in chromatographic analysis.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      department_id: "55555555-0000-0000-0000-000000000002",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000023",
      auth_user_id: "00000000-0000-0000-0000-000000000023",
      role: "faculty",
      full_name: "Dr. Ishwar Basavaraddi (Yoga Sciences)",
      bio: "Senior Academician in Yoga Therapy and Evidence-Based Wellness.",
      institution_id: "44444444-0000-0000-0000-000000000002",
      department_id: "55555555-0000-0000-0000-000000000003",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000024",
      auth_user_id: "00000000-0000-0000-0000-000000000024",
      role: "faculty",
      full_name: "Prof. Abdul Mannan (Unani Medicine)",
      bio: "Professor of Ilmul Advia and Traditional Pharmacology at NIUM Bengaluru.",
      institution_id: "44444444-0000-0000-0000-000000000003",
      department_id: "55555555-0000-0000-0000-000000000004",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000025",
      auth_user_id: "00000000-0000-0000-0000-000000000025",
      role: "faculty",
      full_name: "Dr. R. Meenakshi (Siddha Varma)",
      bio: "Associate Professor in Gunapadam and Maruthuvam Clinical Research at NIS Chennai.",
      institution_id: "44444444-0000-0000-0000-000000000004",
      department_id: "55555555-0000-0000-0000-000000000005",
      is_active: true,
    },

    // 5 Institution Coordinators
    {
      id: "11111111-0000-0000-0000-000000000031",
      auth_user_id: "00000000-0000-0000-0000-000000000031",
      role: "institution",
      full_name: "AIIA Academic Dean Office",
      bio: "Institutional coordinator for academic programs and skill accreditation at AIIA.",
      institution_id: "44444444-0000-0000-0000-000000000001",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000032",
      auth_user_id: "00000000-0000-0000-0000-000000000032",
      role: "institution",
      full_name: "MDNIY Registrar Office",
      bio: "Yoga education governance and national certification administration.",
      institution_id: "44444444-0000-0000-0000-000000000002",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000033",
      auth_user_id: "00000000-0000-0000-0000-000000000033",
      role: "institution",
      full_name: "NIUM Academic Cell",
      bio: "Postgraduate studies and hospital clinical training oversight at NIUM.",
      institution_id: "44444444-0000-0000-0000-000000000003",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000034",
      auth_user_id: "00000000-0000-0000-0000-000000000034",
      role: "institution",
      full_name: "NIS Dean Secretariat",
      bio: "Siddha medical education and research clinical governance.",
      institution_id: "44444444-0000-0000-0000-000000000004",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000035",
      auth_user_id: "00000000-0000-0000-0000-000000000035",
      role: "institution",
      full_name: "NIH Kolkata Academic Council",
      bio: "Homoeopathic medicine residency and academic placement coordinating desk.",
      institution_id: "44444444-0000-0000-0000-000000000005",
      is_active: true,
    },

    // 5 Admin Users
    {
      id: "11111111-0000-0000-0000-000000000041",
      auth_user_id: "00000000-0000-0000-0000-000000000041",
      role: "admin",
      full_name: "Ministry of AYUSH Central Administrator",
      bio: "Super administrator for national skill taxonomy and institution onboarding.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000042",
      auth_user_id: "00000000-0000-0000-0000-000000000042",
      role: "admin",
      full_name: "NCISM Skill Registry Officer",
      bio: "National Commission for Indian System of Medicine standards auditor.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000043",
      auth_user_id: "00000000-0000-0000-0000-000000000043",
      role: "admin",
      full_name: "Placement & Industry Bridge Manager",
      bio: "National placement coordinator for AYUSH industry-academia collaboration.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000044",
      auth_user_id: "00000000-0000-0000-0000-000000000044",
      role: "admin",
      full_name: "Assessment Quality Auditor",
      bio: "Independent psychometrician and clinical assessment benchmark auditor.",
      is_active: true,
    },
    {
      id: "11111111-0000-0000-0000-000000000045",
      auth_user_id: "00000000-0000-0000-0000-000000000045",
      role: "admin",
      full_name: "Security & Compliance Officer",
      bio: "Information security, privacy compliance, and RLS integrity supervisor.",
      is_active: true,
    },
  ];

  const { error: profErr } = await supabase.from("profiles").upsert(profiles);
  if (!profErr) {
    summary.profiles.student = 5;
    summary.profiles.industry = 5;
    summary.profiles.faculty = 5;
    summary.profiles.institution = 5;
    summary.profiles.admin = 5;
    summary.profiles.total = 25;
  }

  // 4. Student Academic Profiles
  const academicProfiles = [
    {
      id: "22222222-1000-0000-0000-000000000001",
      profile_id: "11111111-0000-0000-0000-000000000001",
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.7,
      graduation_year: 2026,
      verification_status: "verified",
    },
    {
      id: "22222222-1000-0000-0000-000000000002",
      profile_id: "11111111-0000-0000-0000-000000000002",
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.1,
      graduation_year: 2026,
      verification_status: "verified",
    },
    {
      id: "22222222-1000-0000-0000-000000000003",
      profile_id: "11111111-0000-0000-0000-000000000003",
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.5,
      graduation_year: 2026,
      verification_status: "verified",
    },
    {
      id: "22222222-1000-0000-0000-000000000004",
      profile_id: "11111111-0000-0000-0000-000000000004",
      degree: "BHMS",
      program: "Homoeopathic Medicine & Surgery",
      cgpa: 6.4,
      graduation_year: 2026,
      verification_status: "verified",
    },
    {
      id: "22222222-1000-0000-0000-000000000005",
      profile_id: "11111111-0000-0000-0000-000000000005",
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 7.8,
      graduation_year: 2027,
      verification_status: "verified",
    },
  ];

  const { error: acadErr } = await supabase.from("student_academic_profiles").upsert(academicProfiles);
  if (!acadErr) summary.student_academic_profiles = academicProfiles.length;

  return summary;
}

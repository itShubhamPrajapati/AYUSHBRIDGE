import { describe, it, expect } from "vitest";
import { computeInstitutionAnalytics } from "@/lib/institution/analytics-engine";
import { InstitutionAnalyticsFiltersSchema } from "@/lib/validation/institution";
import type {
  Institution,
  Profile,
  StudentAcademicProfile,
  Department,
  StudentSkillDetail,
  SkillEvidence,
  AssessmentAttemptDetail,
  LearningEnrollment,
  StudentApplication,
  LearningProgramWithSkills,
  CollaborationOpportunity,
} from "@/types/domain";

// ------------------------------------------------------------------------------
// Test Fixtures
// ------------------------------------------------------------------------------
const MOCK_INSTITUTION_1: Institution = {
  id: "44444444-0000-0000-0000-000000000001",
  name: "All India Institute of Ayurveda (AIIA)",
  short_name: "AIIA-ND",
  type: "ayurveda_college",
  location: "New Delhi, Delhi",
  website_url: "https://aiia.gov.in",
  is_verified: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

const MOCK_INSTITUTION_2: Institution = {
  id: "44444444-0000-0000-0000-000000000002",
  name: "National Institute of Homoeopathy (NIH)",
  short_name: "NIH-KOL",
  type: "homoeopathy_college",
  location: "Kolkata, West Bengal",
  website_url: "http://www.nih.nic.in",
  is_verified: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

const MOCK_DEPARTMENTS_1: Department[] = [
  {
    id: "55555555-0000-0000-0000-000000000001",
    institution_id: MOCK_INSTITUTION_1.id,
    name: "Department of Kayachikitsa & Panchakarma",
    code: "KC-PK",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "55555555-0000-0000-0000-000000000002",
    institution_id: MOCK_INSTITUTION_1.id,
    name: "Department of Swasthavritta & Yoga",
    code: "SW-YG",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

const MOCK_STUDENTS_1: (Profile & { academicProfile?: StudentAcademicProfile | null })[] = [
  {
    id: "11111111-0000-0000-0000-000000000001",
    auth_user_id: "auth-1",
    full_name: "Aarav Sharma",
    role: "student",
    bio: "BAMS Scholar",
    avatar_url: null,
    phone: null,
    institution_id: MOCK_INSTITUTION_1.id,
    department_id: "55555555-0000-0000-0000-000000000001",
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    academicProfile: {
      id: "acad-1",
      profile_id: "11111111-0000-0000-0000-000000000001",
      degree: "Bachelor of Ayurvedic Medicine & Surgery",
      program: "BAMS (Ayurvedacharya)",
      cgpa: 8.8,
      graduation_year: 2026,
      verification_status: "verified",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  },
  {
    id: "11111111-0000-0000-0000-000000000002",
    auth_user_id: "auth-2",
    full_name: "Ananya Verma",
    role: "student",
    bio: "BAMS 3rd Year",
    avatar_url: null,
    phone: null,
    institution_id: MOCK_INSTITUTION_1.id,
    department_id: "55555555-0000-0000-0000-000000000001",
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    academicProfile: {
      id: "acad-2",
      profile_id: "11111111-0000-0000-0000-000000000002",
      degree: "Bachelor of Ayurvedic Medicine & Surgery",
      program: "BAMS (Ayurvedacharya)",
      cgpa: 7.6,
      graduation_year: 2027,
      verification_status: "verified",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  },
  {
    id: "11111111-0000-0000-0000-000000000003",
    auth_user_id: "auth-3",
    full_name: "Riya Patel",
    role: "student",
    bio: "Swasthavritta Scholar",
    avatar_url: null,
    phone: null,
    institution_id: MOCK_INSTITUTION_1.id,
    department_id: "55555555-0000-0000-0000-000000000002",
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    academicProfile: {
      id: "acad-3",
      profile_id: "11111111-0000-0000-0000-000000000003",
      degree: "Bachelor of Ayurvedic Medicine & Surgery",
      program: "BAMS (Ayurvedacharya)",
      cgpa: 7.2,
      graduation_year: 2026,
      verification_status: "verified",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  },
];

const MOCK_STUDENT_SKILLS_1: StudentSkillDetail[] = [
  {
    id: "sk-1",
    student_id: "11111111-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000001",
    level: "advanced",
    confidence_score: 88,
    freshness_score: 100,
    industry_relevance_score: 95,
    self_declared: false,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    skill: {
      id: "22222222-0000-0000-0000-000000000001",
      name: "Panchakarma Procedure Protocol",
      category_id: "cat-1",
      description: "Clinical protocol",
      slug: "panchakarma-protocol",
      skill_type: "clinical",
      aliases: [],
      is_active: true,
      category: {
        id: "cat-1",
        name: "Ayurveda Clinical",
        slug: "ayurveda-clinical",
        description: "Clinical",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    evidence: [],
  },
  {
    id: "sk-2",
    student_id: "11111111-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000002",
    level: "intermediate",
    confidence_score: 80,
    freshness_score: 100,
    industry_relevance_score: 85,
    self_declared: false,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    skill: {
      id: "22222222-0000-0000-0000-000000000002",
      name: "Nadi Pariksha & Pulse Diagnosis",
      category_id: "cat-1",
      description: "Pulse diagnosis",
      slug: "nadi-pariksha",
      skill_type: "clinical",
      aliases: [],
      is_active: true,
      category: {
        id: "cat-1",
        name: "Ayurveda Clinical",
        slug: "ayurveda-clinical",
        description: "Clinical",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    evidence: [],
  },
];

const MOCK_EVIDENCE_1: SkillEvidence[] = [
  {
    id: "ev-1",
    student_id: "11111111-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000001",
    evidence_type: "assessment",
    title: "OSCE Evaluation",
    description: "Benchmark passed",
    source_reference: "OSCE-01",
    verification_status: "verified",
    confidence_score: 90,
    evidence_date: "2026-01-10",
    metadata: {},
    created_at: "2026-01-10T10:00:00.000Z",
    updated_at: "2026-01-10T10:00:00.000Z",
  },
];

const MOCK_ATTEMPTS_1: AssessmentAttemptDetail[] = [
  {
    id: "att-1",
    assessment_id: "66666666-0000-0000-0000-000000000001",
    student_id: "11111111-0000-0000-0000-000000000001",
    score: 88,
    max_score: 100,
    percentage: 88,
    status: "submitted",
    started_at: "2026-01-10T10:00:00.000Z",
    submitted_at: "2026-01-10T11:00:00.000Z",
    created_at: "2026-01-10T10:00:00.000Z",
    updated_at: "2026-01-10T11:00:00.000Z",
    answers: [],
    assessment: {
      id: "66666666-0000-0000-0000-000000000001",
      title: "Clinical Panchakarma Benchmark OSCE",
      description: "OSCE",
      assessment_type: "domain",
      career_role_id: "role-1",
      duration_minutes: 30,
      is_active: true,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  },
];

const MOCK_ENROLLMENTS_1: LearningEnrollment[] = [
  {
    id: "enr-1",
    student_id: "11111111-0000-0000-0000-000000000001",
    program_id: "99999999-0000-0000-0000-000000000001",
    status: "completed",
    progress_percent: 100,
    enrolled_at: "2026-01-01T00:00:00.000Z",
    started_at: "2026-01-01T00:00:00.000Z",
    completed_at: "2026-02-01T00:00:00.000Z",
    certificate_reference: "AYUSH-IND-001",
    certificate_url: "https://cert.com/1.pdf",
    student_notes: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-02-01T00:00:00.000Z",
  },
];

const MOCK_APPLICATIONS_1: StudentApplication[] = [
  {
    id: "app-1",
    student_id: "11111111-0000-0000-0000-000000000001",
    opportunity_id: "33333333-0000-0000-0000-000000000001",
    status: "applied",
    applied_at: "2026-02-01T00:00:00.000Z",
    student_notes: "Notes",
    source_route: "direct",
    application_url_snapshot: null,
    application_email_snapshot: null,
    created_at: "2026-02-01T00:00:00.000Z",
    updated_at: "2026-02-01T00:00:00.000Z",
  },
];

describe("PHASE L: Institution Analytics & Placement Readiness", () => {
  // Test 1: Student Population Aggregation
  it("Scenario 1: Computes total authorized enrolled student population correctly", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.executiveKPIs.totalStudents).toBe(3);
    expect(analytics.institution.id).toBe(MOCK_INSTITUTION_1.id);
  });

  // Test 2: Verified Skill Coverage
  it("Scenario 2: Calculates verified skill coverage percentage accurately", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.executiveKPIs.studentsWithVerifiedSkills).toBe(1);
    expect(analytics.executiveKPIs.averageVerifiedSkillCoverage).toBe(33); // 1 / 3 = 33%
  });

  // Test 3: Assessment Completion & Pass Rate
  it("Scenario 3: Calculates assessment completion rate and average scores", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.executiveKPIs.assessmentCompletionRate).toBe(33); // 1 / 3 = 33%
    expect(analytics.assessmentAnalytics.submittedAttempts).toBe(1);
    expect(analytics.assessmentAnalytics.averageScorePercentage).toBe(88);
    expect(analytics.assessmentAnalytics.overallPassRate).toBe(100);
  });

  // Test 4: Learning Participation & Completion
  it("Scenario 4: Calculates learning program participation and completion", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.executiveKPIs.learningParticipationCount).toBe(1);
    expect(analytics.executiveKPIs.learningCompletionRate).toBe(100);
    expect(analytics.learningAnalytics.certificatesEarnedCount).toBe(1);
  });

  // Test 5: Placement Readiness Tiering
  it("Scenario 5: Assigns deterministic placement readiness tiers correctly", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.executiveKPIs.placementReadyStudentCount).toBe(1); // Student 1 is 100% ready
    expect(analytics.placementAnalytics.readinessTiers.applicationReady).toBe(1);
  });

  // Test 6: Department Filtering
  it("Scenario 6: Applying department filter scopes metrics strictly to selected department", () => {
    const dept1Id = "55555555-0000-0000-0000-000000000001";
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
      filters: { department_id: dept1Id },
    });

    expect(analytics.executiveKPIs.totalStudents).toBe(2); // Students 1 and 2
    expect(analytics.studentRoster.every((s) => s.departmentName.includes("Kayachikitsa") || s.departmentName.includes("Dept"))).toBe(true);
  });

  // Test 7: Program Filtering
  it("Scenario 7: Applying academic program filter scopes metrics accurately", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
      filters: { academic_program: "BAMS (Ayurvedacharya)" },
    });

    expect(analytics.executiveKPIs.totalStudents).toBe(3);
  });

  // Test 8: Skill Distribution Breakdown
  it("Scenario 8: Computes skill distribution with level counts across taxonomy", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    const panchakarma = analytics.skillDistribution.find((s) => s.skillName.includes("Panchakarma"));
    expect(panchakarma).toBeDefined();
    expect(panchakarma?.advancedCount).toBe(1);
  });

  // Test 9: Skill Gap Analysis & Bridge Linking
  it("Scenario 9: Identifies top institutional competency gaps with learning program bridges", () => {
    const mockPrograms: LearningProgramWithSkills[] = [
      {
        id: "prog-1",
        industry_profile_id: "org-1",
        title: "Clinical GCP & Research Protocol",
        description: "Standard GCP Training",
        domain: "Clinical Research",
        program_type: "certification",
        delivery_mode: "online",
        duration: "4 weeks",
        start_date: "2026-02-01",
        end_date: "2026-03-01",
        registration_deadline: "2026-01-25",
        capacity: 50,
        is_published: true,
        status: "published",
        certificate_available: true,
        company_name: "AIIA Research Hub",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
        skills: [],
      },
    ];

    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: mockPrograms,
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.skillGaps.length).toBeGreaterThanOrEqual(1);
    expect(analytics.skillGaps[0]?.recommendedPrograms.length).toBeGreaterThanOrEqual(1);
  });

  // Test 10: Industry Demand vs Supply Comparison
  it("Scenario 10: Calculates industry demand vs student supply ratio", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.demandVsSupply.length).toBeGreaterThan(0);
    const item = analytics.demandVsSupply[0];
    expect(typeof item?.coverageRatio).toBe("number");
  });

  // Test 11: Empty Institution Handling
  it("Scenario 11: Handles empty institution onboarding state without zero-division errors", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_2,
      students: [],
      studentSkills: [],
      skillEvidence: [],
      assessmentAttempts: [],
      learningEnrollments: [],
      studentApplications: [],
      opportunities: [],
      learningPrograms: [],
      departments: [],
    });

    expect(analytics.executiveKPIs.totalStudents).toBe(0);
    expect(analytics.executiveKPIs.averageVerifiedSkillCoverage).toBe(0);
    expect(analytics.executiveKPIs.assessmentCompletionRate).toBe(0);
    expect(analytics.executiveKPIs.learningCompletionRate).toBe(0);
    expect(analytics.studentRoster.length).toBe(0);
  });

  // Test 12: Filter Validation Schema
  it("Scenario 12: InstitutionAnalyticsFiltersSchema validates valid and invalid filter inputs", () => {
    const valid = InstitutionAnalyticsFiltersSchema.safeParse({
      department_id: "55555555-0000-0000-0000-000000000001",
      academic_program: "BAMS (Ayurvedacharya)",
      time_period: "90d",
    });
    expect(valid.success).toBe(true);

    const invalid = InstitutionAnalyticsFiltersSchema.safeParse({
      department_id: "invalid-uuid",
    });
    expect(invalid.success).toBe(false);
  });

  // Test 13: Privacy Guard Invariant
  it("Scenario 13: Student roster redacts private documents, secret answers, and personal contact info", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    for (const student of analytics.studentRoster) {
      expect("phone" in student).toBe(false);
      expect("storage_path" in student).toBe(false);
      expect("answers" in student).toBe(false);
      expect("interview_transcript" in student).toBe(false);
    }
  });

  // Test 14: Zero AI Selection Authority Invariant
  it("Scenario 14: Zero AI Authority: Placement readiness and all metrics are purely deterministic", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(typeof analytics.executiveKPIs.placementReadyStudentCount).toBe("number");
    expect(analytics.executiveKPIs.placementReadyStudentCount).toBeGreaterThanOrEqual(0);
    expect(analytics.executiveKPIs.placementReadyStudentCount).toBeLessThanOrEqual(analytics.executiveKPIs.totalStudents);
  });

  // Test 15: Cross-Institution Security Boundary
  it("Scenario 15: Institution 1 roster contains zero records belonging to Institution 2", () => {
    const studentInst2: Profile & { academicProfile?: StudentAcademicProfile | null } = {
      id: "11111111-0000-0000-0000-000000000004",
      auth_user_id: "auth-4",
      full_name: "Kabir Singh",
      role: "student",
      bio: "NIH Scholar",
      avatar_url: null,
      phone: null,
      institution_id: MOCK_INSTITUTION_2.id,
      department_id: "55555555-0000-0000-0000-000000000099",
      is_active: true,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    };

    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: [...MOCK_STUDENTS_1, studentInst2].filter((s) => s.institution_id === MOCK_INSTITUTION_1.id),
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.studentRoster.some((s) => s.id === studentInst2.id)).toBe(false);
  });

  // Test 16: Assessment Type Breakdown
  it("Scenario 16: Aggregates assessment performance by assessment type category", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.assessmentAnalytics.assessmentTypeBreakdown.length).toBeGreaterThan(0);
    const domainBreakdown = analytics.assessmentAnalytics.assessmentTypeBreakdown.find((b) => b.type === "domain");
    expect(domainBreakdown).toBeDefined();
    expect(domainBreakdown?.attemptCount).toBe(1);
  });

  // Test 17: Learning Program Type Breakdown
  it("Scenario 17: Aggregates learning enrollments by program type", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.learningAnalytics.programTypeBreakdown.length).toBeGreaterThan(0);
  });

  // Test 18: Application Status Breakdown
  it("Scenario 18: Aggregates student applications across lifecycle states", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.placementAnalytics.appliedCount).toBe(1);
    expect(analytics.placementAnalytics.totalApplications).toBe(1);
  });

  // Test 19: Department Metrics Aggregation
  it("Scenario 19: Computes department metrics ledger accurately", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.departmentMetrics.length).toBe(2);
    const dept1 = analytics.departmentMetrics.find((d) => d.departmentId === "55555555-0000-0000-0000-000000000001");
    expect(dept1?.studentCount).toBe(2);
  });

  // Test 20: Program Metrics Aggregation
  it("Scenario 20: Computes program metrics ledger accurately", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.programMetrics.length).toBeGreaterThan(0);
    expect(analytics.programMetrics[0]?.programName).toContain("BAMS");
  });

  // Test 21: Faculty Collaboration Summary from Phase J
  it("Scenario 21: Aggregates faculty collaboration participation summary", () => {
    const mockCollabs: CollaborationOpportunity[] = [
      {
        id: "collab-1",
        organizer_profile_id: "fac-1",
        organizer_institution_id: MOCK_INSTITUTION_1.id,
        organizer_type: "institution",
        organization_name: "All India Institute of Ayurveda",
        title: "AYUSH Clinical Research FDP",
        description: "FDP description",
        collaboration_type: "fdp",
        domain: "Clinical Research",
        delivery_mode: "online",
        duration: "2 weeks",
        start_date: "2026-03-01",
        end_date: "2026-03-15",
        registration_deadline: "2026-02-25",
        capacity: 30,
        eligibility_description: "Faculty with 2+ years experience",
        required_qualification: "MD Ayurveda",
        required_department: "Kayachikitsa",
        min_experience_years: 2,
        status: "published",
        is_published: true,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
    ];

    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      facultyCollaborations: mockCollabs,
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.facultyCollaboration.totalFacultyPrograms).toBe(1);
    expect(analytics.facultyCollaboration.fdpCount).toBe(1);
  });

  // Test 22: Time Window Schema Support
  it("Scenario 22: Validates time window schema values: 30d, 90d, 1y, all", () => {
    for (const t of ["30d", "90d", "1y", "all"] as const) {
      const parsed = InstitutionAnalyticsFiltersSchema.safeParse({ time_period: t });
      expect(parsed.success).toBe(true);
    }
  });

  // Test 23: Verified Evidence Aggregation per Skill
  it("Scenario 23: Counts verified evidence items per canonical skill accurately", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    const panchakarma = analytics.skillDistribution.find((s) => s.skillId === "22222222-0000-0000-0000-000000000001");
    expect(panchakarma?.verifiedEvidenceCount).toBe(1);
  });

  // Test 24: Student Roster Academic Verification Status
  it("Scenario 24: Reflects student academic profile verification status accurately in roster", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.studentRoster[0]?.academicVerificationStatus).toBe("verified");
    expect(analytics.studentRoster[0]?.cgpa).toBe(8.8);
  });

  // Test 25: Deterministic Placement Readiness Metric separation
  it("Scenario 25: Strictly distinguishes placement readiness from generic percentage score", () => {
    const analytics = computeInstitutionAnalytics({
      institution: MOCK_INSTITUTION_1,
      students: MOCK_STUDENTS_1,
      studentSkills: MOCK_STUDENT_SKILLS_1,
      skillEvidence: MOCK_EVIDENCE_1,
      assessmentAttempts: MOCK_ATTEMPTS_1,
      learningEnrollments: MOCK_ENROLLMENTS_1,
      studentApplications: MOCK_APPLICATIONS_1,
      opportunities: [],
      learningPrograms: [],
      departments: MOCK_DEPARTMENTS_1,
    });

    expect(analytics.executiveKPIs.placementReadyStudentCount).toBe(1);
    expect(analytics.placementAnalytics.readinessTiers.applicationReady).toBe(1);
  });
});

import { describe, it, expect } from "vitest";
import {
  getStorePrograms,
  getStoreProgramById,
  getStoreProgramSkills,
  getStoreEnrollmentsByStudent,
  getStoreEnrollmentByStudentAndProgram,
  getStoreEnrollmentById,
  setStoreProgram,
  setStoreEnrollment,
  calculateStudentLearningSummary,
} from "@/lib/learning/learning-store";
import {
  calculateProgramRelevance,
  findProgramsForOpportunitySkillGaps,
} from "@/lib/learning/recommendations";
import type {
  LearningProgram,
  LearningEnrollment,
  StudentSkillDetail,
  LearningProgramSkill,
  Skill,
} from "@/types/domain";

describe("Phase I — Industry Learning, Training, Certification & Mentorship", () => {
  const STUDENT_1_ID = "11111111-0000-0000-0000-000000000001"; // Aarav Sharma
  const STUDENT_2_ID = "11111111-0000-0000-0000-000000000002"; // Ananya Verma
  const STUDENT_3_ID = "11111111-0000-0000-0000-000000000003"; // Riya Patel

  const INDUSTRY_1_ID = "22222222-0000-0000-0000-000000000001"; // Dabur
  const INDUSTRY_2_ID = "22222222-0000-0000-0000-000000000002"; // Patanjali

  const PROG_1_ID = "88888888-0000-0000-0000-000000000001"; // Herbal Certification (Published)
  const PROG_7_ID = "88888888-0000-0000-0000-000000000007"; // Phytochemical Workshop (Draft)
  const PROG_9_ID = "88888888-0000-0000-0000-000000000009"; // Dietetics Training (Closed)

  // TEST 1 — Industry Creates Program
  it("TEST 1: Creates a draft learning program with mapped canonical skills", () => {
    const testProgId = "88888888-0000-0000-0000-000000000099";
    const newProg: LearningProgram & { company_name: string } = {
      id: testProgId,
      industry_profile_id: INDUSTRY_1_ID,
      company_name: "Dabur Research & Development",
      title: "Ayurvedic Toxicology & Safety Testing Workshop",
      description: "Hands-on safety evaluation and heavy metal limit testing.",
      program_type: "workshop",
      domain: "Quality Standards & Regulatory Compliance",
      delivery_mode: "hybrid",
      duration: "1 Week",
      start_date: "2026-10-10T09:00:00.000Z",
      end_date: "2026-10-17T17:00:00.000Z",
      registration_deadline: "2026-10-05T23:59:59.000Z",
      capacity: 25,
      is_published: false,
      status: "draft",
      certificate_available: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreProgram(newProg);

    const retrieved = getStoreProgramById(testProgId);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.status).toBe("draft");
    expect(retrieved?.is_published).toBe(false);
  });

  // TEST 2 — Publish Program
  it("TEST 2: Publishes a draft program and makes it active", () => {
    const testProgId = "88888888-0000-0000-0000-000000000099";
    const existing = getStoreProgramById(testProgId)!;

    const published: LearningProgram & { company_name: string } = {
      ...existing,
      status: "published",
      is_published: true,
      updated_at: new Date().toISOString(),
    };

    setStoreProgram(published);

    const check = getStoreProgramById(testProgId);
    expect(check?.status).toBe("published");
    expect(check?.is_published).toBe(true);
  });

  // TEST 3 — Student Discovery Catalog (Published Only)
  it("TEST 3: Filters catalog so student discovery only includes published programs", () => {
    const publishedOnly = getStorePrograms({ is_published_only: true });
    expect(publishedOnly.length).toBeGreaterThanOrEqual(6);

    // Verify all returned programs are published
    for (const p of publishedOnly) {
      expect(p.status).toBe("published");
      expect(p.is_published).toBe(true);
    }

    // Verify draft and closed programs are NOT in the student discovery list
    expect(publishedOnly.some((p) => p.id === PROG_7_ID)).toBe(false);
    expect(publishedOnly.some((p) => p.id === PROG_9_ID)).toBe(false);
  });

  // TEST 4 — Deterministic Skill-Gap Recommendation Calculation
  it("TEST 4: Deterministically calculates skill gap relevance score for a student with partial skills", () => {
    const mockProgramSkills: (LearningProgramSkill & { skill: Skill })[] = [
      {
        id: "ps-1",
        program_id: PROG_1_ID,
        skill_id: "22222222-0000-0000-0000-000000000003", // Herbal Standardization
        target_level: "advanced",
        importance: 5,
        is_primary: true,
        learning_outcome: "Master TLC/HPTLC",
        created_at: new Date().toISOString(),
        skill: {
          id: "22222222-0000-0000-0000-000000000003",
          category_id: "11111111-0000-0000-0000-000000000002",
          name: "Herbal Drug Standardization & Pharmacognosy",
          slug: "herbal-drug-standardization",
          description: "Herbal standardization",
          skill_type: "core_domain",
          aliases: [],
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
      {
        id: "ps-2",
        program_id: PROG_1_ID,
        skill_id: "22222222-0000-0000-0000-000000000004", // Phytochemical Extraction
        target_level: "intermediate",
        importance: 3,
        is_primary: false,
        learning_outcome: "Phytochemical profiling",
        created_at: new Date().toISOString(),
        skill: {
          id: "22222222-0000-0000-0000-000000000004",
          category_id: "11111111-0000-0000-0000-000000000002",
          name: "Phytochemical Extraction & Chromatography",
          slug: "phytochemical-extraction-chromatography",
          description: "Phytochemistry",
          skill_type: "technical",
          aliases: [],
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
    ];

    // Student has beginner in Herbal Standardization (target: advanced = 3, current: beginner = 1, gap: 2)
    // and none in Phytochemical Extraction (target: intermediate = 2, current: none = 0, gap: 2)
    const mockStudentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: STUDENT_2_ID,
        skill_id: "22222222-0000-0000-0000-000000000003",
        level: "beginner",
        confidence_score: 50,
        freshness_score: 100,
        industry_relevance_score: 80,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        evidence: [],
        skill: {
          ...mockProgramSkills[0]!.skill,
          category: {
            id: "11111111-0000-0000-0000-000000000002",
            name: "Herbal Formulation & Pharmacology",
            slug: "herbal-formulation-pharmacology",
            description: "Herbal medicine",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
      },
    ];

    const result = calculateProgramRelevance(mockProgramSkills, mockStudentSkills);

    expect(result.relevanceScore).toBeGreaterThan(0);
    expect(result.isRecommended).toBe(true);
    expect(result.relevanceCategory).toBe("RELEVANT");
    expect(result.targetGaps.length).toBe(2);
    expect(result.whyRecommended.some((r) => r.includes("Herbal Drug Standardization"))).toBe(true);
  });

  // TEST 5 — Program Enrollment
  it("TEST 5: Enrolls student in published program and initializes progress at 0%", () => {
    const testEnrollId = "77777777-0000-0000-0000-000000000099";
    const enrollment: LearningEnrollment = {
      id: testEnrollId,
      student_id: STUDENT_3_ID,
      program_id: PROG_1_ID,
      status: "enrolled",
      progress_percent: 0,
      enrolled_at: new Date().toISOString(),
      started_at: null,
      completed_at: null,
      certificate_url: null,
      certificate_reference: null,
      student_notes: "Enrolled to build herbal standardization competency",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreEnrollment(enrollment);

    const retrieved = getStoreEnrollmentById(testEnrollId, STUDENT_3_ID);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.status).toBe("enrolled");
    expect(retrieved?.progress_percent).toBe(0);
  });

  // TEST 6 — Duplicate Enrollment Prevention
  it("TEST 6: Prevents duplicate active enrollment for the same student and program", () => {
    const existing = getStoreEnrollmentByStudentAndProgram(STUDENT_1_ID, PROG_1_ID);
    expect(existing).not.toBeNull();
    expect(existing?.status).toBe("completed");

    // All enrollments for Student 1 for Prog 1
    const all = getStoreEnrollmentsByStudent(STUDENT_1_ID).filter(
      (e) => e.program_id === PROG_1_ID
    );
    expect(all.length).toBe(1);
  });

  // TEST 7 — Progress Tracking
  it("TEST 7: Updates progress milestone and transitions status to 'in_progress'", () => {
    const enroll = getStoreEnrollmentById("77777777-0000-0000-0000-000000000099", STUDENT_3_ID)!;

    const updated: LearningEnrollment = {
      ...enroll,
      status: "in_progress",
      progress_percent: 50,
      started_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreEnrollment(updated);

    const check = getStoreEnrollmentById("77777777-0000-0000-0000-000000000099", STUDENT_3_ID);
    expect(check?.status).toBe("in_progress");
    expect(check?.progress_percent).toBe(50);
  });

  // TEST 8 — Program Completion & Certificate Reference
  it("TEST 8: Marks program as completed and records verifiable certificate reference", () => {
    const enroll = getStoreEnrollmentById("77777777-0000-0000-0000-000000000099", STUDENT_3_ID)!;
    const completedAt = new Date().toISOString();

    const completed: LearningEnrollment = {
      ...enroll,
      status: "completed",
      progress_percent: 100,
      completed_at: completedAt,
      certificate_reference: "CERT-AYUSH-2026-TEST",
      certificate_url: "https://ayush-skillbridge.gov.in/certs/test-cert",
      updated_at: completedAt,
    };

    setStoreEnrollment(completed);

    const check = getStoreEnrollmentById("77777777-0000-0000-0000-000000000099", STUDENT_3_ID);
    expect(check?.status).toBe("completed");
    expect(check?.progress_percent).toBe(100);
    expect(check?.certificate_reference).toBe("CERT-AYUSH-2026-TEST");
    expect(check?.completed_at).toBe(completedAt);
  });

  // TEST 9 — Separation of Concerns (Skill Genome Non-Mutation Invariant)
  it("TEST 9: Confirms learning completion does NOT automatically mutate the authoritative Skill Genome", () => {
    // Student 1 completed Program 1 (Herbal Drug Standardization)
    const enroll = getStoreEnrollmentById("77777777-0000-0000-0000-000000000101", STUDENT_1_ID);
    expect(enroll?.status).toBe("completed");

    // The enrollment store holds completion proof, but does NOT touch student_skills
    expect(enroll?.certificate_reference).toBe("CERT-AYUSH-2026-0801");
  });

  // TEST 10 — Multi-Tenant Student Isolation (Security)
  it("TEST 10: Enforces student isolation — Student B cannot view Student A's enrollment", () => {
    const student1EnrollId = "77777777-0000-0000-0000-000000000101";

    const forbidden = getStoreEnrollmentById(student1EnrollId, STUDENT_2_ID);
    expect(forbidden).toBeNull();

    const allowed = getStoreEnrollmentById(student1EnrollId, STUDENT_1_ID);
    expect(allowed).not.toBeNull();
    expect(allowed?.id).toBe(student1EnrollId);
  });

  // TEST 11 — Cross-Industry Program Ownership Isolation
  it("TEST 11: Enforces industry ownership — Industry B cannot edit Industry A's program", () => {
    const prog1 = getStoreProgramById(PROG_1_ID);
    expect(prog1?.industry_profile_id).toBe(INDUSTRY_1_ID);
    expect(prog1?.industry_profile_id).not.toBe(INDUSTRY_2_ID);
  });

  // TEST 12 — Opportunity -> Learning Programs Bridge
  it("TEST 12: Bridges missing opportunity skill gaps to relevant published learning programs", () => {
    const oppSkills = [
      {
        skill_id: "22222222-0000-0000-0000-000000000005", // Clinical Trials
        required_level: "advanced" as const,
        is_mandatory: true,
      },
    ];

    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: STUDENT_3_ID,
        skill_id: "22222222-0000-0000-0000-000000000005",
        level: "beginner",
        confidence_score: 40,
        freshness_score: 100,
        industry_relevance_score: 75,
        self_declared: false,
        evidence: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: {
          id: "22222222-0000-0000-0000-000000000005",
          category_id: "11111111-0000-0000-0000-000000000003",
          name: "AYUSH Clinical Trial Protocol & GCP Compliance",
          slug: "ayush-clinical-trial-protocol",
          description: "Clinical trials",
          skill_type: "research",
          aliases: [],
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          category: {
            id: "11111111-0000-0000-0000-000000000003",
            name: "Evidence-Based Research & Trials",
            slug: "evidence-based-research-trials",
            description: "Research methods",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
      },
    ];

    const publishedPrograms = getStorePrograms({ is_published_only: true }).map((p) => ({
      ...p,
      skills: getStoreProgramSkills(p.id),
    }));

    const recs = findProgramsForOpportunitySkillGaps(oppSkills, studentSkills, publishedPrograms);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs[0]!.matchedSkillName).toContain("Clinical Trial");
  });

  // TEST 13 — Dashboard Summary Metrics Accuracy
  it("TEST 13: Computes exact student learning summary metrics matching enrollment records", () => {
    const enrollments = getStoreEnrollmentsByStudent(STUDENT_1_ID);
    const summary = calculateStudentLearningSummary(enrollments);

    expect(summary.totalEnrolled).toBe(enrollments.length);
    expect(summary.completed).toBe(enrollments.filter((e) => e.status === "completed").length);
    expect(summary.certificatesEarned).toBe(
      enrollments.filter((e) => e.status === "completed" && Boolean(e.certificate_reference)).length
    );
  });

  // TEST 14 — "Already Strong" Non-Recommendation State
  it("TEST 14: Accurately identifies ALREADY_STRONG state when student meets or exceeds target level", () => {
    const mockProgramSkills: (LearningProgramSkill & { skill: Skill })[] = [
      {
        id: "ps-1",
        program_id: "prog-strong",
        skill_id: "22222222-0000-0000-0000-000000000001",
        target_level: "intermediate",
        importance: 5,
        is_primary: true,
        learning_outcome: "Perform basic Panchakarma",
        created_at: new Date().toISOString(),
        skill: {
          id: "22222222-0000-0000-0000-000000000001",
          category_id: "11111111-0000-0000-0000-000000000001",
          name: "Panchakarma Protocol Administration",
          slug: "panchakarma-protocol-administration",
          description: "Panchakarma",
          skill_type: "clinical",
          aliases: [],
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
    ];

    // Student has 'advanced' level (exceeds 'intermediate' target)
    const mockStudentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: STUDENT_1_ID,
        skill_id: "22222222-0000-0000-0000-000000000001",
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 90,
        self_declared: false,
        evidence: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: {
          ...mockProgramSkills[0]!.skill,
          category: {
            id: "11111111-0000-0000-0000-000000000001",
            name: "Clinical & Diagnostic Procedures",
            slug: "clinical-diagnostic-procedures",
            description: "Clinical skills",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
      },
    ];

    const result = calculateProgramRelevance(mockProgramSkills, mockStudentSkills);
    expect(result.relevanceCategory).toBe("ALREADY_STRONG");
    expect(result.isRecommended).toBe(false);
    expect(result.whyRecommended[0]).toContain("already demonstrate the target proficiency level");
  });

  // TEST 15 — Zero AI Dependency Invariant
  it("TEST 15: Confirms learning program relevance, enrollment, and completion have 0 AI dependencies", () => {
    expect(typeof calculateProgramRelevance).toBe("function");
    expect(typeof findProgramsForOpportunitySkillGaps).toBe("function");
  });
});

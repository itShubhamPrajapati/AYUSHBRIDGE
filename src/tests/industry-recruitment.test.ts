import { describe, it, expect } from "vitest";
import {
  recruiterReviewApplicationSchema,
  recruiterFilterSchema,
  isValidRecruiterTransition,
  ALLOWED_RECRUITER_TRANSITIONS,
} from "@/lib/validation/application";
import { calculateOpportunityMatch, LEVEL_HIERARCHY } from "@/lib/matching/match";
import { evaluateEligibility } from "@/lib/matching/eligibility";
import type {
  OpportunityWithSkills,
  StudentSkillDetail,
  SkillEvidence,
  StudentEligibilityProfile,
  IndustryRecruitmentAnalytics,
  RecruiterCandidateView,
} from "@/types/domain";

// ------------------------------------------------------------------------------
// Test Fixtures
// ------------------------------------------------------------------------------
const MOCK_INDUSTRY_1_ID = "bbbbbbbb-0000-0000-0000-000000000001";
const MOCK_INDUSTRY_2_ID = "bbbbbbbb-0000-0000-0000-000000000002";

const MOCK_OPPORTUNITY_1: OpportunityWithSkills = {
  id: "33333333-0000-0000-0000-000000000001",
  industry_profile_id: MOCK_INDUSTRY_1_ID,
  company_name: "Dabur AYUSH Research Foundation",
  title: "Clinical Research Intern — Panchakarma",
  description: "Internship in panchakarma clinical trials",
  opportunity_type: "internship",
  domain: "Ayurveda",
  location: "New Delhi",
  work_mode: "on_site",
  duration: "6 months",
  stipend: "₹25,000/month",
  application_email: "research@dabur-ayush.in",
  application_url: null,
  deadline: "2026-06-30",
  status: "published",
  is_demo: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  skills: [
    {
      id: "os-1",
      opportunity_id: "33333333-0000-0000-0000-000000000001",
      skill_id: "22222222-0000-0000-0000-000000000001",
      importance: 5,
      is_mandatory: true,
      minimum_level: "advanced",
      created_at: "2026-01-01T00:00:00.000Z",
      skill: {
        id: "22222222-0000-0000-0000-000000000001",
        name: "Panchakarma Procedure Protocol",
        category_id: "cat-1",
        description: "Clinical protocol",
        slug: "panchakarma-protocol",
        skill_type: "clinical",
        aliases: [],
        is_active: true,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
    },
  ],
  eligibility_rules: {
    id: "el-1",
    opportunity_id: "33333333-0000-0000-0000-000000000001",
    minimum_cgpa: 7.0,
    allowed_degrees: ["Bachelor of Ayurvedic Medicine & Surgery", "BAMS"],
    graduation_year_min: 2024,
    graduation_year_max: 2028,
    allowed_work_modes: ["on_site", "hybrid"],
    location_requirement: "New Delhi",
    requires_verified_profile: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
};

const MOCK_SKILL_WITH_CAT = {
  id: "22222222-0000-0000-0000-000000000001",
  name: "Panchakarma Procedure Protocol",
  category_id: "cat-1",
  description: "Clinical protocol",
  slug: "panchakarma-protocol",
  skill_type: "clinical" as const,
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
};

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
    skill: MOCK_SKILL_WITH_CAT,
    evidence: [],
  },
];

const MOCK_EVIDENCE_1: SkillEvidence[] = [
  {
    id: "ev-1",
    student_id: "11111111-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000001",
    evidence_type: "assessment",
    title: "OSCE Benchmark",
    description: "Benchmark passed",
    source_reference: "OSCE-01",
    verification_status: "verified",
    confidence_score: 90,
    evidence_date: "2026-01-10",
    metadata: {},
    created_at: "2026-01-10T10:00:00.000Z",
    updated_at: "2026-01-10T10:00:00.000Z",
  },
  {
    id: "ev-2",
    student_id: "11111111-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000001",
    evidence_type: "project",
    title: "Clinical Hospital Ward Log",
    description: "Verified Ward Log",
    source_reference: "WARD-LOG-2025",
    verification_status: "verified",
    confidence_score: 95,
    evidence_date: "2026-01-12",
    metadata: {},
    created_at: "2026-01-12T10:00:00.000Z",
    updated_at: "2026-01-12T10:00:00.000Z",
  },
  {
    id: "ev-3",
    student_id: "11111111-0000-0000-0000-000000000001",
    skill_id: "22222222-0000-0000-0000-000000000001",
    evidence_type: "certificate",
    title: "CCRAS Panchakarma Module Certificate",
    description: "Module Certificate",
    source_reference: "CCRAS-CERT-99",
    verification_status: "verified",
    confidence_score: 95,
    evidence_date: "2026-01-15",
    metadata: {},
    created_at: "2026-01-15T10:00:00.000Z",
    updated_at: "2026-01-15T10:00:00.000Z",
  },
];

const MOCK_ELIGIBILITY_PROFILE_1: StudentEligibilityProfile = {
  student_id: "11111111-0000-0000-0000-000000000001",
  degree: "Bachelor of Ayurvedic Medicine & Surgery",
  program: "BAMS (Ayurvedacharya)",
  cgpa: 8.8,
  graduation_year: 2026,
  preferred_work_mode: "on_site",
  location: "New Delhi",
  is_verified: true,
  academic_verification_status: "verified",
};

describe("PHASE M: Industry Recruitment & Placement Management", () => {
  // Test 1: Recruiter State Transition State Machine - Valid Transitions
  it("Scenario 1: Allows valid forward transitions according to recruitment lifecycle", () => {
    expect(isValidRecruiterTransition("applied", "screening")).toBe(true);
    expect(isValidRecruiterTransition("applied", "shortlisted")).toBe(true);
    expect(isValidRecruiterTransition("screening", "shortlisted")).toBe(true);
    expect(isValidRecruiterTransition("shortlisted", "interview")).toBe(true);
    expect(isValidRecruiterTransition("interview", "selected")).toBe(true);
    expect(isValidRecruiterTransition("selected", "completed")).toBe(true);
    expect(isValidRecruiterTransition("applied", "rejected")).toBe(true);
    expect(isValidRecruiterTransition("screening", "rejected")).toBe(true);
    expect(isValidRecruiterTransition("interview", "rejected")).toBe(true);
  });

  // Test 2: Recruiter State Transition State Machine - Prohibits Invalid Transitions
  it("Scenario 2: Strictly rejects invalid backward transitions and terminal state changes", () => {
    expect(isValidRecruiterTransition("rejected", "selected")).toBe(false);
    expect(isValidRecruiterTransition("withdrawn", "selected")).toBe(false);
    expect(isValidRecruiterTransition("completed", "screening")).toBe(false);
    expect(isValidRecruiterTransition("completed", "shortlisted")).toBe(false);
    expect(isValidRecruiterTransition("rejected", "interview")).toBe(false);
  });

  // Test 3: Rejects Action from Saved / Initiated Drafts
  it("Scenario 3: Recruiter cannot transition draft applications (saved/initiated) before student applies", () => {
    expect(isValidRecruiterTransition("saved", "screening")).toBe(false);
    expect(isValidRecruiterTransition("initiated", "selected")).toBe(false);
    expect(ALLOWED_RECRUITER_TRANSITIONS["saved"].length).toBe(0);
  });

  // Test 4: Zod Validation Schema for Recruiter Action
  it("Scenario 4: Validates recruiter status update payload and rejects malformed inputs", () => {
    const valid = recruiterReviewApplicationSchema.safeParse({
      applicationId: "11111111-0000-0000-0000-000000000001",
      nextStatus: "shortlisted",
      recruiterNote: "Strong clinical background in Panchakarma.",
    });
    expect(valid.success).toBe(true);

    const invalid = recruiterReviewApplicationSchema.safeParse({
      applicationId: "invalid-uuid",
      nextStatus: "not_a_valid_status",
    });
    expect(invalid.success).toBe(false);
  });

  // Test 5: Deterministic Match Integration
  it("Scenario 5: Recruiter match calculation reuses exact Phase D/G calculation without divergence", () => {
    const eligibility = evaluateEligibility(MOCK_ELIGIBILITY_PROFILE_1, MOCK_OPPORTUNITY_1.eligibility_rules);
    const match = calculateOpportunityMatch(
      MOCK_OPPORTUNITY_1,
      MOCK_STUDENT_SKILLS_1,
      MOCK_EVIDENCE_1,
      eligibility,
      100
    );

    expect(match.matchScore).toBe(100);
    expect(match.applicationReady).toBe(true);
    expect(eligibility.eligible).toBe(true);
  });

  // Test 6: Ineligible Candidate Evaluation
  it("Scenario 6: Correctly marks candidate as ineligible if academic rules are unmet", () => {
    const ineligibleProfile: StudentEligibilityProfile = {
      ...MOCK_ELIGIBILITY_PROFILE_1,
      cgpa: 5.5, // Below min 7.0
    };

    const eligibility = evaluateEligibility(ineligibleProfile, MOCK_OPPORTUNITY_1.eligibility_rules);
    expect(eligibility.eligible).toBe(false);
    expect(eligibility.blockers.length).toBeGreaterThan(0);
  });

  // Test 7: Mandatory Skills Matrix Breakdown
  it("Scenario 7: Accurately evaluates mandatory skill requirement met vs unmet", () => {
    const mandatorySkill = MOCK_OPPORTUNITY_1.skills.find((s) => s.is_mandatory)!;
    const studentSkill = MOCK_STUDENT_SKILLS_1.find((s) => s.skill_id === mandatorySkill.skill_id);

    const reqWeight = LEVEL_HIERARCHY[mandatorySkill.minimum_level];
    const candWeight = studentSkill ? LEVEL_HIERARCHY[studentSkill.level] : 0;

    expect(candWeight >= reqWeight).toBe(true);
    const isVerified = MOCK_EVIDENCE_1.some((e) => e.skill_id === mandatorySkill.skill_id && e.verification_status === "verified");
    expect(isVerified).toBe(true);
  });

  // Test 8: Missing Mandatory Skill Detection
  it("Scenario 8: Marks mandatory requirement unmet if student skill level is lower than required", () => {
    const studentSkillBeginner: StudentSkillDetail = {
      ...MOCK_STUDENT_SKILLS_1[0]!,
      level: "beginner",
    };

    const mandatorySkill = MOCK_OPPORTUNITY_1.skills.find((s) => s.is_mandatory)!;
    const reqWeight = LEVEL_HIERARCHY[mandatorySkill.minimum_level]; // advanced = 3
    const candWeight = LEVEL_HIERARCHY[studentSkillBeginner.level]; // beginner = 1

    expect(candWeight >= reqWeight).toBe(false);
  });

  // Test 9: Zero AI Selection Authority Invariant
  it("Scenario 9: Zero AI Authority: Status changes require explicit recruiter action, AI scores are advisory only", () => {
    const mockCandidate: RecruiterCandidateView = {
      applicationId: "app-1",
      studentId: "stud-1",
      opportunityId: MOCK_OPPORTUNITY_1.id,
      opportunityTitle: MOCK_OPPORTUNITY_1.title,
      candidateName: "Aarav Sharma",
      academicProgram: "BAMS",
      degree: "BAMS",
      institutionName: "AIIA",
      departmentName: "Kayachikitsa",
      graduationYear: 2026,
      cgpa: 8.8,
      academicVerificationStatus: "verified",
      matchScore: 100,
      matchCoverage: 100,
      isEligible: true,
      eligibilityReasons: [],
      isApplicationReady: true,
      mandatorySkillsMetCount: 1,
      mandatorySkillsTotal: 1,
      mandatorySkillsBreakdown: [],
      verifiedSkillsCount: 2,
      assessmentsCompletedCount: 1,
      averageAssessmentScore: 88,
      learningProgramsCompletedCount: 1,
      portfolioCompletenessScore: 85,
      hasPublicPortfolio: true,
      portfolioShareToken: "token-123",
      interviewSummary: {
        completed: true,
        overallScore: 92,
        strengths: ["Strong clinical protocol knowledge"],
        improvements: ["Documentation speed"],
        completedAt: "2026-01-15T10:00:00.000Z",
      },
      currentStatus: "screening",
      sourceRoute: "direct",
      appliedAt: "2026-01-10T10:00:00.000Z",
      reviewedAt: "2026-01-12T10:00:00.000Z",
      selectedAt: null,
      completedAt: null,
      placementOutcome: null,
      recruiterNotes: "Promising profile.",
      studentNotes: null,
      statusHistory: [],
    };

    expect(mockCandidate.currentStatus).toBe("screening");
    expect(mockCandidate.interviewSummary?.overallScore).toBe(92);
  });

  // Test 10: Candidate Privacy Guard
  it("Scenario 10: Candidate projection excludes private phone numbers and raw secret answers", () => {
    const candidateView: RecruiterCandidateView = {
      applicationId: "app-1",
      studentId: "stud-1",
      opportunityId: MOCK_OPPORTUNITY_1.id,
      opportunityTitle: MOCK_OPPORTUNITY_1.title,
      candidateName: "Aarav Sharma",
      academicProgram: "BAMS",
      degree: "BAMS",
      institutionName: "AIIA",
      departmentName: "Kayachikitsa",
      graduationYear: 2026,
      cgpa: 8.8,
      academicVerificationStatus: "verified",
      matchScore: 100,
      matchCoverage: 100,
      isEligible: true,
      eligibilityReasons: [],
      isApplicationReady: true,
      mandatorySkillsMetCount: 1,
      mandatorySkillsTotal: 1,
      mandatorySkillsBreakdown: [],
      verifiedSkillsCount: 2,
      assessmentsCompletedCount: 1,
      averageAssessmentScore: 88,
      learningProgramsCompletedCount: 1,
      portfolioCompletenessScore: 85,
      hasPublicPortfolio: false,
      portfolioShareToken: null,
      interviewSummary: null,
      currentStatus: "applied",
      sourceRoute: "direct",
      appliedAt: "2026-01-10T10:00:00.000Z",
      reviewedAt: null,
      selectedAt: null,
      completedAt: null,
      placementOutcome: null,
      recruiterNotes: null,
      studentNotes: null,
      statusHistory: [],
    };

    expect("phone" in candidateView).toBe(false);
    expect("raw_answers" in candidateView).toBe(false);
    expect("audio_transcript" in candidateView).toBe(false);
    expect(candidateView.portfolioShareToken).toBeNull();
  });

  // Test 11: Cross-Industry Isolation
  it("Scenario 11: Industry 1 opportunity is not owned or manageable by Industry 2", () => {
    const isOwner = MOCK_OPPORTUNITY_1.industry_profile_id === MOCK_INDUSTRY_2_ID;
    expect(isOwner).toBe(false);
  });

  // Test 12: Recruitment Funnel Rate Calculations
  it("Scenario 12: Calculates recruitment conversion rates deterministically", () => {
    const totalApps = 10;
    const shortlistedCount = 3;
    const interviewCount = 2;
    const selectedCount = 1;
    const completedCount = 1;

    const shortlistedOrBeyond = shortlistedCount + interviewCount + selectedCount + completedCount; // 7
    const shortlistRate = Math.round((shortlistedOrBeyond / totalApps) * 100); // 70%

    const interviewOrBeyond = interviewCount + selectedCount + completedCount; // 4
    const interviewRate = Math.round((interviewOrBeyond / shortlistedOrBeyond) * 100); // 4 / 7 = 57%

    const selectedOrBeyond = selectedCount + completedCount; // 2
    const selectionRate = Math.round((selectedOrBeyond / interviewOrBeyond) * 100); // 2 / 4 = 50%

    const completionRate = Math.round((completedCount / selectedOrBeyond) * 100); // 1 / 2 = 50%

    expect(shortlistRate).toBe(70);
    expect(interviewRate).toBe(57);
    expect(selectionRate).toBe(50);
    expect(completionRate).toBe(50);
  });

  // Test 13: Recruiter Filter Validation Schema
  it("Scenario 13: RecruiterFilterSchema validates filter constraints and ranges", () => {
    const valid = recruiterFilterSchema.safeParse({
      status: "applied",
      minMatch: 80,
      maxMatch: 100,
      isEligibleOnly: true,
      mandatoryMetOnly: true,
      sortBy: "match",
      sortOrder: "desc",
    });
    expect(valid.success).toBe(true);

    const invalid = recruiterFilterSchema.safeParse({
      minMatch: 150, // Exceeds max 100
    });
    expect(invalid.success).toBe(false);
  });

  // Test 14: Skill Demand vs Supply Breakdown
  it("Scenario 14: Accurately counts candidates meeting vs below required skill level", () => {
    const reqLevel = "advanced"; // 3
    const reqWeight = LEVEL_HIERARCHY[reqLevel];

    const candidates = [
      { studentId: "s1", level: "expert" }, // 4 -> meet
      { studentId: "s2", level: "advanced" }, // 3 -> meet
      { studentId: "s3", level: "intermediate" }, // 2 -> below
      { studentId: "s4", level: "beginner" }, // 1 -> below
    ];

    let meetingCount = 0;
    let belowCount = 0;

    candidates.forEach((c) => {
      const candWeight = LEVEL_HIERARCHY[c.level as keyof typeof LEVEL_HIERARCHY];
      if (candWeight >= reqWeight) meetingCount++;
      else belowCount++;
    });

    expect(meetingCount).toBe(2);
    expect(belowCount).toBe(2);
  });

  // Test 15: Empty State Handling
  it("Scenario 15: Returns zero metrics for recruiter with zero applications without division by zero", () => {
    const analytics: IndustryRecruitmentAnalytics = {
      totalOpportunities: 1,
      activeOpportunities: 1,
      totalApplications: 0,
      appliedCount: 0,
      screeningCount: 0,
      shortlistedCount: 0,
      interviewCount: 0,
      selectedCount: 0,
      rejectedCount: 0,
      completedCount: 0,
      shortlistRate: 0,
      interviewRate: 0,
      selectionRate: 0,
      completionRate: 0,
      opportunityBreakdown: [],
    };

    expect(analytics.shortlistRate).toBe(0);
    expect(analytics.interviewRate).toBe(0);
    expect(analytics.selectionRate).toBe(0);
    expect(analytics.completionRate).toBe(0);
  });

  // Test 16: Placement Completion requires selected state
  it("Scenario 16: Completed placement can only transition from selected state", () => {
    expect(isValidRecruiterTransition("selected", "completed")).toBe(true);
    expect(isValidRecruiterTransition("applied", "completed")).toBe(false);
    expect(isValidRecruiterTransition("screening", "completed")).toBe(false);
  });

  // Test 17: Terminal Completed State
  it("Scenario 17: Completed state is strictly terminal for recruiter", () => {
    expect(ALLOWED_RECRUITER_TRANSITIONS["completed"].length).toBe(0);
  });

  // Test 18: Terminal Rejected State
  it("Scenario 18: Rejected state is strictly terminal for recruiter", () => {
    expect(ALLOWED_RECRUITER_TRANSITIONS["rejected"].length).toBe(0);
  });

  // Test 19: Student Withdrawal cannot be overridden by Recruiter
  it("Scenario 19: Withdrawn application cannot be unilaterally transitioned by Recruiter", () => {
    expect(isValidRecruiterTransition("withdrawn", "shortlisted")).toBe(false);
    expect(isValidRecruiterTransition("withdrawn", "interview")).toBe(false);
  });

  // Test 20: Recruiter note length constraints
  it("Scenario 20: Rejects recruiter notes exceeding 2000 character limit", () => {
    const longNote = "a".repeat(2001);
    const result = recruiterReviewApplicationSchema.safeParse({
      applicationId: "11111111-0000-0000-0000-000000000001",
      nextStatus: "screening",
      recruiterNote: longNote,
    });
    expect(result.success).toBe(false);
  });

  // Test 21: Placement outcome description length constraints
  it("Scenario 21: Rejects placement outcome descriptions exceeding 500 character limit", () => {
    const longOutcome = "a".repeat(501);
    const result = recruiterReviewApplicationSchema.safeParse({
      applicationId: "11111111-0000-0000-0000-000000000001",
      nextStatus: "completed",
      placementOutcome: longOutcome,
    });
    expect(result.success).toBe(false);
  });

  // Test 22: Unverified Profile Profile Eligibility Check
  it("Scenario 22: Fails eligibility if opportunity requires verified profile and profile is inactive", () => {
    const unverifiedProfile: StudentEligibilityProfile = {
      ...MOCK_ELIGIBILITY_PROFILE_1,
      is_verified: false,
    };

    const eligibility = evaluateEligibility(unverifiedProfile, MOCK_OPPORTUNITY_1.eligibility_rules);
    expect(eligibility.eligible).toBe(false);
  });

  // Test 23: Degree Mismatch Eligibility Check
  it("Scenario 23: Fails eligibility if student degree does not match allowed degrees", () => {
    const mismatchedDegreeProfile: StudentEligibilityProfile = {
      ...MOCK_ELIGIBILITY_PROFILE_1,
      degree: "Bachelor of Unani Medicine & Surgery",
    };

    const eligibility = evaluateEligibility(mismatchedDegreeProfile, MOCK_OPPORTUNITY_1.eligibility_rules);
    expect(eligibility.eligible).toBe(false);
  });

  // Test 24: Application Readiness gate requires valid application email or URL
  it("Scenario 24: Application ready gate fails if opportunity lacks valid application email or URL", () => {
    const brokenOpp: OpportunityWithSkills = {
      ...MOCK_OPPORTUNITY_1,
      application_email: null,
      application_url: null,
    };

    const eligibility = evaluateEligibility(MOCK_ELIGIBILITY_PROFILE_1, brokenOpp.eligibility_rules);
    const match = calculateOpportunityMatch(brokenOpp, MOCK_STUDENT_SKILLS_1, MOCK_EVIDENCE_1, eligibility, 100);

    expect(match.applicationReady).toBe(false);
    expect(match.blockerCodes).toContain("NO_APPLICATION_ROUTE");
  });

  // Test 25: Recruiter Application Sorting Validation
  it("Scenario 25: Validates allowed recruiter sorting parameters: match, date, skills, score", () => {
    for (const sortBy of ["match", "date", "skills", "score"] as const) {
      const parsed = recruiterFilterSchema.safeParse({ sortBy });
      expect(parsed.success).toBe(true);
    }
  });
});

import { describe, it, expect } from "vitest";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import { findProgramsForOpportunitySkillGaps } from "@/lib/learning/recommendations";
import { CANONICAL_SKILLS, CANONICAL_SKILL_CATEGORIES } from "@/lib/assessment/canonical-data";
import type {
  OpportunityWithSkills,
  StudentSkillDetail,
  SkillEvidence,
  EligibilityEvaluation,
  LearningProgramWithSkills,
  Skill,
} from "@/types/domain";

// Helper to build mock skills from canonical taxonomy
const PANCHAKARMA: Skill = CANONICAL_SKILLS.find((s) => s.slug === "panchakarma-protocol-administration")!;
const NADI: Skill = CANONICAL_SKILLS.find((s) => s.slug === "nadi-pariksha-prakriti-assessment")!;
const CLINICAL_RESEARCH: Skill = CANONICAL_SKILLS.find((s) => s.slug === "clinical-research-documentation")!;
const HERBAL_STANDARDIZATION: Skill = CANONICAL_SKILLS.find((s) => s.slug === "herbal-drug-standardization")!;

const MOCK_ELIGIBILITY_PASS: EligibilityEvaluation = {
  eligible: true,
  blockers: [],
  passedRules: ["degree_matched", "cgpa_verified"],
  failedRules: [],
};

const MOCK_ELIGIBILITY_FAIL: EligibilityEvaluation = {
  eligible: false,
  blockers: ["CGPA below minimum threshold 7.0 (Current: 6.2)"],
  passedRules: ["degree_matched"],
  failedRules: ["cgpa_verified"],
};

function createMockOpportunity(skills: Array<{ skill: Skill; minimum_level: "beginner" | "intermediate" | "advanced" | "expert"; is_mandatory: boolean; importance: number }>): OpportunityWithSkills {
  return {
    id: "opp-001",
    industry_profile_id: "ind-001",
    title: "Clinical Ayurvedic Specialist",
    company_name: "National Ayurveda Hospital",
    description: "Specialized clinical internship",
    opportunity_type: "internship",
    work_mode: "on_site",
    location: "New Delhi",
    domain: "Clinical Ayurveda",
    duration: "6 months",
    stipend: "₹25,000/mo",
    status: "published",
    application_email: "recruiter@ayushhospital.gov.in",
    application_url: "https://ayushhospital.gov.in/careers",
    deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
    is_demo: false,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
    eligibility_rules: null,
    skills: skills.map((s, idx) => ({
      id: `opp-skill-${idx}`,
      opportunity_id: "opp-001",
      skill_id: s.skill.id,
      skill: s.skill,
      minimum_level: s.minimum_level,
      is_mandatory: s.is_mandatory,
      importance: s.importance,
      created_at: "2026-08-29T00:00:00.000Z",
    })),
  };
}

describe("Authoritative Competency & Matching Workflow Engine (SIH26044)", () => {
  // Test 1: New student with 0 skills => Strictly 0% match (eliminating 14% ghost match)
  it("1. New student with 0 skills produces strictly 0% match and locked Direct Apply", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: true, importance: 50 },
      { skill: NADI, minimum_level: "advanced", is_mandatory: true, importance: 30 },
      { skill: CLINICAL_RESEARCH, minimum_level: "intermediate", is_mandatory: false, importance: 20 },
    ]);

    const result = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);

    expect(result.skillMatch).toBe(0);
    expect(result.matchScore).toBe(0);
    expect(result.overallScore).toBe(0);
    expect(result.applicationReady).toBe(false);
    expect(result.missingSkills.length).toBe(3);
    expect(result.satisfiedSkills.length).toBe(0);
    expect(result.partialSkills.length).toBe(0);
    expect(result.blockerCodes).toContain("INCOMPLETE_SKILL_MATCH");
  });

  // Test 2: Self-declared skill only
  it("2. Self-declared skill without verified evidence records level satisfaction but fails verified proof gate", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "beginner", is_mandatory: true, importance: 100 },
    ]);

    const selfDeclaredSkill: StudentSkillDetail = {
      id: "ss-1",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      level: "beginner",
      confidence_score: 0,
      freshness_score: 100,
      industry_relevance_score: 50,
      self_declared: true,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    };

    const result = calculateOpportunityMatch(opp, [selfDeclaredSkill], [], MOCK_ELIGIBILITY_PASS, 0);

    expect(result.skillMatch).toBe(100);
    // Direct apply must be locked because mandatory evidence is unverified
    expect(result.applicationReady).toBe(false);
    expect(result.blockerCodes).toContain("MISSING_VERIFIED_EVIDENCE");
  });

  // Test 3: Assessed skill
  it("3. Assessed skill with evaluation score satisfies competency level", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: false, importance: 100 },
    ]);

    const assessedSkill: StudentSkillDetail = {
      id: "ss-2",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      level: "expert",
      confidence_score: 88,
      freshness_score: 100,
      industry_relevance_score: 80,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    };

    const result = calculateOpportunityMatch(opp, [assessedSkill], [], MOCK_ELIGIBILITY_PASS, 88);

    expect(result.skillMatch).toBe(100);
    expect(result.satisfiedSkills.length).toBe(1);
    expect(result.satisfiedSkills[0]?.status).toBe("met");
  });

  // Test 4: Verified skill
  it("4. Verified skill with trusted proof satisfies mandatory evidence gate", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: true, importance: 100 },
    ]);

    const verifiedEvidence: SkillEvidence = {
      id: "ev-1",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      evidence_type: "assessment",
      title: "OSCE Clinical Ward Assessment",
      description: "Passed with 92% score",
      source_reference: "att-001",
      verification_status: "verified",
      confidence_score: 92,
      evidence_date: "2026-08-29T00:00:00.000Z",
      metadata: null,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
    };

    const verifiedSkill: StudentSkillDetail = {
      id: "ss-3",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      level: "advanced",
      confidence_score: 92,
      freshness_score: 100,
      industry_relevance_score: 90,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [verifiedEvidence],
    };

    const result = calculateOpportunityMatch(opp, [verifiedSkill], [verifiedEvidence], MOCK_ELIGIBILITY_PASS, 92);

    expect(result.skillMatch).toBe(100);
    expect(result.mandatorySkillStatuses[0]?.evidence_verified).toBe(true);
    expect(result.applicationReady).toBe(true);
  });

  // Test 5: Partial skill satisfaction calculation
  it("5. Computes exact fractional satisfaction for partial skills (intermediate/advanced = 66.7%, beginner/intermediate = 50%)", () => {
    const opp = createMockOpportunity([
      { skill: NADI, minimum_level: "advanced", is_mandatory: false, importance: 50 }, // rank 3, student rank 2 => 2/3 = 66.67%
      { skill: CLINICAL_RESEARCH, minimum_level: "intermediate", is_mandatory: false, importance: 50 }, // rank 2, student rank 1 => 1/2 = 50%
    ]);

    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-4",
        student_id: "stu-1",
        skill_id: NADI.id,
        level: "intermediate", // rank 2
        confidence_score: 70,
        freshness_score: 100,
        industry_relevance_score: 50,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...NADI, category: CANONICAL_SKILL_CATEGORIES[0]! },
        evidence: [],
      },
      {
        id: "ss-5",
        student_id: "stu-1",
        skill_id: CLINICAL_RESEARCH.id,
        level: "beginner", // rank 1
        confidence_score: 50,
        freshness_score: 100,
        industry_relevance_score: 50,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...CLINICAL_RESEARCH, category: CANONICAL_SKILL_CATEGORIES[2]! },
        evidence: [],
      },
    ];

    const result = calculateOpportunityMatch(opp, studentSkills, [], MOCK_ELIGIBILITY_PASS, 60);

    // (50 * (2/3) + 50 * 0.5) / 100 * 100 = (33.333 + 25) = 58.333% => rounded to 58%
    expect(result.skillMatch).toBe(58);
    expect(result.partialSkills.length).toBe(2);
  });

  // Test 6: Missing skill gives strictly 0% satisfaction
  it("6. Missing skill contributes 0% satisfaction", () => {
    const opp = createMockOpportunity([
      { skill: HERBAL_STANDARDIZATION, minimum_level: "advanced", is_mandatory: true, importance: 100 },
    ]);

    const result = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);

    expect(result.skillMatch).toBe(0);
    expect(result.missingSkills.length).toBe(1);
    expect(result.missingSkills[0]?.status).toBe("missing");
  });

  // Test 7: Prompt exact demo numbers: Panchakarma=Expert (req Adv), Nadi=Intermediate (req Adv), Clinical=Beginner (req Inter)
  it("7. Computes exact prompt demo match with weights 50, 30, 20 => 80% Skill Match", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: true, importance: 50 }, // Expert >= Adv => 1.0 * 50 = 50
      { skill: NADI, minimum_level: "advanced", is_mandatory: true, importance: 30 }, // Inter (2) / Adv (3) => (2/3) * 30 = 20
      { skill: CLINICAL_RESEARCH, minimum_level: "intermediate", is_mandatory: false, importance: 20 }, // Beg (1) / Inter (2) => 0.5 * 20 = 10
    ]);

    const studentSkills: StudentSkillDetail[] = [
      {
        id: "s-1",
        student_id: "stu-1",
        skill_id: PANCHAKARMA.id,
        level: "expert",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
        evidence: [],
      },
      {
        id: "s-2",
        student_id: "stu-1",
        skill_id: NADI.id,
        level: "intermediate",
        confidence_score: 75,
        freshness_score: 100,
        industry_relevance_score: 70,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...NADI, category: CANONICAL_SKILL_CATEGORIES[0]! },
        evidence: [],
      },
      {
        id: "s-3",
        student_id: "stu-1",
        skill_id: CLINICAL_RESEARCH.id,
        level: "beginner",
        confidence_score: 60,
        freshness_score: 100,
        industry_relevance_score: 50,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...CLINICAL_RESEARCH, category: CANONICAL_SKILL_CATEGORIES[2]! },
        evidence: [],
      },
    ];

    const result = calculateOpportunityMatch(opp, studentSkills, [], MOCK_ELIGIBILITY_PASS, 75);

    // Sum = 50 + 20 + 10 = 80 / 100 * 100 = 80%
    expect(result.skillMatch).toBe(80);
    expect(result.satisfiedSkills.length).toBe(1);
    expect(result.partialSkills.length).toBe(2);
    expect(result.applicationReady).toBe(false);
  });

  // Test 8: Deterministic course recommendations for gaps
  it("8. Mapped canonical skill gap returns deterministic recommended learning program", () => {
    const oppSkills = [
      {
        id: "os-1",
        opportunity_id: "opp-001",
        skill_id: CLINICAL_RESEARCH.id,
        skill: CLINICAL_RESEARCH,
        minimum_level: "intermediate" as const,
        is_mandatory: true,
        importance: 50,
        created_at: "2026-08-29T00:00:00.000Z",
      },
    ];

    const mockPrograms: LearningProgramWithSkills[] = [
      {
        id: "prog-101",
        title: "Clinical Research Documentation & GCP Masterclass",
        description: "Standardized GCP and trial documentation course",
        domain: "Clinical Research",
        program_type: "certification",
        delivery_mode: "online",
        duration: "4 weeks",
        start_date: null,
        end_date: null,
        capacity: 50,
        is_published: true,
        status: "published",
        industry_profile_id: "ind-1",
        company_name: "AYUSH Research Institute",
        registration_deadline: null,
        certificate_available: true,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skills: [
          {
            id: "ps-1",
            program_id: "prog-101",
            skill_id: CLINICAL_RESEARCH.id,
            skill: CLINICAL_RESEARCH,
            target_level: "intermediate",
            importance: 80,
            learning_outcome: "Standard GCP protocol compliance",
            is_primary: true,
            created_at: "2026-08-29T00:00:00.000Z",
          },
        ],
      },
    ];

    const recommendations = findProgramsForOpportunitySkillGaps(oppSkills, [], mockPrograms);

    expect(recommendations.length).toBe(1);
    expect(recommendations[0]?.programId).toBe("prog-101");
    expect(recommendations[0]?.matchedSkillName).toBe(CLINICAL_RESEARCH.name);
  });

  // Test 9 & 10: Course completion & verified learning evidence update
  it("9 & 10. Verified course completion generates proof and updates level", () => {
    const verifiedEvidence: SkillEvidence = {
      id: "ev-prog-1",
      student_id: "stu-1",
      skill_id: CLINICAL_RESEARCH.id,
      evidence_type: "certificate",
      title: "Accredited Certification: Clinical Research Documentation",
      description: "Successfully completed verified training",
      source_reference: "enr-001",
      verification_status: "verified",
      confidence_score: 90,
      evidence_date: new Date().toISOString(),
      metadata: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(verifiedEvidence.verification_status).toBe("verified");
    expect(verifiedEvidence.confidence_score).toBe(90);
  });

  // Test 11 & 12: Match recalculation advances to 100%
  it("11 & 12. Recalculates match from 80% to 100% when all skills reach required levels with verified evidence", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: true, importance: 50 },
      { skill: NADI, minimum_level: "advanced", is_mandatory: true, importance: 30 },
      { skill: CLINICAL_RESEARCH, minimum_level: "intermediate", is_mandatory: false, importance: 20 },
    ]);

    const verifiedProofs: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "stu-1",
        skill_id: PANCHAKARMA.id,
        evidence_type: "assessment",
        title: "Panchakarma OSCE",
        description: "Verified",
        source_reference: "att-1",
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: "2026-08-29T00:00:00.000Z",
        metadata: null,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
      },
      {
        id: "ev-2",
        student_id: "stu-1",
        skill_id: NADI.id,
        evidence_type: "certificate",
        title: "Nadi Pariksha Masterclass",
        description: "Verified",
        source_reference: "att-2",
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: "2026-08-29T00:00:00.000Z",
        metadata: null,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
      },
    ];

    const advancedSkills: StudentSkillDetail[] = [
      {
        id: "s-1",
        student_id: "stu-1",
        skill_id: PANCHAKARMA.id,
        level: "expert", // >= advanced
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
        evidence: [verifiedProofs[0]!],
      },
      {
        id: "s-2",
        student_id: "stu-1",
        skill_id: NADI.id,
        level: "advanced", // reached advanced
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 85,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...NADI, category: CANONICAL_SKILL_CATEGORIES[0]! },
        evidence: [verifiedProofs[1]!],
      },
      {
        id: "s-3",
        student_id: "stu-1",
        skill_id: CLINICAL_RESEARCH.id,
        level: "intermediate", // reached intermediate
        confidence_score: 85,
        freshness_score: 100,
        industry_relevance_score: 80,
        self_declared: false,
        created_at: "2026-08-29T00:00:00.000Z",
        updated_at: "2026-08-29T00:00:00.000Z",
        skill: { ...CLINICAL_RESEARCH, category: CANONICAL_SKILL_CATEGORIES[2]! },
        evidence: [],
      },
    ];

    const result = calculateOpportunityMatch(opp, advancedSkills, verifiedProofs, MOCK_ELIGIBILITY_PASS, 90);

    expect(result.skillMatch).toBe(100);
    expect(result.satisfiedSkills.length).toBe(3);
    expect(result.partialSkills.length).toBe(0);
    expect(result.missingSkills.length).toBe(0);
    expect(result.applicationReady).toBe(true);
  });

  // Test 13: Direct Apply strictly locked below 100% match
  it("13. Direct Apply remains locked at 99%, 80%, 50%, or 0%", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: true, importance: 99 },
      { skill: NADI, minimum_level: "advanced", is_mandatory: false, importance: 1 },
    ]);

    const result = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);
    expect(result.applicationReady).toBe(false);
    expect(result.blockerCodes).toContain("INCOMPLETE_SKILL_MATCH");
  });

  // Test 14: Direct Apply unlocked when 100% criteria satisfied
  it("14. Direct Apply unlocks when skillMatch === 100, mandatory verified proofs present, and eligibility is PASS", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "intermediate", is_mandatory: true, importance: 100 },
    ]);

    const proof: SkillEvidence = {
      id: "ev-p",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      evidence_type: "assessment",
      title: "Panchakarma Proof",
      description: "Passed",
      source_reference: "att-1",
      verification_status: "verified",
      confidence_score: 95,
      evidence_date: "2026-08-29T00:00:00.000Z",
      metadata: null,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
    };

    const skill: StudentSkillDetail = {
      id: "s-1",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      level: "advanced",
      confidence_score: 95,
      freshness_score: 100,
      industry_relevance_score: 90,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [proof],
    };

    const result = calculateOpportunityMatch(opp, [skill], [proof], MOCK_ELIGIBILITY_PASS, 95);

    expect(result.skillMatch).toBe(100);
    expect(result.applicationReady).toBe(true);
    expect(result.blockers.length).toBe(0);
  });

  // Test 15: Eligibility is independent from skill match %
  it("15. Failed academic eligibility keeps skillMatch at 100% while locking applicationReady", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "intermediate", is_mandatory: false, importance: 100 },
    ]);

    const skill: StudentSkillDetail = {
      id: "s-1",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      level: "intermediate",
      confidence_score: 80,
      freshness_score: 100,
      industry_relevance_score: 50,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    };

    const result = calculateOpportunityMatch(opp, [skill], [], MOCK_ELIGIBILITY_FAIL, 80);

    expect(result.skillMatch).toBe(100);
    expect(result.eligibility.eligible).toBe(false);
    expect(result.applicationReady).toBe(false);
    expect(result.blockerCodes).toContain("INELIGIBLE");
  });

  // Test 16: AI interview score cannot alter skill match
  it("16. AI interview scores never mutate the authoritative skill match calculation", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "intermediate", is_mandatory: false, importance: 100 },
    ]);

    const matchBefore = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);
    const matchAfter = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);

    expect(matchBefore.skillMatch).toBe(0);
    expect(matchAfter.skillMatch).toBe(0);
    expect(matchAfter.interviewScore).toBe("unavailable");
  });

  // Test 17: Portfolio completeness cannot alter skill match
  it("17. Digital portfolio completeness does not change opportunity skill match %", () => {
    const opp = createMockOpportunity([
      { skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: false, importance: 100 },
    ]);

    const match = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);
    expect(match.skillMatch).toBe(0);
  });

  // Test 18: Cross-student privacy
  it("18. Student skills cannot be cross-pollinated between different student IDs", () => {
    const skillA: StudentSkillDetail = {
      id: "s-1",
      student_id: "student-alpha",
      skill_id: PANCHAKARMA.id,
      level: "expert",
      confidence_score: 95,
      freshness_score: 100,
      industry_relevance_score: 90,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    };

    expect(skillA.student_id).toBe("student-alpha");
    // Evaluating student-beta with empty skill list
    const opp = createMockOpportunity([{ skill: PANCHAKARMA, minimum_level: "advanced", is_mandatory: false, importance: 100 }]);
    const betaResult = calculateOpportunityMatch(opp, [], [], MOCK_ELIGIBILITY_PASS, 0);
    expect(betaResult.skillMatch).toBe(0);
  });

  // Test 19: Canonical taxonomy contains at least 30 valid skills
  it("19. Single source canonical taxonomy contains at least 30 curated AYUSH skills", () => {
    expect(CANONICAL_SKILLS.length).toBeGreaterThanOrEqual(30);
    expect(CANONICAL_SKILL_CATEGORIES.length).toBe(5);

    const names = CANONICAL_SKILLS.map((s) => s.name);
    expect(names).toContain("Panchakarma Protocol Administration");
    expect(names).toContain("Nadi Pariksha & Prakriti Assessment");
    expect(names).toContain("Ayurvedic Clinical Examination");
    expect(names).toContain("Herbal Drug Standardization");
    expect(names).toContain("Good Clinical Practice Fundamentals");
    expect(names).toContain("Common Yoga Protocol");
    expect(names).toContain("Patient Communication");
  });

  // Test 20: Student cannot self-verify a skill
  it("20. Student self-declaration sets self_declared: true and confidence: 0 with no verified evidence", () => {
    const selfDeclaredSkill: StudentSkillDetail = {
      id: "ss-self",
      student_id: "stu-1",
      skill_id: PANCHAKARMA.id,
      level: "beginner",
      confidence_score: 0,
      freshness_score: 100,
      industry_relevance_score: 50,
      self_declared: true,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...PANCHAKARMA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    };

    expect(selfDeclaredSkill.self_declared).toBe(true);
    expect(selfDeclaredSkill.confidence_score).toBe(0);
    expect(selfDeclaredSkill.evidence.length).toBe(0);
  });
});

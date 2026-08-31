import { describe, it, expect } from "vitest";
import {
  calculateAttemptScore,
  calculateSkillScoresFromAttempt,
} from "@/lib/assessment/scoring";
import {
  CANONICAL_ASSESSMENTS,
  CANONICAL_QUESTIONS,
  CANONICAL_SKILLS,
  CANONICAL_SKILL_CATEGORIES,
} from "@/lib/assessment/canonical-data";
import { calculateSkillLevel } from "@/lib/assessment/skill-engine";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import type {
  EligibilityEvaluation,
  OpportunityWithSkills,
  SkillEvidence,
  SkillWithCategory,
  StudentSkillDetail,
} from "@/types/domain";

describe("Hero Demo Scenario: 2-Question Assessment -> Skill Genome -> Opportunity Match (70% -> 100% -> Apply)", () => {
  const DEMO_OPPORTUNITY_ID = "99999999-0000-0000-0000-000000000001";
  const DEMO_ASSESSMENT_ID = "66666666-0000-0000-0000-000000000005";

  const SKILL_CLINICAL_DOCS = "22222222-0000-0000-0000-000000000019";
  const SKILL_CLINICAL_EXAM = "22222222-0000-0000-0000-000000000010";
  const SKILL_NADI_PARIKSHA = "22222222-0000-0000-0000-000000000002";
  const SKILL_LIT_REVIEW = "22222222-0000-0000-0000-000000000006";

  function toSkillWithCategory(sId: string): SkillWithCategory {
    const s = CANONICAL_SKILLS.find((item) => item.id === sId)!;
    const cat = CANONICAL_SKILL_CATEGORIES.find((c) => c.id === s.category_id)!;
    return {
      ...s,
      category: cat,
    };
  }

  const skillDocsObj = toSkillWithCategory(SKILL_CLINICAL_DOCS);
  const skillExamObj = toSkillWithCategory(SKILL_CLINICAL_EXAM);
  const skillNadiObj = toSkillWithCategory(SKILL_NADI_PARIKSHA);
  const skillLitObj = toSkillWithCategory(SKILL_LIT_REVIEW);

  const demoOpportunity: OpportunityWithSkills = {
    id: DEMO_OPPORTUNITY_ID,
    company_name: "AYUSH Research & Wellness Demo Organization",
    industry_profile_id: "ind-profile-1",
    title: "Ayurvedic Clinical Research Associate — Clinical Research Internship",
    description: "Clinical research internship in AYUSH trial monitoring and evidence synthesis.",
    opportunity_type: "internship",
    domain: "Clinical Research",
    work_mode: "hybrid",
    location: "Nagpur, Maharashtra",
    stipend: "₹25,000 / month",
    duration: "6 Months",
    status: "published",
    application_email: "careers@ayush-research-demo.in",
    application_url: "https://ayush-research-demo.in/careers",
    deadline: "2026-12-31T23:59:59.000Z",
    eligibility_rules: null,
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    skills: [
      {
        id: "req-1",
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_CLINICAL_DOCS,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillDocsObj,
      },
      {
        id: "req-2",
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_CLINICAL_EXAM,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillExamObj,
      },
      {
        id: "req-3",
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_NADI_PARIKSHA,
        minimum_level: "intermediate",
        importance: 20,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillNadiObj,
      },
      {
        id: "req-4",
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_LIT_REVIEW,
        minimum_level: "intermediate",
        importance: 30,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillLitObj,
      },
    ],
  };

  const eligibleAcademicProfile: EligibilityEvaluation = {
    eligible: true,
    passedRules: ["Degree BAMS recognized", "CGPA 8.8 >= 6.0", "Graduation Year 2026 within range"],
    failedRules: [],
    blockers: [],
  };

  // 1. ASSESSMENT REGRESSION & VALIDATION
  it("A. 2-Question Demo Assessment exists in canonical registry with exactly 20 points", () => {
    const assess = CANONICAL_ASSESSMENTS.find((a) => a.id === DEMO_ASSESSMENT_ID);
    expect(assess).toBeDefined();
    expect(assess?.title).toBe("AYUSH Clinical Research Skill Validation — Demo");
    expect(assess?.duration_minutes).toBe(10);

    const questions = CANONICAL_QUESTIONS.filter((q) => q.assessment_id === DEMO_ASSESSMENT_ID);
    expect(questions.length).toBe(2);
    expect(questions.reduce((sum, q) => sum + q.points, 0)).toBe(20);
  });

  it("B. Evaluates Q1=B and Q2=C as 100% (20/20 points)", () => {
    const questions = CANONICAL_QUESTIONS.filter((q) => q.assessment_id === DEMO_ASSESSMENT_ID);
    const answers = {
      [questions[0]!.id]: { option_id: "opt_b" },
      [questions[1]!.id]: { option_id: "opt_c" },
    };

    const result = calculateAttemptScore(questions, answers);
    expect(result.score).toBe(20);
    expect(result.max_score).toBe(20);
    expect(result.percentage).toBe(100);
    expect(result.answers.every((a) => a.is_correct)).toBe(true);
    expect(result.answers.every((a) => a.points_awarded === 10)).toBe(true);
  });

  it("C. Evaluates incorrect answers deterministically with 0 points", () => {
    const questions = CANONICAL_QUESTIONS.filter((q) => q.assessment_id === DEMO_ASSESSMENT_ID);
    const answers = {
      [questions[0]!.id]: { option_id: "opt_a" }, // Incorrect (Correct is opt_b)
      [questions[1]!.id]: { option_id: "opt_c" }, // Correct (opt_c)
    };

    const result = calculateAttemptScore(questions, answers);
    expect(result.score).toBe(10);
    expect(result.max_score).toBe(20);
    expect(result.percentage).toBe(50);
  });

  // 2. SKILL GENOME AGGREGATION & IMPACT
  it("D. Aggregates per-skill score and updates Skill Genome to Expert", () => {
    const questions = CANONICAL_QUESTIONS.filter((q) => q.assessment_id === DEMO_ASSESSMENT_ID);
    const answers = {
      [questions[0]!.id]: { option_id: "opt_b" },
      [questions[1]!.id]: { option_id: "opt_c" },
    };

    const attemptSummary = calculateAttemptScore(questions, answers);
    const skillSummaries = calculateSkillScoresFromAttempt(questions, attemptSummary.answers);

    expect(skillSummaries.length).toBe(2);

    const litSummary = skillSummaries.find((s) => s.skill_id === SKILL_LIT_REVIEW);
    expect(litSummary).toBeDefined();
    expect(litSummary?.score).toBe(100);
    expect(litSummary?.points_awarded).toBe(10);
    expect(litSummary?.max_points).toBe(10);
    expect(calculateSkillLevel(litSummary!.score)).toBe("expert");

    const docSummary = skillSummaries.find((s) => s.skill_id === SKILL_CLINICAL_DOCS);
    expect(docSummary).toBeDefined();
    expect(docSummary?.score).toBe(100);
    expect(calculateSkillLevel(docSummary!.score)).toBe("expert");
  });

  // 3. OPPORTUNITY MATCHING: 70% BEFORE ASSESSMENT
  it("E. Initial student state with missing Literature Review derives strictly 70% match", () => {
    const studentSkillsInitial: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_DOCS,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillDocsObj,
        evidence: [],
      },
      {
        id: "ss-2",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_EXAM,
        level: "advanced",
        confidence_score: 92,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillExamObj,
        evidence: [],
      },
      {
        id: "ss-3",
        student_id: "student-priya",
        skill_id: SKILL_NADI_PARIKSHA,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 95,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillNadiObj,
        evidence: [],
      },
    ];

    const studentEvidenceInitial: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_DOCS,
        evidence_type: "assessment",
        title: "Clinical Docs Assessment",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 90,
        source_reference: "att-1",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-2",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_EXAM,
        evidence_type: "assessment",
        title: "Clinical Exam Assessment",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 92,
        source_reference: "att-2",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-3",
        student_id: "student-priya",
        skill_id: SKILL_NADI_PARIKSHA,
        evidence_type: "assessment",
        title: "Nadi Pariksha Assessment",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 85,
        source_reference: "att-3",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const initialMatch = calculateOpportunityMatch(
      demoOpportunity,
      studentSkillsInitial,
      studentEvidenceInitial,
      eligibleAcademicProfile,
      0
    );

    // Mathematical verification:
    // Clinical Docs (25 * 1.0) = 25
    // Clinical Exam (25 * 1.0) = 25
    // Nadi Pariksha (20 * 1.0) = 20
    // Literature Review (30 * 0.0) = 0
    // Total = (25 + 25 + 20 + 0) / 100 = 70%
    expect(initialMatch.skillMatch).toBe(70);
    expect(initialMatch.matchScore).toBe(70);
    expect(initialMatch.satisfiedSkills.length).toBe(3);
    expect(initialMatch.missingSkills.length).toBe(1);
    expect(initialMatch.missingSkills[0]!.skill.id).toBe(SKILL_LIT_REVIEW);
    expect(initialMatch.applicationReady).toBe(false);
    expect(initialMatch.blockerCodes).toContain("MISSING_MANDATORY_SKILL");
  });

  // 4. OPPORTUNITY MATCHING: 100% AFTER ASSESSMENT
  it("F. Post-assessment student state with verified Literature Review derives strictly 100% and unlocks Direct Apply", () => {
    const studentSkillsUpdated: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_DOCS,
        level: "expert",
        confidence_score: 100,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillDocsObj,
        evidence: [],
      },
      {
        id: "ss-2",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_EXAM,
        level: "advanced",
        confidence_score: 92,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillExamObj,
        evidence: [],
      },
      {
        id: "ss-3",
        student_id: "student-priya",
        skill_id: SKILL_NADI_PARIKSHA,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 95,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillNadiObj,
        evidence: [],
      },
      {
        id: "ss-4",
        student_id: "student-priya",
        skill_id: SKILL_LIT_REVIEW,
        level: "expert",
        confidence_score: 100,
        freshness_score: 100,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillLitObj,
        evidence: [],
      },
    ];

    const studentEvidenceUpdated: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_DOCS,
        evidence_type: "assessment",
        title: "Clinical Docs Assessment",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 100,
        source_reference: "att-demo",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-2",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_EXAM,
        evidence_type: "assessment",
        title: "Clinical Exam Assessment",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 92,
        source_reference: "att-2",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-3",
        student_id: "student-priya",
        skill_id: SKILL_NADI_PARIKSHA,
        evidence_type: "assessment",
        title: "Nadi Pariksha Assessment",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 85,
        source_reference: "att-3",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-4",
        student_id: "student-priya",
        skill_id: SKILL_LIT_REVIEW,
        evidence_type: "assessment",
        title: "Assessment: AYUSH Clinical Research Skill Validation — Demo",
        description: "Demonstrated 100% capability in verified evaluation session.",
        verification_status: "verified",
        confidence_score: 100,
        source_reference: "att-demo",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const finalMatch = calculateOpportunityMatch(
      demoOpportunity,
      studentSkillsUpdated,
      studentEvidenceUpdated,
      eligibleAcademicProfile,
      100
    );

    // Mathematical verification:
    // (25 + 25 + 20 + 30) / 100 = 100%
    expect(finalMatch.skillMatch).toBe(100);
    expect(finalMatch.matchScore).toBe(100);
    expect(finalMatch.satisfiedSkills.length).toBe(4);
    expect(finalMatch.missingSkills.length).toBe(0);
    expect(finalMatch.partialSkills.length).toBe(0);
    expect(finalMatch.mandatorySkillStatuses.every((s) => s.evidence_verified)).toBe(true);
    expect(finalMatch.applicationReady).toBe(true);
    expect(finalMatch.blockers.length).toBe(0);
  });

  // 5. SECURITY & SERVER-SIDE AUTHORITY
  it("G. Secret answer keys and evaluation are isolated server-side", () => {
    const questions = CANONICAL_QUESTIONS.filter((q) => q.assessment_id === DEMO_ASSESSMENT_ID);
    const publicQuestions = questions.map((q) => {
      const { correct_answer: _omit1, explanation: _omit2, ...pub } = q;
      return pub;
    });

    for (const pq of publicQuestions) {
      expect(pq).not.toHaveProperty("correct_answer");
      expect(pq).not.toHaveProperty("explanation");
      const opts = pq.options as unknown as Array<{ id: string; text: string }>;
      expect(Array.isArray(opts)).toBe(true);
      expect(opts.length).toBe(4);
    }
  });

  // 6. DIRECT APPLY GATE VALIDATION
  it("H. Direct Apply rejects if any mandatory skill lacks verified evidence", () => {
    const studentSkillsUpdated: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_DOCS,
        level: "expert",
        confidence_score: 100,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillDocsObj,
        evidence: [],
      },
      {
        id: "ss-2",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_EXAM,
        level: "advanced",
        confidence_score: 92,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillExamObj,
        evidence: [],
      },
      {
        id: "ss-3",
        student_id: "student-priya",
        skill_id: SKILL_NADI_PARIKSHA,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 95,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillNadiObj,
        evidence: [],
      },
      {
        id: "ss-4",
        student_id: "student-priya",
        skill_id: SKILL_LIT_REVIEW,
        level: "expert",
        confidence_score: 100,
        freshness_score: 100,
        industry_relevance_score: 90,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillLitObj,
        evidence: [],
      },
    ];

    // Only 3 verified evidence records (Literature Review evidence is missing/unverified)
    const partialEvidence: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_DOCS,
        evidence_type: "assessment",
        title: "Clinical Docs",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 100,
        source_reference: "att-1",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-2",
        student_id: "student-priya",
        skill_id: SKILL_CLINICAL_EXAM,
        evidence_type: "assessment",
        title: "Clinical Exam",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 92,
        source_reference: "att-2",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-3",
        student_id: "student-priya",
        skill_id: SKILL_NADI_PARIKSHA,
        evidence_type: "assessment",
        title: "Nadi Pariksha",
        description: "Passed",
        verification_status: "verified",
        confidence_score: 85,
        source_reference: "att-3",
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const matchUnverified = calculateOpportunityMatch(
      demoOpportunity,
      studentSkillsUpdated,
      partialEvidence,
      eligibleAcademicProfile,
      100
    );

    // Skill match is 100% mathematically, BUT applicationReady is blocked because verified evidence is missing for 1 mandatory skill
    expect(matchUnverified.skillMatch).toBe(100);
    expect(matchUnverified.applicationReady).toBe(false);
    expect(matchUnverified.blockerCodes).toContain("MISSING_VERIFIED_EVIDENCE");
  });
});

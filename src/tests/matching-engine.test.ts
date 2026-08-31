import { describe, it, expect } from "vitest";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import {
  MATCH_DIMENSIONS,
  getMatchCoverage,
  getAvailableDimensionsWeight,
  getTotalFrameworkWeight,
  getNormalizedDimensionWeights,
} from "@/lib/matching/dimensions";
import type {
  EligibilityEvaluation,
  OpportunityWithSkills,
  Skill,
  SkillEvidence,
  StudentSkillDetail,
} from "@/types/domain";

describe("Deterministic Matching Engine & Normalization (Phase 5.1 Hardened)", () => {
  const mockCategory = {
    id: "11111111-0000-0000-0000-000000000001",
    name: "Clinical",
    slug: "clinical",
    description: "Clinical Practice",
    display_order: 1,
    icon_name: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const skill1: Skill = {
    id: "22222222-0000-0000-0000-000000000005",
    category_id: mockCategory.id,
    name: "AYUSH Clinical Trial Protocol Design (GCP)",
    slug: "ayush-clinical-trial-protocol-design",
    description: "Clinical protocol design under GCP guidelines",
    skill_type: "clinical",
    aliases: [],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const skill2: Skill = {
    id: "22222222-0000-0000-0000-000000000008",
    category_id: mockCategory.id,
    name: "Regulatory Compliance & Pharmacovigilance (ASU Drugs)",
    slug: "regulatory-compliance-pharmacovigilance",
    description: "Drug compliance and ASU schedules",
    skill_type: "regulatory",
    aliases: [],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const skillWithCat1 = { ...skill1, category: mockCategory };
  const skillWithCat2 = { ...skill2, category: mockCategory };

  const mockOpportunity: OpportunityWithSkills = {
    id: "99999999-0000-0000-0000-000000000001",
    industry_profile_id: "55555555-0000-0000-0000-000000000001",
    company_name: "CCRAS Consortium",
    title: "Ayurvedic Clinical Research Fellow",
    description: "Lead multi-centric clinical trial monitoring",
    opportunity_type: "internship",
    domain: "Ayurveda Clinical Research",
    location: "New Delhi, Delhi",
    work_mode: "on_site",
    duration: "6 months",
    stipend: "₹28,000 / month",
    application_email: "careers@ccras.org",
    application_url: "https://ccras.org",
    deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
    status: "published",
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    skills: [
      {
        id: "os-1",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: skill1.id,
        importance: 90,
        is_mandatory: true,
        minimum_level: "advanced",
        created_at: new Date().toISOString(),
        skill: skill1,
      },
      {
        id: "os-2",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: skill2.id,
        importance: 60,
        is_mandatory: false,
        minimum_level: "intermediate",
        created_at: new Date().toISOString(),
        skill: skill2,
      },
    ],
    eligibility_rules: null,
  };

  const passingEligibility: EligibilityEvaluation = {
    eligible: true,
    blockers: [],
    passedRules: ["All requirements satisfied"],
    failedRules: [],
  };

  const failingEligibility: EligibilityEvaluation = {
    eligible: false,
    blockers: ["CGPA minimum not met"],
    passedRules: [],
    failedRules: ["CGPA"],
  };

  it("verifies central matching dimension weights and framework coverage (75%)", () => {
    expect(MATCH_DIMENSIONS.skill_compatibility.weight).toBe(40);
    expect(MATCH_DIMENSIONS.verified_evidence.weight).toBe(25);
    expect(MATCH_DIMENSIONS.assessment.weight).toBe(10);
    expect(MATCH_DIMENSIONS.project_relevance.weight).toBe(15);
    expect(MATCH_DIMENSIONS.interview.weight).toBe(10);

    expect(getTotalFrameworkWeight()).toBe(100);
    expect(getAvailableDimensionsWeight()).toBe(75);
    expect(getMatchCoverage()).toBe(75);

    const norm = getNormalizedDimensionWeights();
    expect(norm.skill + norm.evidence + norm.assessment).toBeCloseTo(1.0, 5);
  });

  it("calculates match score and application readiness for fully certified candidates with verified evidence", () => {
    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-1",
        skill_id: skill1.id,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat1,
        evidence: [],
      },
      {
        id: "ss-2",
        student_id: "student-1",
        skill_id: skill2.id,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 100,
        industry_relevance_score: 80,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat2,
        evidence: [],
      },
    ];

    const studentEvidence: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "student-1",
        skill_id: skill1.id,
        evidence_type: "assessment",
        title: "GCP Assessment",
        description: "Verified assessment score",
        source_reference: "att-1",
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-2",
        student_id: "student-1",
        skill_id: skill2.id,
        evidence_type: "assessment",
        title: "Regulatory Assessment",
        description: "Verified assessment score",
        source_reference: "att-2",
        verification_status: "verified",
        confidence_score: 85,
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const match = calculateOpportunityMatch(
      mockOpportunity,
      studentSkills,
      studentEvidence,
      passingEligibility,
      88
    );

    expect(match.skillMatch).toBe(100);
    expect(match.matchCoverage).toBe(100);
    expect(match.satisfiedSkills).toHaveLength(2);
    expect(match.partialSkills).toHaveLength(0);
    expect(match.missingSkills).toHaveLength(0);
    expect(match.applicationReady).toBe(true);
    expect(match.matchScore).toBeGreaterThan(70);
  });

  it("strictly ignores pending and rejected evidence for evidence scoring", () => {
    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-1",
        skill_id: skill1.id,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat1,
        evidence: [],
      },
    ];

    // Evidence has 2 records, but 1 is pending and 1 is rejected (0 verified)
    const unverifiedEvidence: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "student-1",
        skill_id: skill1.id,
        evidence_type: "assessment",
        title: "Pending Proof",
        description: "Pending verification",
        source_reference: "att-1",
        verification_status: "pending",
        confidence_score: 80,
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "ev-2",
        student_id: "student-1",
        skill_id: skill1.id,
        evidence_type: "project",
        title: "Rejected Proof",
        description: "Rejected verification",
        source_reference: "att-2",
        verification_status: "rejected",
        confidence_score: 50,
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const match = calculateOpportunityMatch(
      mockOpportunity,
      studentSkills,
      unverifiedEvidence,
      passingEligibility,
      0
    );

    // Because verified proofs = 0, evidence score for skill1 must be 0
    expect(match.evidenceScore).toBe(0);
    expect(match.applicationReady).toBe(false);
    expect(match.blockerCodes).toContain("MISSING_VERIFIED_EVIDENCE");
  });

  it("blocks application readiness when mandatory skill lacks verified evidence despite meeting level", () => {
    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-1",
        skill_id: skill1.id,
        level: "advanced", // Meets requirement
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat1,
        evidence: [],
      },
      {
        id: "ss-2",
        student_id: "student-1",
        skill_id: skill2.id,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 100,
        industry_relevance_score: 80,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat2,
        evidence: [],
      },
    ];

    // Evidence only provided for skill2 (optional), ZERO evidence for skill1 (mandatory)
    const partialEvidence: SkillEvidence[] = [
      {
        id: "ev-2",
        student_id: "student-1",
        skill_id: skill2.id,
        evidence_type: "assessment",
        title: "Regulatory Assessment",
        description: "Verified assessment score",
        source_reference: "att-2",
        verification_status: "verified",
        confidence_score: 85,
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const match = calculateOpportunityMatch(
      mockOpportunity,
      studentSkills,
      partialEvidence,
      passingEligibility,
      80
    );

    expect(match.skillMatch).toBe(100);
    // Crucial Invariant: Mandatory skill1 lacks verified evidence -> applicationReady MUST be FALSE!
    expect(match.applicationReady).toBe(false);
    expect(match.blockerCodes).toContain("MISSING_VERIFIED_EVIDENCE");
  });

  it("differentiates 100% skill match from application readiness when eligibility fails", () => {
    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-1",
        skill_id: skill1.id,
        level: "expert",
        confidence_score: 95,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat1,
        evidence: [],
      },
    ];

    const match = calculateOpportunityMatch(
      mockOpportunity,
      studentSkills,
      [],
      failingEligibility,
      90
    );

    expect(match.applicationReady).toBe(false);
    expect(match.blockerCodes).toContain("INELIGIBLE");
  });

  it("blocks application readiness if opportunity lacks application route", () => {
    const noRouteOpp: OpportunityWithSkills = {
      ...mockOpportunity,
      application_email: null,
      application_url: null,
    };

    const studentSkills: StudentSkillDetail[] = [
      {
        id: "ss-1",
        student_id: "student-1",
        skill_id: skill1.id,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        skill: skillWithCat1,
        evidence: [],
      },
    ];

    const verifiedEvidence: SkillEvidence[] = [
      {
        id: "ev-1",
        student_id: "student-1",
        skill_id: skill1.id,
        evidence_type: "assessment",
        title: "GCP Assessment",
        description: "Verified assessment score",
        source_reference: "att-1",
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: new Date().toISOString(),
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const match = calculateOpportunityMatch(
      noRouteOpp,
      studentSkills,
      verifiedEvidence,
      passingEligibility,
      85
    );

    expect(match.applicationReady).toBe(false);
    expect(match.blockerCodes).toContain("NO_APPLICATION_ROUTE");
  });
});

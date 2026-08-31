import { describe, it, expect } from "vitest";
import { calculateOpportunityMatch, LEVEL_HIERARCHY } from "@/lib/matching/match";
import { generateMatchExplanation } from "@/lib/matching/explain";
import type {
  EligibilityEvaluation,
  OpportunityWithSkills,
  SkillCategory,
  SkillWithCategory,
  SkillEvidence,
  StudentSkillDetail,
} from "@/types/domain";

describe("PHASE D — EXPLAINABLE OPPORTUNITY MATCHING VERIFICATION SUITE", () => {
  const mockCategory: SkillCategory = {
    id: "11111111-0000-0000-0000-000000000001",
    name: "Clinical AYUSH Practice",
    slug: "clinical-ayush-practice",
    description: "Clinical diagnostic and therapeutic interventions",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const skillPanchakarma: SkillWithCategory = {
    id: "22222222-0000-0000-0000-000000000001",
    category_id: mockCategory.id,
    name: "Panchakarma Protocol Administration",
    slug: "panchakarma-protocol-administration",
    description: "Clinical Panchakarma procedures",
    skill_type: "clinical",
    aliases: [],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: mockCategory,
  };

  const skillNadiPariksha: SkillWithCategory = {
    id: "22222222-0000-0000-0000-000000000002",
    category_id: mockCategory.id,
    name: "Nadi Pariksha & Prakriti Diagnostic Assessment",
    slug: "nadi-pariksha-diagnostic-assessment",
    description: "Traditional pulse examination and Prakriti analysis",
    skill_type: "clinical",
    aliases: [],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: mockCategory,
  };

  const skillHerbal: SkillWithCategory = {
    id: "22222222-0000-0000-0000-000000000003",
    category_id: mockCategory.id,
    name: "Herbal Drug Standardization & Pharmacognosy",
    slug: "herbal-drug-standardization",
    description: "HPTLC and pharmacopoeial validation",
    skill_type: "core_domain",
    aliases: [],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: mockCategory,
  };

  // Canonical Opportunity
  const testOpportunity: OpportunityWithSkills = {
    id: "99999999-0000-0000-0000-000000000001",
    industry_profile_id: "33333333-0000-0000-0000-000000000001",
    company_name: "AIIA Clinical Research Center",
    title: "Clinical Trials & Panchakarma Research Intern",
    description: "Participate in GCP-compliant clinical trials and standardized Panchakarma therapy.",
    opportunity_type: "internship",
    domain: "clinical_research",
    location: "New Delhi",
    work_mode: "on_site",
    duration: "6 months",
    stipend: "₹25,000 / month",
    application_email: "recruitment@aiia.gov.in",
    application_url: null,
    deadline: "2026-12-31T00:00:00.000Z",
    status: "published",
    is_demo: false,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
    skills: [
      {
        id: "os-1",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: skillPanchakarma.id,
        importance: 60, // Weight = 60
        is_mandatory: true,
        minimum_level: "advanced", // Rank 3
        created_at: new Date().toISOString(),
        skill: skillPanchakarma,
      },
      {
        id: "os-2",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: skillNadiPariksha.id,
        importance: 30, // Weight = 30
        is_mandatory: false,
        minimum_level: "intermediate", // Rank 2
        created_at: new Date().toISOString(),
        skill: skillNadiPariksha,
      },
      {
        id: "os-3",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: skillHerbal.id,
        importance: 10, // Weight = 10
        is_mandatory: false,
        minimum_level: "advanced", // Rank 3
        created_at: new Date().toISOString(),
        skill: skillHerbal,
      },
    ],
    eligibility_rules: null,
  };

  const defaultEligibility: EligibilityEvaluation = {
    eligible: true,
    blockers: [],
    passedRules: ["degree_prerequisite_met", "cgpa_met"],
    failedRules: [],
  };

  describe("1. Deterministic Level Ranking & Satisfaction Matrix", () => {
    it("verifies ranking: beginner=1, intermediate=2, advanced=3, expert=4", () => {
      expect(LEVEL_HIERARCHY.beginner).toBe(1);
      expect(LEVEL_HIERARCHY.intermediate).toBe(2);
      expect(LEVEL_HIERARCHY.advanced).toBe(3);
      expect(LEVEL_HIERARCHY.expert).toBe(4);
    });

    it("verifies MET: student_level >= required_level -> satisfaction = 1.0", () => {
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-a",
          skill_id: skillPanchakarma.id,
          level: "expert", // Rank 4 >= 3 (advanced) -> MET
          confidence_score: 80,
          freshness_score: 100,
          industry_relevance_score: 80,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillPanchakarma,
          evidence: [],
        },
      ];

      const match = calculateOpportunityMatch(
        testOpportunity,
        studentSkills,
        [],
        defaultEligibility,
        0
      );

      const pancha = match.satisfiedSkills.find((s) => s.skill.id === skillPanchakarma.id);
      expect(pancha).toBeDefined();
      expect(pancha?.status).toBe("met");
    });

    it("verifies PARTIAL: student_level < required_level -> satisfaction = rank / req_rank", () => {
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-2",
          student_id: "student-a",
          skill_id: skillNadiPariksha.id,
          level: "beginner", // Rank 1 < 2 (intermediate) -> PARTIAL (1/2 = 0.5)
          confidence_score: 50,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillNadiPariksha,
          evidence: [],
        },
      ];

      const match = calculateOpportunityMatch(
        testOpportunity,
        studentSkills,
        [],
        defaultEligibility,
        0
      );

      const nadi = match.partialSkills.find((s) => s.skill.id === skillNadiPariksha.id);
      expect(nadi).toBeDefined();
      expect(nadi?.status).toBe("partial");
    });

    it("verifies MISSING: unassessed skill -> satisfaction = 0.0", () => {
      const match = calculateOpportunityMatch(
        testOpportunity,
        [], // No skills
        [],
        defaultEligibility,
        0
      );

      expect(match.missingSkills).toHaveLength(3);
      expect(match.satisfiedSkills).toHaveLength(0);
      expect(match.partialSkills).toHaveLength(0);
    });
  });

  describe("2. Manual Match Calculation vs Implementational Output", () => {
    it("computes exact weighted match score matching manual mathematical derivation", () => {
      // Student has:
      // 1. Panchakarma: "expert" (Rank 4 >= 3) -> MET (Satisfaction = 1.0, Weight = 60) -> 60 * 1.0 = 60
      // 2. Nadi Pariksha: "beginner" (Rank 1 < 2) -> PARTIAL (Satisfaction = 1/2 = 0.5, Weight = 30) -> 30 * 0.5 = 15
      // 3. Herbal Drug: Unassessed -> MISSING (Satisfaction = 0.0, Weight = 10) -> 10 * 0.0 = 0
      // Sum weights = 60 + 30 + 10 = 100
      // Weighted Score = (60 + 15 + 0) / 100 = 75 / 100 = 75%
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-a",
          skill_id: skillPanchakarma.id,
          level: "expert",
          confidence_score: 80,
          freshness_score: 100,
          industry_relevance_score: 80,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillPanchakarma,
          evidence: [],
        },
        {
          id: "ss-2",
          student_id: "student-a",
          skill_id: skillNadiPariksha.id,
          level: "beginner",
          confidence_score: 50,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillNadiPariksha,
          evidence: [],
        },
      ];

      const match = calculateOpportunityMatch(
        testOpportunity,
        studentSkills,
        [],
        defaultEligibility,
        0
      );

      // Raw skill match score must be exactly 75%
      expect(match.skillMatch).toBe(75);
    });
  });

  describe("3. Why Match & Why Not Me Explainability", () => {
    it("generates deterministic explainability facts without LLM hallucinations", () => {
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-a",
          skill_id: skillPanchakarma.id,
          level: "expert",
          confidence_score: 80,
          freshness_score: 100,
          industry_relevance_score: 80,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillPanchakarma,
          evidence: [],
        },
        {
          id: "ss-2",
          student_id: "student-a",
          skill_id: skillNadiPariksha.id,
          level: "beginner",
          confidence_score: 50,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillNadiPariksha,
          evidence: [],
        },
      ];

      const match = calculateOpportunityMatch(
        testOpportunity,
        studentSkills,
        [],
        defaultEligibility,
        0
      );

      const explanation = generateMatchExplanation(match, testOpportunity);

      // Why Match: Must contain Panchakarma satisfaction
      expect(explanation.whyMatch.some((w) => w.includes("Panchakarma"))).toBe(true);

      // Why Not Me: Must report missing verified evidence for mandatory Panchakarma
      expect(explanation.whyNotMe.some((w) => w.includes("MISSING_VERIFIED_EVIDENCE"))).toBe(true);

      // Next best action must suggest completing verified proof
      expect(explanation.nextBestActions.length).toBeGreaterThan(0);
    });
  });

  describe("4. Mandatory Requirement Enforcement & Readiness Gate", () => {
    it("sets applicationReady to false when mandatory skill has no verified proof", () => {
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-a",
          skill_id: skillPanchakarma.id,
          level: "expert",
          confidence_score: 80,
          freshness_score: 100,
          industry_relevance_score: 80,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillPanchakarma,
          evidence: [],
        },
      ];

      // No verified evidence attached
      const match = calculateOpportunityMatch(
        testOpportunity,
        studentSkills,
        [],
        defaultEligibility,
        0
      );

      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("MISSING_VERIFIED_EVIDENCE");
    });

    it("sets applicationReady to true when mandatory skill level is met AND backed by verified evidence", () => {
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-a",
          skill_id: skillPanchakarma.id,
          level: "expert",
          confidence_score: 80,
          freshness_score: 100,
          industry_relevance_score: 80,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillPanchakarma,
          evidence: [],
        },
      ];

      const verifiedEvidence: SkillEvidence[] = [
        {
          id: "ev-1",
          student_id: "student-a",
          skill_id: skillPanchakarma.id,
          evidence_type: "assessment",
          title: "Panchakarma Standardized Assessment",
          description: "Scored 100% in Panchakarma Evaluation",
          source_reference: "attempt:88888888-0000-0000-0000-000000000001",
          verification_status: "verified",
          confidence_score: 90,
          evidence_date: new Date().toISOString(),
          metadata: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];

      const match = calculateOpportunityMatch(
        testOpportunity,
        studentSkills,
        verifiedEvidence,
        defaultEligibility,
        85
      );

      // Phase G Invariant: 60% match keeps applicationReady false until all required skills reach 100%
      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("INCOMPLETE_SKILL_MATCH");

      // When all required skills are satisfied (100% match: 60 + 30 + 10 = 100)
      const fullStudentSkills: StudentSkillDetail[] = [
        ...studentSkills,
        {
          id: "ss-2",
          student_id: "student-a",
          skill_id: skillNadiPariksha.id,
          level: "intermediate",
          confidence_score: 80,
          freshness_score: 100,
          industry_relevance_score: 85,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillNadiPariksha,
          evidence: [],
        },
        {
          id: "ss-3",
          student_id: "student-a",
          skill_id: skillHerbal.id,
          level: "advanced",
          confidence_score: 85,
          freshness_score: 100,
          industry_relevance_score: 90,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: skillHerbal,
          evidence: [],
        },
      ];

      const fullMatch = calculateOpportunityMatch(
        testOpportunity,
        fullStudentSkills,
        verifiedEvidence,
        defaultEligibility,
        85
      );

      expect(fullMatch.skillMatch).toBe(100);
      expect(fullMatch.applicationReady).toBe(true);
      expect(fullMatch.blockerCodes).toHaveLength(0);
    });
  });
});

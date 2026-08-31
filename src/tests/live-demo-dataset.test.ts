import { describe, it, expect } from "vitest";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import { evaluateEligibility } from "@/lib/matching/eligibility";
import type {
  OpportunityWithSkills,
  StudentSkillDetail,
  SkillEvidence,
  StudentEligibilityProfile,
} from "@/types/domain";

describe("AYUSH SKILLBRIDGE — COMPREHENSIVE DEMO DATASET TEST SUITE", () => {
  // Canonical Skills
  const cat1 = {
    id: "11111111-0000-0000-0000-000000000001",
    name: "Clinical & Diagnostic Procedures",
    slug: "clinical-diagnostics",
    description: "Traditional AYUSH clinical procedures",
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
  };

  const cat2 = {
    id: "11111111-0000-0000-0000-000000000002",
    name: "Herbal Formulation & Pharmacology",
    slug: "herbal-pharmacology",
    description: "Pharmacognosy and herbal standardization",
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
  };

  const panchakarmaSkill = {
    id: "22222222-0000-0000-0000-000000000001",
    name: "Panchakarma Protocol Administration",
    slug: "panchakarma-protocol-administration",
    category_id: "11111111-0000-0000-0000-000000000001",
    description: "Standardized Ayurvedic detox and clinical protocols",
    skill_type: "clinical" as const,
    aliases: [],
    is_active: true,
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
    category: cat1,
  };

  const nadiSkill = {
    id: "22222222-0000-0000-0000-000000000002",
    name: "Nadi Pariksha & Prakriti Diagnostic Assessment",
    slug: "nadi-pariksha-prakriti-assessment",
    category_id: "11111111-0000-0000-0000-000000000001",
    description: "Standardized pulse diagnostics and constitution profiling",
    skill_type: "clinical" as const,
    aliases: [],
    is_active: true,
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
    category: cat1,
  };

  const herbalSkill = {
    id: "22222222-0000-0000-0000-000000000003",
    name: "Herbal Drug Standardization & Pharmacognosy",
    slug: "herbal-drug-standardization",
    category_id: "11111111-0000-0000-0000-000000000002",
    description: "Macroscopic, microscopic, and HPTLC quality validation",
    skill_type: "core_domain" as const,
    aliases: [],
    is_active: true,
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
    category: cat2,
  };

  // Primary AIIA Opportunity
  const primaryAIIAOpportunity: OpportunityWithSkills = {
    id: "44444444-0000-0000-0000-000000000001",
    industry_profile_id: "11111111-0000-0000-0000-000000000011",
    company_name: "All India Institute of Ayurveda (AIIA)",
    title: "Clinical Trials & Panchakarma Research Intern",
    domain: "Ayurveda",
    opportunity_type: "internship",
    description: "Participate in GCP-compliant clinical trials and standardized Panchakarma therapy.",
    location: "New Delhi",
    work_mode: "on_site",
    duration: "6 Months",
    stipend: "₹25,000 / month",
    deadline: "2026-12-31T00:00:00Z",
    status: "published",
    is_demo: true,
    application_email: "recruitment@aiia.gov.in",
    application_url: "https://aiia.gov.in/careers/clinical-trials-intern",
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
    skills: [
      {
        id: "os-1",
        opportunity_id: "44444444-0000-0000-0000-000000000001",
        skill_id: panchakarmaSkill.id,
        minimum_level: "advanced",
        is_mandatory: true,
        importance: 50,
        created_at: "2026-08-30T00:00:00Z",
        skill: panchakarmaSkill,
      },
      {
        id: "os-2",
        opportunity_id: "44444444-0000-0000-0000-000000000001",
        skill_id: nadiSkill.id,
        minimum_level: "intermediate",
        is_mandatory: false,
        importance: 30,
        created_at: "2026-08-30T00:00:00Z",
        skill: nadiSkill,
      },
      {
        id: "os-3",
        opportunity_id: "44444444-0000-0000-0000-000000000001",
        skill_id: herbalSkill.id,
        minimum_level: "advanced",
        is_mandatory: false,
        importance: 20,
        created_at: "2026-08-30T00:00:00Z",
        skill: herbalSkill,
      },
    ],
    eligibility_rules: {
      id: "er-1",
      opportunity_id: "44444444-0000-0000-0000-000000000001",
      minimum_cgpa: 7.5,
      allowed_degrees: ["BAMS"],
      graduation_year_min: 2024,
      graduation_year_max: 2027,
      allowed_work_modes: ["on_site"],
      location_requirement: null,
      requires_verified_profile: true,
      created_at: "2026-08-30T00:00:00Z",
      updated_at: "2026-08-30T00:00:00Z",
    },
  };

  describe("1. Student 1 — Perfect / Direct Apply Ready (Section 2 & 13)", () => {
    it("satisfies 100% skill match, passes academic eligibility, and unlocks Direct Apply", () => {
      const student1Academic: StudentEligibilityProfile = {
        student_id: "11111111-0000-0000-0000-000000000001",
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 8.7,
        graduation_year: 2026,
        is_verified: true,
      };

      const student1Skills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: student1Academic.student_id,
          skill_id: panchakarmaSkill.id,
          level: "expert", // Required: advanced -> Satisfied
          confidence_score: 95,
          freshness_score: 90,
          industry_relevance_score: 95,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: panchakarmaSkill,
          evidence: [],
        },
        {
          id: "ss-2",
          student_id: student1Academic.student_id,
          skill_id: nadiSkill.id,
          level: "intermediate", // Required: intermediate -> Satisfied
          confidence_score: 85,
          freshness_score: 95,
          industry_relevance_score: 90,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: nadiSkill,
          evidence: [],
        },
        {
          id: "ss-3",
          student_id: student1Academic.student_id,
          skill_id: herbalSkill.id,
          level: "advanced", // Required: advanced -> Satisfied
          confidence_score: 90,
          freshness_score: 100,
          industry_relevance_score: 92,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: herbalSkill,
          evidence: [],
        },
      ];

      const student1Evidence: SkillEvidence[] = [
        {
          id: "ev-1",
          student_id: student1Academic.student_id,
          skill_id: panchakarmaSkill.id,
          evidence_type: "assessment",
          title: "Panchakarma Protocol Assessment",
          description: "Scored 100% in Panchakarma Evaluation",
          source_reference: "88888888-0000-0000-0000-000000000001",
          verification_status: "verified",
          confidence_score: 95,
          evidence_date: "2026-03-30T00:00:00Z",
          metadata: {},
          created_at: "2026-03-30T00:00:00Z",
          updated_at: "2026-03-30T00:00:00Z",
        },
      ];

      const eligibility = evaluateEligibility(
        student1Academic,
        primaryAIIAOpportunity.eligibility_rules!
      );
      expect(eligibility.eligible).toBe(true);

      const match = calculateOpportunityMatch(
        primaryAIIAOpportunity,
        student1Skills,
        student1Evidence,
        eligibility,
        90
      );

      expect(match.skillMatch).toBe(100);
      expect(match.eligibility.eligible).toBe(true);
      expect(match.mandatorySkillStatuses.every((s) => s.skill_met)).toBe(true);
      expect(match.mandatorySkillStatuses.every((s) => s.evidence_verified)).toBe(true);
      expect(match.applicationReady).toBe(true);
      expect(match.blockerCodes).toHaveLength(0);
    });
  });

  describe("2. Student 2 — Partial Match (Section 2 & 13)", () => {
    it("locks Direct Apply when student has partial skill match (~65%) with missing requirements", () => {
      const student2Academic: StudentEligibilityProfile = {
        student_id: "11111111-0000-0000-0000-000000000002",
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 8.1,
        graduation_year: 2026,
        is_verified: true,
      };

      const student2Skills: StudentSkillDetail[] = [
        {
          id: "ss-4",
          student_id: student2Academic.student_id,
          skill_id: panchakarmaSkill.id,
          level: "expert", // Required: advanced (Weight 50) -> 50 pts
          confidence_score: 88,
          freshness_score: 85,
          industry_relevance_score: 90,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: panchakarmaSkill,
          evidence: [],
        },
        {
          id: "ss-5",
          student_id: student2Academic.student_id,
          skill_id: nadiSkill.id,
          level: "beginner", // Required: intermediate (Weight 30) -> Partial: 30 * 0.5 = 15 pts
          confidence_score: 30,
          freshness_score: 70,
          industry_relevance_score: 50,
          self_declared: true,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: nadiSkill,
          evidence: [],
        },
        // Herbal Drug: Missing (Weight 20) -> 0 pts
        // Total points: 50 + 15 + 0 = 65%
      ];

      const student2Evidence: SkillEvidence[] = [
        {
          id: "ev-5",
          student_id: student2Academic.student_id,
          skill_id: panchakarmaSkill.id,
          evidence_type: "assessment",
          title: "Panchakarma Protocol Assessment",
          description: "Verified completion",
          source_reference: "88888888-0000-0000-0000-000000000005",
          verification_status: "verified",
          confidence_score: 88,
          evidence_date: "2026-04-30T00:00:00Z",
          metadata: {},
          created_at: "2026-04-30T00:00:00Z",
          updated_at: "2026-04-30T00:00:00Z",
        },
      ];

      const eligibility = evaluateEligibility(
        student2Academic,
        primaryAIIAOpportunity.eligibility_rules!
      );
      expect(eligibility.eligible).toBe(true);

      const match = calculateOpportunityMatch(
        primaryAIIAOpportunity,
        student2Skills,
        student2Evidence,
        eligibility,
        65
      );

      expect(match.skillMatch).toBe(65);
      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("INCOMPLETE_SKILL_MATCH");
      expect(match.partialSkills.length).toBeGreaterThan(0);
      expect(match.missingSkills.length).toBeGreaterThan(0);
    });
  });

  describe("3. Student 3 — Mandatory Skill Failure (Section 2 & 13)", () => {
    it("locks Direct Apply when mandatory skill is below required level despite high optional skills", () => {
      const student3Academic: StudentEligibilityProfile = {
        student_id: "11111111-0000-0000-0000-000000000003",
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 8.5,
        graduation_year: 2026,
        is_verified: true,
      };

      const student3Skills: StudentSkillDetail[] = [
        {
          id: "ss-6",
          student_id: student3Academic.student_id,
          skill_id: panchakarmaSkill.id,
          level: "beginner", // Required: advanced (MANDATORY) -> FAILS MANDATORY GATE
          confidence_score: 25,
          freshness_score: 40,
          industry_relevance_score: 40,
          self_declared: true,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: panchakarmaSkill,
          evidence: [],
        },
        {
          id: "ss-7",
          student_id: student3Academic.student_id,
          skill_id: nadiSkill.id,
          level: "expert",
          confidence_score: 94,
          freshness_score: 90,
          industry_relevance_score: 95,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: nadiSkill,
          evidence: [],
        },
      ];

      const student3Evidence: SkillEvidence[] = [
        {
          id: "ev-7",
          student_id: student3Academic.student_id,
          skill_id: nadiSkill.id,
          evidence_type: "assessment",
          title: "Nadi Pariksha Diagnostic Clinical Evaluation",
          description: "Verified evaluation",
          source_reference: "88888888-0000-0000-0000-000000000007",
          verification_status: "verified",
          confidence_score: 94,
          evidence_date: "2026-05-30T00:00:00Z",
          metadata: {},
          created_at: "2026-05-30T00:00:00Z",
          updated_at: "2026-05-30T00:00:00Z",
        },
      ];

      const eligibility = evaluateEligibility(
        student3Academic,
        primaryAIIAOpportunity.eligibility_rules!
      );

      const match = calculateOpportunityMatch(
        primaryAIIAOpportunity,
        student3Skills,
        student3Evidence,
        eligibility,
        50
      );

      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("INSUFFICIENT_SKILL_LEVEL");
    });
  });

  describe("4. Student 4 — Academic Ineligibility Gate (Section 2 & 13)", () => {
    it("locks Direct Apply when 100% skills are met but CGPA is 6.4 < 7.5 minimum", () => {
      const student4Academic: StudentEligibilityProfile = {
        student_id: "11111111-0000-0000-0000-000000000004",
        degree: "BHMS", // Degree mismatch + Low CGPA
        program: "Homoeopathic Medicine & Surgery",
        cgpa: 6.4, // Min required: 7.5
        graduation_year: 2026,
        is_verified: true,
      };

      const student4Skills: StudentSkillDetail[] = [
        {
          id: "ss-8",
          student_id: student4Academic.student_id,
          skill_id: panchakarmaSkill.id,
          level: "advanced",
          confidence_score: 90,
          freshness_score: 90,
          industry_relevance_score: 90,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: panchakarmaSkill,
          evidence: [],
        },
        {
          id: "ss-9",
          student_id: student4Academic.student_id,
          skill_id: nadiSkill.id,
          level: "intermediate",
          confidence_score: 80,
          freshness_score: 85,
          industry_relevance_score: 85,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: nadiSkill,
          evidence: [],
        },
        {
          id: "ss-10",
          student_id: student4Academic.student_id,
          skill_id: herbalSkill.id,
          level: "advanced",
          confidence_score: 90,
          freshness_score: 95,
          industry_relevance_score: 90,
          self_declared: false,
          created_at: "2026-08-30T00:00:00Z",
          updated_at: "2026-08-30T00:00:00Z",
          skill: herbalSkill,
          evidence: [],
        },
      ];

      const student4Evidence: SkillEvidence[] = [
        {
          id: "ev-9",
          student_id: student4Academic.student_id,
          skill_id: panchakarmaSkill.id,
          evidence_type: "assessment",
          title: "Panchakarma Assessment",
          description: "Verified",
          source_reference: "88888888-0000-0000-0000-000000000008",
          verification_status: "verified",
          confidence_score: 90,
          evidence_date: "2026-06-30T00:00:00Z",
          metadata: {},
          created_at: "2026-06-30T00:00:00Z",
          updated_at: "2026-06-30T00:00:00Z",
        },
      ];

      const eligibility = evaluateEligibility(
        student4Academic,
        primaryAIIAOpportunity.eligibility_rules!
      );
      expect(eligibility.eligible).toBe(false);

      const match = calculateOpportunityMatch(
        primaryAIIAOpportunity,
        student4Skills,
        student4Evidence,
        eligibility,
        90
      );

      expect(match.skillMatch).toBe(100);
      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("INELIGIBLE");
      expect(match.blockers.some((b) => b.includes("CGPA"))).toBe(true);
    });
  });

  describe("5. Student 5 — Empty Skill Genome State (Section 2 & 13)", () => {
    it("renders zero skills and 0% match without crash or false data", () => {
      const student5Academic: StudentEligibilityProfile = {
        student_id: "11111111-0000-0000-0000-000000000005",
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 7.8,
        graduation_year: 2027,
        is_verified: true,
      };

      const student5Skills: StudentSkillDetail[] = [];
      const student5Evidence: SkillEvidence[] = [];

      const eligibility = evaluateEligibility(
        student5Academic,
        primaryAIIAOpportunity.eligibility_rules!
      );
      expect(eligibility.eligible).toBe(true);

      const match = calculateOpportunityMatch(
        primaryAIIAOpportunity,
        student5Skills,
        student5Evidence,
        eligibility,
        0
      );

      expect(match.skillMatch).toBe(0);
      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("MISSING_MANDATORY_SKILL");
      expect(match.missingSkills.length).toBe(3);
    });
  });
});

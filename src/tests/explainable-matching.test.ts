import { describe, it, expect } from "vitest";
import { generateMatchExplanation } from "@/lib/matching/explain";
import type {
  OpportunityMatchResult,
  OpportunityWithSkills,
  Skill,
} from "@/types/domain";

describe("Explainable Matching Engine (Why Match & Why Not Me)", () => {
  const skill1: Skill = {
    id: "22222222-0000-0000-0000-000000000005",
    category_id: "11111111-0000-0000-0000-000000000001",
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
    category_id: "11111111-0000-0000-0000-000000000001",
    name: "Regulatory Compliance & Pharmacovigilance (ASU Drugs)",
    slug: "regulatory-compliance-pharmacovigilance",
    description: "Drug compliance and ASU schedules",
    skill_type: "regulatory",
    aliases: [],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const mockOpp: OpportunityWithSkills = {
    id: "opp-1",
    industry_profile_id: "ind-1",
    company_name: "AYUSH Research Labs",
    title: "Clinical Trial Specialist",
    description: "Clinical role",
    opportunity_type: "internship",
    domain: "Clinical Research",
    location: "Delhi",
    work_mode: "on_site",
    duration: "6 months",
    stipend: "₹25,000",
    application_email: "hr@ayush.org",
    application_url: null,
    deadline: null,
    status: "published",
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    skills: [
      {
        id: "os-1",
        opportunity_id: "opp-1",
        skill_id: skill1.id,
        importance: 90,
        is_mandatory: true,
        minimum_level: "advanced",
        created_at: new Date().toISOString(),
        skill: skill1,
      },
    ],
    eligibility_rules: null,
  };

  it("generates structured Why Match points when mandatory skills and evidence are verified", () => {
    const mockMatchResult: OpportunityMatchResult = {
      eligibility: {
        eligible: true,
        blockers: [],
        passedRules: ["CGPA >= 7.0 verified"],
        failedRules: [],
      },
      matchScore: 88,
      matchCoverage: 75,
      skillMatch: 100,
      evidenceScore: 80,
      projectRelevance: "unavailable",
      assessmentScore: 85,
      interviewScore: "unavailable",
      overallScore: 88,
      satisfiedSkills: [
        {
          skill: skill1,
          required_level: "advanced",
          required_importance: 90,
          is_mandatory: true,
          student_level: "advanced",
          student_confidence: 85,
          status: "met",
        },
      ],
      partialSkills: [],
      missingSkills: [],
      mandatorySkillStatuses: [
        {
          skill_id: skill1.id,
          skill_name: skill1.name,
          required_level: "advanced",
          student_level: "advanced",
          skill_met: true,
          evidence_present: true,
          evidence_verified: true,
          verified_proofs_count: 2,
        },
      ],
      evidenceReasons: ["✓ 2 verified evidence proof(s) for AYUSH Clinical Trial Protocol Design (GCP)"],
      blockers: [],
      blockerCodes: [],
      structuredBlockers: [],
      structuredWhyMatch: [
        {
          type: "matched_mandatory_skill",
          skill_id: skill1.id,
          skill_name: skill1.name,
          reason_code: "SKILL_LEVEL_MEETS_REQUIREMENT",
          message: `${skill1.name}: Level advanced satisfies required advanced`,
        },
        {
          type: "verified_evidence",
          skill_id: skill1.id,
          skill_name: skill1.name,
          reason_code: "VERIFIED_EVIDENCE_PRESENT",
          message: `2 verified proof(s) backing ${skill1.name}`,
        },
      ],
      applicationReady: true,
    };

    const explanation = generateMatchExplanation(mockMatchResult, mockOpp);

    expect(explanation.whyMatch.length).toBeGreaterThan(0);
    expect(explanation.structuredWhyMatch.length).toBeGreaterThan(0);
    expect(explanation.whyMatch.some((w) => w.includes("satisfies required"))).toBe(true);
  });

  it("generates structured Why Not Me points and actionable Next Best Actions for gaps", () => {
    const mockMatchWithGaps: OpportunityMatchResult = {
      eligibility: {
        eligible: false,
        blockers: ["CGPA minimum 7.5 not met (Current: 6.8)"],
        passedRules: [],
        failedRules: ["CGPA"],
      },
      matchScore: 28,
      matchCoverage: 75,
      skillMatch: 40,
      evidenceScore: 20,
      projectRelevance: "unavailable",
      assessmentScore: 0,
      interviewScore: "unavailable",
      overallScore: 28,
      satisfiedSkills: [],
      partialSkills: [
        {
          skill: skill1,
          required_level: "advanced",
          required_importance: 90,
          is_mandatory: true,
          student_level: "beginner",
          student_confidence: 40,
          status: "partial",
        },
      ],
      missingSkills: [
        {
          skill: skill2,
          required_level: "intermediate",
          required_importance: 60,
          is_mandatory: false,
          student_level: null,
          student_confidence: 0,
          status: "missing",
        },
      ],
      mandatorySkillStatuses: [
        {
          skill_id: skill1.id,
          skill_name: skill1.name,
          required_level: "advanced",
          student_level: "beginner",
          skill_met: false,
          evidence_present: false,
          evidence_verified: false,
          verified_proofs_count: 0,
        },
      ],
      evidenceReasons: [],
      blockers: [
        "CGPA minimum 7.5 not met (Current: 6.8)",
        "Mandatory competency below proficiency",
      ],
      blockerCodes: ["INELIGIBLE", "INSUFFICIENT_SKILL_LEVEL", "MISSING_VERIFIED_EVIDENCE"],
      structuredBlockers: [
        {
          code: "INELIGIBLE",
          message: "CGPA minimum 7.5 not met (Current: 6.8)",
          action: "Update academic profile credentials to satisfy eligibility prerequisites.",
        },
        {
          code: "INSUFFICIENT_SKILL_LEVEL",
          skill_id: skill1.id,
          skill_name: skill1.name,
          message: `Mandatory competency '${skill1.name}' below required proficiency`,
          action: `Take the verified domain assessment for '${skill1.name}' to reach advanced proficiency.`,
        },
      ],
      structuredWhyMatch: [],
      applicationReady: false,
    };

    const explanation = generateMatchExplanation(mockMatchWithGaps, mockOpp);

    expect(explanation.whyNotMe.some((w) => w.includes("INELIGIBLE"))).toBe(true);
    expect(explanation.whyNotMe.some((w) => w.includes("INSUFFICIENT_SKILL_LEVEL"))).toBe(true);
    expect(explanation.nextBestActions.length).toBeGreaterThan(0);
    expect(explanation.nextBestActions.some((a) => a.includes("Take the verified domain assessment"))).toBe(true);
  });
});

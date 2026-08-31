import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  SEEDED_SIH_DEMO_OPPORTUNITY_ID,
  isDemoModeEnabled,
  isDemoApplyOverrideEligible,
} from "@/lib/config/demo-mode";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import {
  CANONICAL_SKILLS,
  CANONICAL_SKILL_CATEGORIES,
} from "@/lib/assessment/canonical-data";
import type {
  EligibilityEvaluation,
  OpportunityWithSkills,
  SkillEvidence,
  SkillWithCategory,
  StudentSkillDetail,
} from "@/types/domain";

describe("Demo-Only Direct Apply Flow Override (SIH Presentation Safe Gating)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  const NON_DEMO_OPPORTUNITY_ID = "88888888-0000-0000-0000-000000000001";

  function toSkillWithCategory(sId: string): SkillWithCategory {
    const s = CANONICAL_SKILLS.find((item) => item.id === sId)!;
    const cat = CANONICAL_SKILL_CATEGORIES.find((c) => c.id === s.category_id)!;
    return { ...s, category: cat };
  }

  const skillDocs = toSkillWithCategory("22222222-0000-0000-0000-000000000019");
  const skillExam = toSkillWithCategory("22222222-0000-0000-0000-000000000010");
  const skillNadi = toSkillWithCategory("22222222-0000-0000-0000-000000000002");
  const skillLit = toSkillWithCategory("22222222-0000-0000-0000-000000000006");

  const seededDemoOpportunity: OpportunityWithSkills = {
    id: SEEDED_SIH_DEMO_OPPORTUNITY_ID,
    company_name: "AYUSH Research Demo",
    industry_profile_id: "ind-1",
    title: "Clinical Research Associate — AYUSH Clinical Research Internship",
    description: "Demo opportunity description",
    opportunity_type: "internship",
    domain: "Clinical Research",
    work_mode: "hybrid",
    location: "Nagpur, Maharashtra",
    stipend: "₹25,000 / month",
    duration: "6 Months",
    status: "published",
    application_email: "careers@ayush-demo.in",
    application_url: "https://ayush-demo.in/careers",
    deadline: "2026-12-31T23:59:59.000Z",
    eligibility_rules: null,
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    skills: [
      {
        id: "req-1",
        opportunity_id: SEEDED_SIH_DEMO_OPPORTUNITY_ID,
        skill_id: skillDocs.id,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillDocs,
      },
      {
        id: "req-2",
        opportunity_id: SEEDED_SIH_DEMO_OPPORTUNITY_ID,
        skill_id: skillExam.id,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillExam,
      },
      {
        id: "req-3",
        opportunity_id: SEEDED_SIH_DEMO_OPPORTUNITY_ID,
        skill_id: skillNadi.id,
        minimum_level: "intermediate",
        importance: 20,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillNadi,
      },
      {
        id: "req-4",
        opportunity_id: SEEDED_SIH_DEMO_OPPORTUNITY_ID,
        skill_id: skillLit.id,
        minimum_level: "intermediate",
        importance: 30,
        is_mandatory: true,
        created_at: new Date().toISOString(),
        skill: skillLit,
      },
    ],
  };

  const normalProductionOpportunity: OpportunityWithSkills = {
    ...seededDemoOpportunity,
    id: NON_DEMO_OPPORTUNITY_ID,
    is_demo: false,
    title: "Production Clinical Research Internship",
  };

  const eligibleAcademicProfile: EligibilityEvaluation = {
    eligible: true,
    passedRules: ["Degree BAMS recognized"],
    failedRules: [],
    blockers: [],
  };

  // Partial student skills (70% match, missing Literature Review)
  const studentSkillsPartial: StudentSkillDetail[] = [
    {
      id: "ss-1",
      student_id: "student-priya",
      skill_id: skillDocs.id,
      level: "advanced",
      confidence_score: 90,
      freshness_score: 100,
      industry_relevance_score: 95,
      self_declared: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      skill: skillDocs,
      evidence: [],
    },
    {
      id: "ss-2",
      student_id: "student-priya",
      skill_id: skillExam.id,
      level: "advanced",
      confidence_score: 92,
      freshness_score: 100,
      industry_relevance_score: 95,
      self_declared: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      skill: skillExam,
      evidence: [],
    },
    {
      id: "ss-3",
      student_id: "student-priya",
      skill_id: skillNadi.id,
      level: "intermediate",
      confidence_score: 85,
      freshness_score: 95,
      industry_relevance_score: 90,
      self_declared: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      skill: skillNadi,
      evidence: [],
    },
  ];

  const studentEvidencePartial: SkillEvidence[] = [
    {
      id: "ev-1",
      student_id: "student-priya",
      skill_id: skillDocs.id,
      evidence_type: "assessment",
      title: "Clinical Docs",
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
      skill_id: skillExam.id,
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
      skill_id: skillNadi.id,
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

  // 1. Authoritative Production Match Invariant
  it("A. Preserves pure calculateOpportunityMatch logic without hardcoded score bypasses", () => {
    const match = calculateOpportunityMatch(
      seededDemoOpportunity,
      studentSkillsPartial,
      studentEvidencePartial,
      eligibleAcademicProfile,
      0
    );

    // Mathematical verification:
    // Clinical Docs: 25 * 1.0 = 25
    // Clinical Exam: 25 * 1.0 = 25
    // Nadi Pariksha: 20 * 1.0 = 20
    // Literature Review: 30 * 0.0 = 0
    // Total = (25 + 25 + 20 + 0) / 100 = 70%
    expect(match.skillMatch).toBe(70);
    expect(match.matchScore).toBe(70);
    expect(match.satisfiedSkills.length).toBe(3);
    expect(match.missingSkills.length).toBe(1);
    // Real production applicationReady MUST remain false!
    expect(match.applicationReady).toBe(false);
  });

  // 2. Demo Opportunity + DEMO_MODE Enabled
  it("B. Allows demo apply override ONLY for the seeded SIH demo opportunity when DEMO_MODE is true", () => {
    process.env.DEMO_MODE = "true";

    expect(isDemoModeEnabled()).toBe(true);
    expect(isDemoApplyOverrideEligible(seededDemoOpportunity)).toBe(true);
  });

  // 3. Demo Opportunity + DEMO_MODE Disabled
  it("C. Rejects demo apply override for the demo opportunity when DEMO_MODE is explicitly disabled", () => {
    process.env.DEMO_MODE = "false";
    process.env.NEXT_PUBLIC_DEMO_MODE = "false";

    expect(isDemoModeEnabled()).toBe(false);
    expect(isDemoApplyOverrideEligible(seededDemoOpportunity)).toBe(false);
  });

  // 4. Non-Demo Opportunity + DEMO_MODE Enabled
  it("D. Strictly rejects demo apply override for production/non-demo opportunities even when DEMO_MODE is true", () => {
    process.env.DEMO_MODE = "true";

    expect(isDemoModeEnabled()).toBe(true);
    // Non-demo opportunity (is_demo = false, different ID) MUST NOT be eligible
    expect(isDemoApplyOverrideEligible(normalProductionOpportunity)).toBe(false);

    const nonDemoWithDemoFlag: OpportunityWithSkills = {
      ...normalProductionOpportunity,
      is_demo: true, // Non-demo ID with is_demo = true
    };
    expect(isDemoApplyOverrideEligible(nonDemoWithDemoFlag)).toBe(false);
  });

  // 5. Client Spoofing Defense
  it("E. Gating relies solely on server-side environment and authoritative database record", () => {
    process.env.DEMO_MODE = "false";
    process.env.NEXT_PUBLIC_DEMO_MODE = "false";

    const forgedClientOpportunity = {
      id: SEEDED_SIH_DEMO_OPPORTUNITY_ID,
      is_demo: true,
      client_demo_override: true,
    };

    expect(isDemoApplyOverrideEligible(forgedClientOpportunity)).toBe(false);
  });
});

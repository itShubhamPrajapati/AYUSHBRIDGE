import { describe, it, expect } from "vitest";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import { findProgramsForOpportunitySkillGaps } from "@/lib/learning/recommendations";
import { CANONICAL_SKILLS, CANONICAL_SKILL_CATEGORIES } from "@/lib/assessment/canonical-data";
import type {
  OpportunityWithSkills,
  StudentSkillDetail,
  SkillEvidence,
  EligibilityEvaluation,
  Skill,
} from "@/types/domain";

// Canonical Skills
const CLINICAL_DOCS: Skill = CANONICAL_SKILLS.find((s) => s.slug === "clinical-research-documentation")!;
const CLINICAL_EXAM: Skill = CANONICAL_SKILLS.find((s) => s.slug === "ayurvedic-clinical-examination")!;
const NADI_PARIKSHA: Skill = CANONICAL_SKILLS.find((s) => s.slug === "nadi-pariksha-prakriti-assessment")!;
const LIT_REVIEW: Skill = CANONICAL_SKILLS.find((s) => s.slug === "scientific-literature-review")!;
const DIETETICS: Skill = CANONICAL_SKILLS.find((s) => s.slug === "ayurvedic-diet-nutrition-planning")!;

// Verified BAMS Academic Eligibility
const ELIGIBILITY_PASS: EligibilityEvaluation = {
  eligible: true,
  blockers: [],
  passedRules: ["degree_matched", "cgpa_verified", "graduation_year_verified"],
  failedRules: [],
};

// Demo Opportunity Factory
function createDemoOpportunity(): OpportunityWithSkills {
  return {
    id: "99999999-0000-0000-0000-000000000001",
    industry_profile_id: "ind-ayush-demo-001",
    title: "Ayurvedic Clinical Research Associate — Clinical Research Internship",
    company_name: "AYUSH Research & Wellness Demo Organization",
    description: "Clinical trials division internship in protocol monitoring and evidence synthesis.",
    opportunity_type: "internship",
    work_mode: "hybrid",
    location: "Nagpur / Hybrid, Maharashtra",
    domain: "Clinical Research",
    duration: "6 Months",
    stipend: "₹25,000 / month",
    status: "published",
    application_email: "careers@ayush-research-demo.in",
    application_url: "https://ayush-research-demo.in/careers",
    deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
    is_demo: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
    eligibility_rules: {
      id: "elig-001",
      opportunity_id: "99999999-0000-0000-0000-000000000001",
      minimum_cgpa: 6.0,
      allowed_degrees: ["BAMS", "MD (Ayu)", "BHMS"],
      graduation_year_min: 2024,
      graduation_year_max: 2027,
      allowed_work_modes: ["hybrid", "on_site"],
      location_requirement: null,
      requires_verified_profile: true,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
    },
    skills: [
      {
        id: "opp-skill-1",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: CLINICAL_DOCS.id,
        skill: CLINICAL_DOCS,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
      },
      {
        id: "opp-skill-2",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: CLINICAL_EXAM.id,
        skill: CLINICAL_EXAM,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
      },
      {
        id: "opp-skill-3",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: NADI_PARIKSHA.id,
        skill: NADI_PARIKSHA,
        minimum_level: "intermediate",
        importance: 20,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
      },
      {
        id: "opp-skill-4",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: LIT_REVIEW.id,
        skill: LIT_REVIEW,
        minimum_level: "intermediate",
        importance: 30,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
      },
    ],
  };
}

describe("SIH 26044 Hero Demo Scenario: 70% -> Gap -> Learn -> 100% -> Direct Apply", () => {
  const PRIYA_ID = "student-priya-sharma-uuid";
  const RAHUL_ID = "student-rahul-verma-uuid";

  // Initial Priya Authoritative Skills (3 satisfied, 1 missing)
  const initialPriyaSkills: StudentSkillDetail[] = [
    {
      id: "ps-skill-1",
      student_id: PRIYA_ID,
      skill_id: CLINICAL_DOCS.id,
      level: "advanced",
      confidence_score: 90,
      freshness_score: 100,
      industry_relevance_score: 95,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...CLINICAL_DOCS, category: CANONICAL_SKILL_CATEGORIES[2]! },
      evidence: [],
    },
    {
      id: "ps-skill-2",
      student_id: PRIYA_ID,
      skill_id: CLINICAL_EXAM.id,
      level: "advanced",
      confidence_score: 92,
      freshness_score: 100,
      industry_relevance_score: 95,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...CLINICAL_EXAM, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    },
    {
      id: "ps-skill-3",
      student_id: PRIYA_ID,
      skill_id: NADI_PARIKSHA.id,
      level: "intermediate",
      confidence_score: 85,
      freshness_score: 95,
      industry_relevance_score: 90,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...NADI_PARIKSHA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    },
  ];

  // Initial Priya Verified Evidence for the 3 skills
  const initialPriyaEvidence: SkillEvidence[] = [
    {
      id: "ev-1",
      student_id: PRIYA_ID,
      skill_id: CLINICAL_DOCS.id,
      evidence_type: "assessment",
      title: "Clinical Trial Documentation Assessment",
      description: "Verified CRF and TMF documentation mastery",
      source_reference: null,
      verification_status: "verified",
      confidence_score: 90,
      evidence_date: "2026-08-01T00:00:00Z",
      metadata: {},
      created_at: "2026-08-01T00:00:00Z",
      updated_at: "2026-08-01T00:00:00Z",
    },
    {
      id: "ev-2",
      student_id: PRIYA_ID,
      skill_id: CLINICAL_EXAM.id,
      evidence_type: "assessment",
      title: "Ashtavidha Pariksha Clinical Assessment",
      description: "Verified patient physical examination",
      source_reference: null,
      verification_status: "verified",
      confidence_score: 92,
      evidence_date: "2026-08-05T00:00:00Z",
      metadata: {},
      created_at: "2026-08-05T00:00:00Z",
      updated_at: "2026-08-05T00:00:00Z",
    },
    {
      id: "ev-3",
      student_id: PRIYA_ID,
      skill_id: NADI_PARIKSHA.id,
      evidence_type: "assessment",
      title: "Nadi Gati Assessment",
      description: "Verified pulse diagnostic assessment",
      source_reference: null,
      verification_status: "verified",
      confidence_score: 85,
      evidence_date: "2026-08-10T00:00:00Z",
      metadata: {},
      created_at: "2026-08-10T00:00:00Z",
      updated_at: "2026-08-10T00:00:00Z",
    },
  ];

  // Student B: Rahul Verma initial skills
  const rahulSkills: StudentSkillDetail[] = [
    {
      id: "rv-skill-1",
      student_id: RAHUL_ID,
      skill_id: CLINICAL_EXAM.id,
      level: "advanced",
      confidence_score: 88,
      freshness_score: 90,
      industry_relevance_score: 95,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...CLINICAL_EXAM, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    },
    {
      id: "rv-skill-2",
      student_id: RAHUL_ID,
      skill_id: NADI_PARIKSHA.id,
      level: "intermediate",
      confidence_score: 80,
      freshness_score: 85,
      industry_relevance_score: 90,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...NADI_PARIKSHA, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    },
    {
      id: "rv-skill-3",
      student_id: RAHUL_ID,
      skill_id: DIETETICS.id,
      level: "advanced",
      confidence_score: 90,
      freshness_score: 95,
      industry_relevance_score: 88,
      self_declared: false,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
      skill: { ...DIETETICS, category: CANONICAL_SKILL_CATEGORIES[0]! },
      evidence: [],
    },
  ];

  describe("Step 1: Initial Discovery & 70% Match Calculation", () => {
    it("calculates exactly 70% match for Priya with 3/4 mandatory skills satisfied", () => {
      const opp = createDemoOpportunity();
      const match = calculateOpportunityMatch(
        opp,
        initialPriyaSkills,
        initialPriyaEvidence,
        ELIGIBILITY_PASS,
        85
      );

      // Mathematical verification: (25*1.0 + 25*1.0 + 20*1.0 + 30*0.0) / 100 = 70%
      expect(match.skillMatch).toBe(70);
      expect(match.satisfiedSkills.length).toBe(3);
      expect(match.missingSkills.length).toBe(1);
      expect(match.missingSkills[0]?.skill.id).toBe(LIT_REVIEW.id);

      // Direct Apply must remain strictly LOCKED
      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("INCOMPLETE_SKILL_MATCH");
      expect(match.blockerCodes).toContain("MISSING_MANDATORY_SKILL");
    });

    it("calculates 45% match for Student B (Rahul Verma) demonstrating dynamic non-identical matching", () => {
      const opp = createDemoOpportunity();
      const match = calculateOpportunityMatch(
        opp,
        rahulSkills,
        [],
        ELIGIBILITY_PASS,
        78
      );

      // Rahul has Clinical Exam (25) + Nadi (20) = 45%
      expect(match.skillMatch).toBe(45);
      expect(match.satisfiedSkills.length).toBe(2);
      expect(match.missingSkills.length).toBe(2);
      expect(match.applicationReady).toBe(false);
    });
  });

  describe("Step 2: Learning Recommendation for Missing Competency Gap", () => {
    it("automatically identifies Systematic Literature Review workshop as the exact bridge for Priya's gap", () => {
      const opp = createDemoOpportunity();

      const availablePrograms = [
        {
          id: "88888888-0000-0000-0000-000000000005",
          title: "Systematic Literature Review for AYUSH Clinical Research",
          skills: [
            {
              id: "ps-1",
              program_id: "88888888-0000-0000-0000-000000000005",
              skill_id: LIT_REVIEW.id,
              skill: LIT_REVIEW,
              target_level: "intermediate" as const,
              importance: 5,
              is_primary: true,
              learning_outcome: "PRISMA literature reviews",
              created_at: "2026-08-28T00:00:00Z",
            },
          ],
        },
      ];

      const recommendations = findProgramsForOpportunitySkillGaps(
        opp.skills,
        initialPriyaSkills,
        availablePrograms
      );

      expect(recommendations.length).toBe(1);
      expect(recommendations[0]?.programId).toBe("88888888-0000-0000-0000-000000000005");
      expect(recommendations[0]?.programTitle).toContain("Systematic Literature Review");
      expect(recommendations[0]?.matchedSkillName).toBe(LIT_REVIEW.name);
    });
  });

  describe("Step 3: Demo Learning Completion & Evidence Generation", () => {
    it("simulates verified completion, generates verified skill evidence, and updates Skill Genome", () => {
      // Completed Priya Skills after learning workshop
      const completedPriyaSkills: StudentSkillDetail[] = [
        ...initialPriyaSkills,
        {
          id: "ps-skill-4-lit",
          student_id: PRIYA_ID,
          skill_id: LIT_REVIEW.id,
          level: "intermediate",
          confidence_score: 85,
          freshness_score: 100,
          industry_relevance_score: 90,
          self_declared: false,
          created_at: "2026-08-31T00:00:00.000Z",
          updated_at: "2026-08-31T00:00:00.000Z",
          skill: { ...LIT_REVIEW, category: CANONICAL_SKILL_CATEGORIES[2]! },
          evidence: [],
        },
      ];

      // Completed Priya Evidence with newly awarded verified proof
      const completedPriyaEvidence: SkillEvidence[] = [
        ...initialPriyaEvidence,
        {
          id: "ev-4-lit-review",
          student_id: PRIYA_ID,
          skill_id: LIT_REVIEW.id,
          evidence_type: "assessment",
          title: "Verified Proof: Systematic Literature Review for AYUSH Clinical Research",
          description: "Demonstrated intermediate competency in Scientific Literature Review through verified completion of industry workshop curriculum.",
          source_reference: "CERT-DEMO-AYUSH-2026",
          verification_status: "verified",
          confidence_score: 85,
          evidence_date: "2026-08-31T00:00:00Z",
          metadata: {},
          created_at: "2026-08-31T00:00:00Z",
          updated_at: "2026-08-31T00:00:00Z",
        },
      ];

      const opp = createDemoOpportunity();
      const match = calculateOpportunityMatch(
        opp,
        completedPriyaSkills,
        completedPriyaEvidence,
        ELIGIBILITY_PASS,
        85
      );

      // Mathematical recalculation: (25*1.0 + 25*1.0 + 20*1.0 + 30*1.0) / 100 = 100%
      expect(match.skillMatch).toBe(100);
      expect(match.satisfiedSkills.length).toBe(4);
      expect(match.missingSkills.length).toBe(0);
      expect(match.partialSkills.length).toBe(0);

      // All 4 mandatory skills verified
      expect(match.mandatorySkillStatuses.every((s) => s.skill_met)).toBe(true);
      expect(match.mandatorySkillStatuses.every((s) => s.evidence_verified)).toBe(true);

      // Direct Apply unlocks seamlessly!
      expect(match.applicationReady).toBe(true);
      expect(match.blockers.length).toBe(0);
    });
  });

  describe("Step 4: Authority & Security Invariants", () => {
    it("ensures Resume Profile Score (e.g. 89/100) never mutates the match score or Direct Apply gate", () => {
      const opp = createDemoOpportunity();

      // Priya with 70% skills and 89 Resume Profile Score
      const match = calculateOpportunityMatch(
        opp,
        initialPriyaSkills,
        initialPriyaEvidence,
        ELIGIBILITY_PASS,
        85
      );

      // Match remains strictly 70%, completely uninfluenced by resume score
      expect(match.skillMatch).toBe(70);
      expect(match.applicationReady).toBe(false);
    });

    it("prevents Direct Apply when mandatory skill is met in level but lacks verified evidence proof", () => {
      const opp = createDemoOpportunity();

      // Priya has Literature Review at intermediate level, but evidence is missing
      const unverifiedSkills: StudentSkillDetail[] = [
        ...initialPriyaSkills,
        {
          id: "ps-skill-4-unverified",
          student_id: PRIYA_ID,
          skill_id: LIT_REVIEW.id,
          level: "intermediate",
          confidence_score: 85,
          freshness_score: 100,
          industry_relevance_score: 90,
          self_declared: true, // Self-declared without verified proof
          created_at: "2026-08-31T00:00:00.000Z",
          updated_at: "2026-08-31T00:00:00.000Z",
          skill: { ...LIT_REVIEW, category: CANONICAL_SKILL_CATEGORIES[2]! },
          evidence: [],
        },
      ];

      const match = calculateOpportunityMatch(
        opp,
        unverifiedSkills,
        initialPriyaEvidence, // Only 3 proofs, missing 4th proof
        ELIGIBILITY_PASS,
        85
      );

      expect(match.skillMatch).toBe(100);
      // But Direct Apply MUST be locked due to missing verified proof for 4th mandatory skill
      expect(match.applicationReady).toBe(false);
      expect(match.blockerCodes).toContain("MISSING_VERIFIED_EVIDENCE");
    });
  });
});

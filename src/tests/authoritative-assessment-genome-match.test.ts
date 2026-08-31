import { describe, it, expect } from "vitest";
import {
  evaluateAnswer,
  calculateAttemptScore,
  calculateSkillScoresFromAttempt,
} from "@/lib/assessment/scoring";
import { calculateSkillLevel } from "@/lib/assessment/skill-engine";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import type {
  AssessmentQuestion,
  OpportunityWithSkills,
  StudentSkillDetail,
  SkillEvidence,
  EligibilityEvaluation,
  SkillWithCategory,
} from "@/types/domain";

describe("Authoritative Assessment → Skill Score → Skill Genome → Opportunity Match Pipeline", () => {
  // Test Data Setup
  const SKILL_A_ID = "22222222-0000-0000-0000-000000000001"; // Nadi Pariksha
  const SKILL_B_ID = "22222222-0000-0000-0000-000000000002"; // Panchakarma Protocol

  const testSkillA: SkillWithCategory = {
    id: SKILL_A_ID,
    name: "Nadi Pariksha",
    slug: "nadi-pariksha",
    category_id: "cat-1",
    skill_type: "clinical",
    description: "Pulse diagnosis",
    aliases: [],
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    category: {
      id: "cat-1",
      name: "Clinical Ayurveda",
      slug: "clinical-ayurveda",
      description: "Clinical practice",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  };

  const testSkillB: SkillWithCategory = {
    id: SKILL_B_ID,
    name: "Panchakarma Protocol",
    slug: "panchakarma-protocol",
    category_id: "cat-1",
    skill_type: "clinical",
    description: "Purification therapies",
    aliases: [],
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    category: {
      id: "cat-1",
      name: "Clinical Ayurveda",
      slug: "clinical-ayurveda",
      description: "Clinical practice",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  };

  const testQuestions: AssessmentQuestion[] = [
    {
      id: "q1",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "What is the primary diagnostic characteristic of Vata pulse in Nadi Pariksha?",
      skill_id: SKILL_A_ID,
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [
        { id: "opt_a", text: "Sarpa Gati (Serpentine movement)", is_correct: true },
        { id: "opt_b", text: "Manduka Gati (Frog jump)", is_correct: false },
        { id: "opt_c", text: "Hamsa Gati (Swan gait)", is_correct: false },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "Vata pulse is traditionally characterized by Sarpa Gati (serpentine motion).",
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
    {
      id: "q2",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "What anatomical site is optimal for radial pulse palpation?",
      skill_id: SKILL_A_ID,
      difficulty: "intermediate",
      points: 10,
      sequence: 2,
      options: [
        { id: "opt_x", text: "Proximal to the radial styloid process", is_correct: true },
        { id: "opt_y", text: "Distal to the ulnar notch", is_correct: false },
      ],
      correct_answer: { option_id: "opt_x" },
      explanation: "Palpation is conducted over the radial artery proximal to the styloid process.",
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
    {
      id: "q3",
      assessment_id: "ass-1",
      question_type: "multiple_choice",
      question_text: "Select all contraindications for immediate classical Vamana Karma:",
      skill_id: SKILL_B_ID,
      difficulty: "advanced",
      points: 20,
      sequence: 3,
      options: [
        { id: "opt_1", text: "Acute hematemesis (Urdhwaga Raktapitta)", is_correct: true },
        { id: "opt_2", text: "Advanced pregnancy", is_correct: true },
        { id: "opt_3", text: "Kapha dominant Koshtha", is_correct: false },
      ],
      correct_answer: { option_ids: ["opt_1", "opt_2"] },
      explanation: "Active bleeding and advanced pregnancy are classical contraindications.",
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  ];

  describe("1. Question Evaluation & Attempt Scoring", () => {
    it("correctly evaluates single choice answer", () => {
      const q = testQuestions[0]!;
      const correctEval = evaluateAnswer(q, { option_id: "opt_a" });
      expect(correctEval.is_correct).toBe(true);
      expect(correctEval.points_awarded).toBe(10);

      const wrongEval = evaluateAnswer(q, { option_id: "opt_b" });
      expect(wrongEval.is_correct).toBe(false);
      expect(wrongEval.points_awarded).toBe(0);
    });

    it("evaluates multiple choice with order-independent set equality", () => {
      const q = testQuestions[2]!;
      // Correct in reverse order
      const correctEval = evaluateAnswer(q, { option_ids: ["opt_2", "opt_1"] });
      expect(correctEval.is_correct).toBe(true);
      expect(correctEval.points_awarded).toBe(20);

      // Incomplete selection
      const partialEval = evaluateAnswer(q, { option_ids: ["opt_1"] });
      expect(partialEval.is_correct).toBe(false);
      expect(partialEval.points_awarded).toBe(0);
    });

    it("calculates overall attempt score with non-zero points", () => {
      // Answer Q1 correctly, Q2 incorrectly, Q3 correctly
      const answersMap = {
        q1: { option_id: "opt_a" }, // +10
        q2: { option_id: "opt_y" }, // 0
        q3: { option_ids: ["opt_1", "opt_2"] }, // +20
      };

      const result = calculateAttemptScore(testQuestions, answersMap);
      expect(result.score).toBe(30);
      expect(result.max_score).toBe(40);
      expect(result.percentage).toBe(75);
    });
  });

  describe("2. Per-Skill Competency Score Aggregation", () => {
    it("aggregates points per canonical skill correctly", () => {
      const answersMap = {
        q1: { option_id: "opt_a" }, // Skill A: 10/10
        q2: { option_id: "opt_y" }, // Skill A: 0/10 -> Total Skill A = 10/20 = 50%
        q3: { option_ids: ["opt_1", "opt_2"] }, // Skill B: 20/20 -> Total Skill B = 20/20 = 100%
      };

      const attemptScore = calculateAttemptScore(testQuestions, answersMap);
      const skillScores = calculateSkillScoresFromAttempt(testQuestions, attemptScore.answers);

      expect(skillScores).toHaveLength(2);

      const skillA = skillScores.find((s) => s.skill_id === SKILL_A_ID);
      expect(skillA).toBeDefined();
      expect(skillA?.points_awarded).toBe(10);
      expect(skillA?.max_points).toBe(20);
      expect(skillA?.score).toBe(50);

      const skillB = skillScores.find((s) => s.skill_id === SKILL_B_ID);
      expect(skillB).toBeDefined();
      expect(skillB?.points_awarded).toBe(20);
      expect(skillB?.max_points).toBe(20);
      expect(skillB?.score).toBe(100);
    });

    it("maps percentage score to authoritative proficiency levels", () => {
      expect(calculateSkillLevel(0)).toBe("beginner");
      expect(calculateSkillLevel(39)).toBe("beginner");
      expect(calculateSkillLevel(40)).toBe("intermediate");
      expect(calculateSkillLevel(50)).toBe("intermediate");
      expect(calculateSkillLevel(64)).toBe("intermediate");
      expect(calculateSkillLevel(65)).toBe("advanced");
      expect(calculateSkillLevel(84)).toBe("advanced");
      expect(calculateSkillLevel(85)).toBe("expert");
      expect(calculateSkillLevel(100)).toBe("expert");
    });
  });

  describe("3. Skill Genome Mutation & Opportunity Match Recalculation", () => {
    it("evaluates deterministic weighted opportunity match based on student skill levels", () => {
      // Create opportunity requiring Skill A (Intermediate) and Skill B (Advanced)
      const opportunity = {
        id: "opp-1",
        title: "Ayurveda Clinical Research Fellow",
        company_name: "National Institute of Ayurveda",
        location: "Jaipur, RJ",
        work_mode: "on_site",
        opportunity_type: "internship",
        domain: "Ayurveda Clinical Research",
        stipend: "₹45,000/mo",
        status: "published",
        application_email: "recruitment@nia.edu.in",
        application_url: null,
        description: "Clinical research fellowship",
        duration: "6 months",
        industry_profile_id: "ind-1",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        deadline: null,
        eligibility_rules: null,
        skills: [
          {
            id: "req-1",
            opportunity_id: "opp-1",
            skill_id: SKILL_A_ID,
            minimum_level: "intermediate", // requires rank 2
            importance: 50,
            is_mandatory: true,
            created_at: "2026-01-01T00:00:00Z",
            skill: testSkillA,
          },
          {
            id: "req-2",
            opportunity_id: "opp-1",
            skill_id: SKILL_B_ID,
            minimum_level: "advanced", // requires rank 3
            importance: 50,
            is_mandatory: true,
            created_at: "2026-01-01T00:00:00Z",
            skill: testSkillB,
          },
        ],
      } as unknown as OpportunityWithSkills;

      const eligibility: EligibilityEvaluation = {
        eligible: true,
        blockers: [],
        passedRules: ["Degree verified", "CGPA verified"],
        failedRules: [],
      };

      // Case A: Student has Skill A (Intermediate, rank 2) and Skill B (Expert, rank 4)
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-1",
          skill_id: SKILL_A_ID,
          level: "intermediate", // rank 2 -> meets intermediate (rank 2) = 100%
          confidence_score: 50,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          skill: testSkillA,
          evidence: [],
        },
        {
          id: "ss-2",
          student_id: "student-1",
          skill_id: SKILL_B_ID,
          level: "expert", // rank 4 -> meets advanced (rank 3) = 100%
          confidence_score: 100,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          skill: testSkillB,
          evidence: [],
        },
      ];

      const evidence: SkillEvidence[] = [
        {
          id: "ev-1",
          student_id: "student-1",
          skill_id: SKILL_A_ID,
          evidence_type: "assessment",
          title: "Assessment Proof",
          description: "Verified",
          source_reference: "ass-1",
          verification_status: "verified",
          confidence_score: 50,
          evidence_date: "2026-01-01T00:00:00Z",
          metadata: {},
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
        {
          id: "ev-2",
          student_id: "student-1",
          skill_id: SKILL_B_ID,
          evidence_type: "assessment",
          title: "Assessment Proof",
          description: "Verified",
          source_reference: "ass-1",
          verification_status: "verified",
          confidence_score: 100,
          evidence_date: "2026-01-01T00:00:00Z",
          metadata: {},
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      ];

      const matchResult = calculateOpportunityMatch(
        opportunity,
        studentSkills,
        evidence,
        eligibility,
        75
      );

      // Both skills met -> 100% skill match
      expect(matchResult.skillMatch).toBe(100);
      expect(matchResult.satisfiedSkills).toHaveLength(2);
      expect(matchResult.partialSkills).toHaveLength(0);
      expect(matchResult.missingSkills).toHaveLength(0);
      expect(matchResult.applicationReady).toBe(true);
    });

    it("computes partial satisfaction proportionally when level is lower than required", () => {
      const opportunity = {
        id: "opp-2",
        title: "Clinical Assistant",
        company_name: "All India Institute of Ayurveda",
        location: "New Delhi, DL",
        work_mode: "on_site",
        opportunity_type: "internship",
        domain: "Clinical Ayurveda",
        status: "published",
        application_email: "recruitment@aiia.gov.in",
        application_url: null,
        description: "Clinical assistant internship",
        duration: "3 months",
        industry_profile_id: "ind-2",
        deadline: null,
        eligibility_rules: null,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        skills: [
          {
            id: "req-1",
            opportunity_id: "opp-2",
            skill_id: SKILL_A_ID,
            minimum_level: "advanced", // rank 3, weight 50
            importance: 50,
            is_mandatory: true,
            created_at: "2026-01-01T00:00:00Z",
            skill: testSkillA,
          },
          {
            id: "req-2",
            opportunity_id: "opp-2",
            skill_id: SKILL_B_ID,
            minimum_level: "intermediate", // rank 2, weight 50
            importance: 50,
            is_mandatory: false,
            created_at: "2026-01-01T00:00:00Z",
            skill: testSkillB,
          },
        ],
      } as unknown as OpportunityWithSkills;

      // Student has Skill A at Beginner (rank 1, sat = 1/3 = 0.333), Skill B is missing (sat = 0)
      // Weighted satisfaction = (50 * (1/3) + 50 * 0) / 100 = 16.66% -> 17%
      const studentSkills: StudentSkillDetail[] = [
        {
          id: "ss-1",
          student_id: "student-1",
          skill_id: SKILL_A_ID,
          level: "beginner",
          confidence_score: 30,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
          skill: testSkillA,
          evidence: [],
        },
      ];

      const matchResult = calculateOpportunityMatch(
        opportunity,
        studentSkills,
        [],
        {
          eligible: true,
          blockers: [],
          passedRules: [],
          failedRules: [],
        },
        30
      );

      expect(matchResult.skillMatch).toBe(17);
      expect(matchResult.partialSkills).toHaveLength(1);
      expect(matchResult.missingSkills).toHaveLength(1);
      expect(matchResult.applicationReady).toBe(false);
      expect(matchResult.blockers.length).toBeGreaterThan(0);
    });
  });
});

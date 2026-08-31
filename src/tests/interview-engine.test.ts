import { describe, it, expect } from "vitest";
import {
  calculateSkillConfidence,
  calculateSkillFreshness,
} from "@/lib/assessment/skill-engine";
import {
  determineNextQuestionTarget,
  generateInterviewBlueprint,
} from "@/lib/interview/interview-policy";
import type { CareerRole, RoleSkill, Skill } from "@/types/domain";

describe("Adaptive Interview Engine & Evidence Integration", () => {
  const mockCareerRole: CareerRole = {
    id: "role-1",
    name: "Ayurvedic Clinical Associate",
    slug: "ayurvedic-clinical-associate",
    domain: "clinical_research",
    description: "Conducts GCP trials",
    is_active: true,
    created_at: "2026-08-29T00:00:00Z",
    updated_at: "2026-08-29T00:00:00Z",
  };

  const skill1: Skill = {
    id: "s1",
    name: "AYUSH GCP Compliance",
    slug: "ayush-gcp",
    aliases: [],
    skill_type: "regulatory",
    category_id: "cat-1",
    description: "Trial regulations",
    is_active: true,
    created_at: "2026-08-29T00:00:00Z",
    updated_at: "2026-08-29T00:00:00Z",
  };

  const mockRoleSkills: (RoleSkill & { skill: Skill })[] = [
    {
      id: "rs-1",
      role_id: "role-1",
      skill_id: "s1",
      minimum_level: "intermediate",
      importance: 85,
      is_mandatory: true,
      created_at: "2026-08-29T00:00:00Z",
      skill: skill1,
    },
  ];

  it("integrates interview evidence into deterministic Skill Genome confidence formula", () => {
    // 1. Student had 0 evidence -> confidence = 0
    const initialConf = calculateSkillConfidence(0, []);
    expect(initialConf).toBe(0);

    // 2. Student completes interview with signal score = 85%
    // Evidence count = 1, historical score = [85]
    const updatedConf = calculateSkillConfidence(1, [85]);
    expect(updatedConf).toBeGreaterThanOrEqual(50); // Crosses threshold
    expect(updatedConf).toBeLessThanOrEqual(98);

    // 3. Freshness of newly completed interview
    const freshness = calculateSkillFreshness(new Date());
    expect(freshness).toBe(100);
  });

  it("simulates full multi-step adaptive interview trajectory to completion", () => {
    const blueprint = generateInterviewBlueprint({
      careerRole: mockCareerRole,
      roleSkills: mockRoleSkills,
      studentSkills: [],
      skillGaps: [],
    });

    let totalAnswered = 0;
    let lastEval = null;

    // Step 1: Q1
    const q1 = determineNextQuestionTarget({
      blueprint,
      totalAnswered,
    });
    expect(q1.action).toBe("ask_question");
    expect(q1.questionNumber).toBe(1);

    // Answer 1: Weak answer (40%)
    totalAnswered = 1;
    lastEval = {
      relevance: 50,
      correctness: 40,
      reasoning: 35,
      clarity: 45,
      completeness: 30,
      skill_signal: 40,
      strengths: [],
      gaps: ["Incomplete response"],
      should_follow_up: true,
      follow_up_reason: "Low clarity",
    };

    // Step 2: Follow-up triggered
    const q2 = determineNextQuestionTarget({
      blueprint,
      totalAnswered,
      lastEvaluation: lastEval,
      lastSkillId: "s1",
      lastQuestionType: "primary",
    });
    expect(q2.action).toBe("ask_question");
    expect(q2.questionType).toBe("follow_up");
    expect(q2.questionNumber).toBe(2);

    // Answer 2: Strong answer (85%)
    totalAnswered = 2;
    lastEval = {
      relevance: 90,
      correctness: 85,
      reasoning: 85,
      clarity: 88,
      completeness: 80,
      skill_signal: 85,
      strengths: ["Solid elaboration on follow-up"],
      gaps: [],
      should_follow_up: false,
      follow_up_reason: "",
    };

    // Step 3: Proceeds to next question
    const q3 = determineNextQuestionTarget({
      blueprint,
      totalAnswered,
      lastEvaluation: lastEval,
      lastSkillId: "s1",
      lastQuestionType: "follow_up",
    });
    expect(q3.action).toBe("ask_question");
    expect(q3.questionNumber).toBe(3);

    // Step 6: Completes at 6 questions with strong signals
    totalAnswered = 6;
    const finalDecision = determineNextQuestionTarget({
      blueprint,
      totalAnswered,
      lastEvaluation: {
        relevance: 90,
        correctness: 85,
        reasoning: 85,
        clarity: 88,
        completeness: 80,
        skill_signal: 85,
        strengths: [],
        gaps: [],
        should_follow_up: false,
        follow_up_reason: "",
      },
    });

    expect(finalDecision.action).toBe("complete_interview");
  });
});

import { describe, it, expect } from "vitest";
import {
  determineNextQuestionTarget,
  getLanguagePromptInstruction,
} from "@/lib/interview/interview-policy";
import type { InterviewBlueprint } from "@/lib/interview/schemas";

describe("Interview Adaptive Policy & Decision Engine", () => {
  const mockBlueprint: InterviewBlueprint = {
    target_role_id: "role-1",
    target_role_title: "Ayurvedic Clinical Researcher",
    opportunity_id: null,
    opportunity_title: null,
    planned_question_count: 6,
    items: [
      {
        skill_id: "s1",
        skill_name: "AYUSH GCP Compliance",
        category: "technical",
        target_difficulty: "intermediate",
        priority: 90,
        is_mandatory: true,
      },
      {
        skill_id: "s2",
        skill_name: "Clinical Protocol Design",
        category: "situational",
        target_difficulty: "intermediate",
        priority: 80,
        is_mandatory: true,
      },
      {
        skill_id: "s3",
        skill_name: "Patient Communication in ASU Trials",
        category: "communication",
        target_difficulty: "beginner",
        priority: 70,
        is_mandatory: false,
      },
    ],
  };

  it("triggers follow-up question when answer signal is low (< 55%)", () => {
    const decision = determineNextQuestionTarget({
      blueprint: mockBlueprint,
      totalAnswered: 1,
      lastEvaluation: {
        relevance: 60,
        correctness: 45,
        reasoning: 40,
        clarity: 50,
        completeness: 40,
        skill_signal: 45, // < 55%
        strengths: ["Attempted to answer"],
        gaps: ["Missing GCP protocol steps"],
        should_follow_up: true,
        follow_up_reason: "Low clarity on GCP compliance",
      },
      lastSkillId: "s1",
      lastQuestionCategory: "technical",
      lastQuestionType: "primary",
      lastDifficulty: "intermediate",
    });

    expect(decision.action).toBe("ask_question");
    expect(decision.questionType).toBe("follow_up");
    expect(decision.skillId).toBe("s1");
    expect(decision.difficulty).toBe("beginner");
  });

  it("advances difficulty to advanced when previous answer demonstrates high signal (>= 80%)", () => {
    const decision = determineNextQuestionTarget({
      blueprint: mockBlueprint,
      totalAnswered: 1,
      lastEvaluation: {
        relevance: 90,
        correctness: 95,
        reasoning: 88,
        clarity: 92,
        completeness: 90,
        skill_signal: 91, // >= 80%
        strengths: ["Excellent knowledge of GCP"],
        gaps: [],
        should_follow_up: false,
        follow_up_reason: "",
      },
      lastSkillId: "s1",
      lastQuestionCategory: "technical",
      lastQuestionType: "primary",
      lastDifficulty: "intermediate",
    });

    expect(decision.action).toBe("ask_question");
    expect(decision.questionType).toBe("primary");
    expect(decision.difficulty).toBe("advanced");
  });

  it("completes interview when maximum questions (10) is reached", () => {
    const decision = determineNextQuestionTarget({
      blueprint: mockBlueprint,
      totalAnswered: 10,
    });

    expect(decision.action).toBe("complete_interview");
    expect(decision.reason).toContain("Maximum question limit reached");
  });

  it("completes interview early when minimum questions (6) met and signals are solid", () => {
    const decision = determineNextQuestionTarget({
      blueprint: mockBlueprint,
      totalAnswered: 6,
      lastEvaluation: {
        relevance: 85,
        correctness: 80,
        reasoning: 80,
        clarity: 85,
        completeness: 80,
        skill_signal: 82, // >= 75%
        strengths: ["Strong clinical rationale"],
        gaps: [],
        should_follow_up: false,
        follow_up_reason: "",
      },
    });

    expect(decision.action).toBe("complete_interview");
    expect(decision.reason).toContain("All blueprint competencies demonstrated");
  });

  it("generates correct language prompt instructions for en, hi, and hinglish", () => {
    const enInst = getLanguagePromptInstruction("en");
    const hiInst = getLanguagePromptInstruction("hi");
    const hinglishInst = getLanguagePromptInstruction("hinglish");

    expect(enInst).toContain("ENGLISH");
    expect(hiInst).toContain("HINDI (Devanagari script)");
    expect(hinglishInst).toContain("HINGLISH (Romanized Hindi-English blend");
  });
});

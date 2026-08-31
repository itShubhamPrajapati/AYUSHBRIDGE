import { describe, it, expect } from "vitest";
import {
  evaluateAnswer,
  calculateAttemptScore,
  calculateSkillScoresFromAttempt,
} from "@/lib/assessment/scoring";
import type { AssessmentQuestion } from "@/types/domain";

describe("Deterministic Assessment Scoring Engine", () => {
  const mockSingleChoiceQuestion: AssessmentQuestion = {
    id: "q-single-1",
    assessment_id: "assess-1",
    question_type: "single_choice",
    question_text: "What is the primary requirement for clinical trial ethics clearance?",
    skill_id: "skill-trial-protocol",
    difficulty: "intermediate",
    points: 10,
    sequence: 1,
    options: [
      { id: "opt_a", text: "Institutional Ethics Committee (IEC) review" },
      { id: "opt_b", text: "Direct publishing" },
    ],
    correct_answer: { option_id: "opt_a" },
    explanation: "IEC approval is mandatory.",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const mockMultipleChoiceQuestion: AssessmentQuestion = {
    id: "q-multi-1",
    assessment_id: "assess-1",
    question_type: "multiple_choice",
    question_text: "Select mandatory PRISMA elements.",
    skill_id: "skill-meta-analysis",
    difficulty: "intermediate",
    points: 15,
    sequence: 2,
    options: [
      { id: "opt_a", text: "Inclusion criteria" },
      { id: "opt_b", text: "Flow diagram" },
      { id: "opt_c", text: "Risk of bias" },
      { id: "opt_d", text: "Personal opinions" },
    ],
    correct_answer: { option_ids: ["opt_a", "opt_b", "opt_c"] },
    explanation: "PRISMA mandates eligibility, flow diagram, and bias evaluation.",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const mockScenarioQuestion: AssessmentQuestion = {
    id: "q-scenario-1",
    assessment_id: "assess-1",
    question_type: "scenario",
    question_text: "Evaluate clinical trial protocol drop-out handling.",
    skill_id: "skill-trial-protocol",
    difficulty: "advanced",
    points: 20,
    sequence: 3,
    options: [
      { id: "opt_a", text: "Perform Intention-To-Treat (ITT) with imputation" },
      { id: "opt_b", text: "Conduct Per-Protocol (PP) only" },
      { id: "opt_c", text: "Ignore dropouts" },
    ],
    correct_answer: { option_points: { opt_a: 20, opt_b: 10, opt_c: 0 } },
    explanation: "ITT is the gold standard.",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  describe("Single Choice Evaluation", () => {
    it("awards full points for correct selection", () => {
      const result = evaluateAnswer(mockSingleChoiceQuestion, { option_id: "opt_a" });
      expect(result.is_correct).toBe(true);
      expect(result.points_awarded).toBe(10);
      expect(result.max_points).toBe(10);
    });

    it("awards 0 points for incorrect selection", () => {
      const result = evaluateAnswer(mockSingleChoiceQuestion, { option_id: "opt_b" });
      expect(result.is_correct).toBe(false);
      expect(result.points_awarded).toBe(0);
    });

    it("handles null / undefined answers gracefully", () => {
      const result = evaluateAnswer(mockSingleChoiceQuestion, null);
      expect(result.is_correct).toBe(false);
      expect(result.points_awarded).toBe(0);
    });
  });

  describe("Multiple Choice Evaluation", () => {
    it("awards full points when all correct options are selected", () => {
      const result = evaluateAnswer(mockMultipleChoiceQuestion, {
        option_ids: ["opt_a", "opt_b", "opt_c"],
      });
      expect(result.is_correct).toBe(true);
      expect(result.points_awarded).toBe(15);
    });

    it("awards 0 points when a subset is selected or wrong option is included", () => {
      const partialResult = evaluateAnswer(mockMultipleChoiceQuestion, {
        option_ids: ["opt_a", "opt_b"],
      });
      expect(partialResult.is_correct).toBe(false);
      expect(partialResult.points_awarded).toBe(0);

      const wrongResult = evaluateAnswer(mockMultipleChoiceQuestion, {
        option_ids: ["opt_a", "opt_b", "opt_c", "opt_d"],
      });
      expect(wrongResult.is_correct).toBe(false);
      expect(wrongResult.points_awarded).toBe(0);
    });
  });

  describe("Scenario Evaluation", () => {
    it("awards exact rubric points for optimal action", () => {
      const result = evaluateAnswer(mockScenarioQuestion, { option_id: "opt_a" });
      expect(result.is_correct).toBe(true);
      expect(result.points_awarded).toBe(20);
    });

    it("awards partial rubric points for sub-optimal action", () => {
      const result = evaluateAnswer(mockScenarioQuestion, { option_id: "opt_b" });
      expect(result.is_correct).toBe(false);
      expect(result.points_awarded).toBe(10);
    });

    it("awards 0 points for contraindicated action", () => {
      const result = evaluateAnswer(mockScenarioQuestion, { option_id: "opt_c" });
      expect(result.is_correct).toBe(false);
      expect(result.points_awarded).toBe(0);
    });
  });

  describe("Attempt Score & Skill Summaries", () => {
    it("calculates total score, percentage, and aggregates by skill correctly", () => {
      const questions = [
        mockSingleChoiceQuestion,
        mockMultipleChoiceQuestion,
        mockScenarioQuestion,
      ];
      const answersMap = {
        "q-single-1": { option_id: "opt_a" }, // 10 / 10
        "q-multi-1": { option_ids: ["opt_a", "opt_b", "opt_c"] }, // 15 / 15
        "q-scenario-1": { option_id: "opt_b" }, // 10 / 20
      };

      const scoreSummary = calculateAttemptScore(questions, answersMap);
      expect(scoreSummary.score).toBe(35);
      expect(scoreSummary.max_score).toBe(45);
      expect(scoreSummary.percentage).toBe(77.78);

      const skillSummaries = calculateSkillScoresFromAttempt(questions, scoreSummary.answers);
      expect(skillSummaries).toHaveLength(2);

      const trialSkill = skillSummaries.find((s) => s.skill_id === "skill-trial-protocol");
      expect(trialSkill).toBeDefined();
      expect(trialSkill?.points_awarded).toBe(20);
      expect(trialSkill?.max_points).toBe(30);
      expect(trialSkill?.score).toBe(67); // Math.round(20/30 * 100) = 67%

      const metaSkill = skillSummaries.find((s) => s.skill_id === "skill-meta-analysis");
      expect(metaSkill).toBeDefined();
      expect(metaSkill?.points_awarded).toBe(15);
      expect(metaSkill?.max_points).toBe(15);
      expect(metaSkill?.score).toBe(100);
    });
  });
});

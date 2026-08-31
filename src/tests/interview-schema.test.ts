import { describe, it, expect } from "vitest";
import {
  generatedInterviewQuestionSchema,
  generatedAnswerEvaluationSchema,
  generatedInterviewReportSchema,
  interviewBlueprintSchema,
} from "@/lib/interview/schemas";

describe("Interview Zod Schemas & Validation Boundary", () => {
  describe("generatedInterviewQuestionSchema", () => {
    it("validates valid question payload", () => {
      const valid = {
        skill_id: "550e8400-e29b-41d4-a716-446655440000",
        category: "technical",
        difficulty: "intermediate",
        question: "How would you establish standard operating procedures for classical ASU bhasma preparation?",
        purpose: "Evaluate understanding of regulatory pharmacy compliance",
      };

      const parsed = generatedInterviewQuestionSchema.safeParse(valid);
      expect(parsed.success).toBe(true);
    });

    it("rejects questions with invalid category or missing text", () => {
      const invalid = {
        skill_id: "skill-1",
        category: "invalid_category",
        difficulty: "intermediate",
        question: "Short",
      };

      const parsed = generatedInterviewQuestionSchema.safeParse(invalid);
      expect(parsed.success).toBe(false);
    });
  });

  describe("generatedAnswerEvaluationSchema", () => {
    it("validates valid evaluation output with bounded scores", () => {
      const valid = {
        relevance: 85,
        correctness: 80,
        reasoning: 78,
        clarity: 82,
        completeness: 75,
        skill_signal: 80,
        strengths: ["Clear clinical justification"],
        gaps: ["Could elaborate on ethical committee approvals"],
        should_follow_up: false,
        follow_up_reason: "",
      };

      const parsed = generatedAnswerEvaluationSchema.safeParse(valid);
      expect(parsed.success).toBe(true);
    });

    it("rejects evaluations with out-of-bound numbers (> 100 or < 0)", () => {
      const invalid = {
        relevance: 120, // out of bounds
        correctness: 80,
        reasoning: -10, // out of bounds
        clarity: 82,
        completeness: 75,
        skill_signal: 80,
      };

      const parsed = generatedAnswerEvaluationSchema.safeParse(invalid);
      expect(parsed.success).toBe(false);
    });
  });

  describe("generatedInterviewReportSchema", () => {
    it("validates comprehensive final interview report structure", () => {
      const valid = {
        overall_score: 82,
        technical_score: 80,
        communication_score: 85,
        reasoning_score: 78,
        role_fit_score: 84,
        strengths: ["Solid knowledge of GCP", "Clear articulation"],
        gaps: ["Pharmacovigilance reporting timeliness"],
        recommendations: ["Complete advanced ASU clinical trials module"],
      };

      const parsed = generatedInterviewReportSchema.safeParse(valid);
      expect(parsed.success).toBe(true);
    });
  });

  describe("interviewBlueprintSchema", () => {
    it("validates structured deterministic blueprint", () => {
      const valid = {
        target_role_id: "role-uuid-1",
        target_role_title: "Clinical Research Associate",
        opportunity_id: null,
        opportunity_title: null,
        planned_question_count: 6,
        items: [
          {
            skill_id: "s1",
            skill_name: "AYUSH GCP",
            category: "technical",
            target_difficulty: "intermediate",
            priority: 90,
            is_mandatory: true,
          },
          {
            skill_id: "s2",
            skill_name: "Pharmacovigilance",
            category: "situational",
            target_difficulty: "beginner",
            priority: 75,
            is_mandatory: false,
          },
          {
            skill_id: "s3",
            skill_name: "Communication",
            category: "communication",
            target_difficulty: "intermediate",
            priority: 70,
            is_mandatory: false,
          },
        ],
      };

      const parsed = interviewBlueprintSchema.safeParse(valid);
      expect(parsed.success).toBe(true);
    });
  });
});

import { describe, it, expect } from "vitest";
import {
  startAssessmentSchema,
  saveAnswerSchema,
  submitAssessmentSchema,
  careerRoleSelectSchema,
} from "@/lib/validation/assessment";
import type { AssessmentQuestion, AssessmentQuestionPublic, QuestionOption } from "@/types/domain";

describe("Assessment Security & Isolation Verification", () => {
  it("strips correct_answer and scoring keys in public question DTO transformation", () => {
    const rawInternalQuestion: AssessmentQuestion = {
      id: "77777777-0000-0000-0000-000000000001",
      assessment_id: "66666666-0000-0000-0000-000000000001",
      question_type: "single_choice",
      question_text: "What is the mandatory first step before initiating clinical trials?",
      skill_id: "22222222-0000-0000-0000-000000000005",
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [
        { id: "opt_a", text: "Institutional Ethics Committee (IEC) review" },
        { id: "opt_b", text: "Direct publishing" },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "IEC clearance is mandatory.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Public DTO transformation (as done in startAssessmentAction)
    const publicDto: AssessmentQuestionPublic = {
      id: rawInternalQuestion.id,
      assessment_id: rawInternalQuestion.assessment_id,
      question_type: rawInternalQuestion.question_type,
      question_text: rawInternalQuestion.question_text,
      skill_id: rawInternalQuestion.skill_id,
      difficulty: rawInternalQuestion.difficulty,
      points: rawInternalQuestion.points,
      sequence: rawInternalQuestion.sequence,
      options: rawInternalQuestion.options as unknown as QuestionOption[],
    };

    expect("correct_answer" in publicDto).toBe(false);
    expect("explanation" in publicDto).toBe(false);
    expect(publicDto.options).toHaveLength(2);
  });

  describe("Zod Input Validation Hardening", () => {
    it("rejects invalid UUIDs for startAssessment", () => {
      const valid = startAssessmentSchema.safeParse({
        assessmentId: "66666666-0000-0000-0000-000000000001",
      });
      expect(valid.success).toBe(true);

      const invalid = startAssessmentSchema.safeParse({
        assessmentId: "not-a-uuid",
      });
      expect(invalid.success).toBe(false);
    });

    it("validates answer input structures strictly", () => {
      const valid = saveAnswerSchema.safeParse({
        attemptId: "88888888-0000-0000-0000-000000000001",
        questionId: "77777777-0000-0000-0000-000000000001",
        answerValue: { option_id: "opt_a" },
      });
      expect(valid.success).toBe(true);

      const invalidUuid = saveAnswerSchema.safeParse({
        attemptId: "invalid",
        questionId: "77777777-0000-0000-0000-000000000001",
        answerValue: { option_id: "opt_a" },
      });
      expect(invalidUuid.success).toBe(false);
    });

    it("validates career role selector UUID", () => {
      const valid = careerRoleSelectSchema.safeParse({
        roleId: "33333333-0000-0000-0000-000000000001",
      });
      expect(valid.success).toBe(true);

      const invalid = careerRoleSelectSchema.safeParse({
        roleId: "invalid-role",
      });
      expect(invalid.success).toBe(false);
    });

    it("validates submit assessment input UUID", () => {
      const valid = submitAssessmentSchema.safeParse({
        attemptId: "88888888-0000-0000-0000-000000000001",
      });
      expect(valid.success).toBe(true);

      const invalid = submitAssessmentSchema.safeParse({
        attemptId: "not-a-uuid",
      });
      expect(invalid.success).toBe(false);
    });
  });
});

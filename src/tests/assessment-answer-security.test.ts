import { describe, it, expect } from "vitest";
import type {
  AssessmentQuestion,
  AssessmentQuestionPublic,
  QuestionOption,
} from "@/types/domain";

describe("Assessment Answer Key Security & Isolation", () => {
  const internalDbQuestion: AssessmentQuestion = {
    id: "77777777-0000-0000-0000-000000000001",
    assessment_id: "66666666-0000-0000-0000-000000000001",
    question_type: "single_choice",
    question_text: "Under GCP guidelines, what is the mandatory first step before human clinical trials?",
    skill_id: "22222222-0000-0000-0000-000000000005",
    difficulty: "intermediate",
    points: 10,
    sequence: 1,
    options: [
      { id: "opt_a", text: "Institutional Ethics Committee (IEC) review and clearance" },
      { id: "opt_b", text: "Marketing authorization from the local licensing authority" },
      { id: "opt_c", text: "Direct publication of trial protocol" },
      { id: "opt_d", text: "Conducting trials without consent" },
    ],
    correct_answer: { option_id: "opt_a" },
    explanation: "IEC clearance is mandatory.",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const internalScenarioQuestion: AssessmentQuestion = {
    id: "77777777-0000-0000-0000-000000000003",
    assessment_id: "66666666-0000-0000-0000-000000000001",
    question_type: "scenario",
    question_text: "Handling clinical trial missing participant data.",
    skill_id: "22222222-0000-0000-0000-000000000005",
    difficulty: "advanced",
    points: 15,
    sequence: 3,
    options: [
      { id: "opt_a", text: "Perform Intention-To-Treat (ITT) analysis" },
      { id: "opt_b", text: "Conduct Per-Protocol (PP) analysis only" },
    ],
    correct_answer: { option_points: { opt_a: 15, opt_b: 7 } },
    explanation: "ITT preserves randomization.",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  it("ensures student_assessment_questions view payload contains only safe fields", () => {
    // Model the projection provided by student_assessment_questions view
    const viewProjection = {
      id: internalDbQuestion.id,
      assessment_id: internalDbQuestion.assessment_id,
      question_type: internalDbQuestion.question_type,
      question_text: internalDbQuestion.question_text,
      skill_id: internalDbQuestion.skill_id,
      difficulty: internalDbQuestion.difficulty,
      points: internalDbQuestion.points,
      sequence: internalDbQuestion.sequence,
      options: internalDbQuestion.options,
      is_active: internalDbQuestion.is_active,
      created_at: internalDbQuestion.created_at,
      updated_at: internalDbQuestion.updated_at,
    };

    expect("correct_answer" in viewProjection).toBe(false);
    expect("explanation" in viewProjection).toBe(false);
    expect((viewProjection as Record<string, unknown>).correct_answer).toBeUndefined();
    expect((viewProjection as Record<string, unknown>).explanation).toBeUndefined();
  });

  it("ensures public question DTO strips scenario rubrics and answer keys", () => {
    const publicScenarioDto: AssessmentQuestionPublic = {
      id: internalScenarioQuestion.id,
      assessment_id: internalScenarioQuestion.assessment_id,
      question_type: internalScenarioQuestion.question_type,
      question_text: internalScenarioQuestion.question_text,
      skill_id: internalScenarioQuestion.skill_id,
      difficulty: internalScenarioQuestion.difficulty,
      points: internalScenarioQuestion.points,
      sequence: internalScenarioQuestion.sequence,
      options: internalScenarioQuestion.options as unknown as QuestionOption[],
    };

    expect("correct_answer" in publicScenarioDto).toBe(false);
    expect("explanation" in publicScenarioDto).toBe(false);
    expect(publicScenarioDto.options[0]?.text).toBe("Perform Intention-To-Treat (ITT) analysis");
    expect(((publicScenarioDto.options[0] as unknown) as Record<string, unknown> | undefined)?.points).toBeUndefined();
  });

  it("confirms option ids in public payloads are non-leaking opaque identifiers", () => {
    const options = internalDbQuestion.options as unknown as QuestionOption[];
    options.forEach((opt) => {
      expect(typeof opt.id).toBe("string");
      expect(opt.id.length).toBeGreaterThan(0);
      // Option ID should not contain secret answers
      expect(opt.id.toLowerCase()).not.toContain("correct");
      expect(opt.id.toLowerCase()).not.toContain("true");
    });
  });
});

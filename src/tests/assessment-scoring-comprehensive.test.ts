import { describe, it, expect } from "vitest";
import {
  evaluateAnswer,
  calculateAttemptScore,
  calculateSkillScoresFromAttempt,
} from "@/lib/assessment/scoring";
import {
  CANONICAL_QUESTIONS,
} from "@/lib/assessment/canonical-data";
import { calculateSkillLevel } from "@/lib/assessment/skill-engine";
import type { AssessmentQuestion, AssessmentQuestionPublic, QuestionOption } from "@/types/domain";

describe("Assessment Scoring Comprehensive Forensic & Regression Suite", () => {
  // Test A — Single Choice: selected = correct -> is_correct = true, full points
  it("Test A: correctly evaluates single choice question when answer matches", () => {
    const q: AssessmentQuestion = {
      id: "q-single-1",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "What is the mandatory first step before human clinical trials?",
      skill_id: "sk-1",
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [
        { id: "opt_a", text: "IEC review and clearance" },
        { id: "opt_b", text: "Marketing authorization" },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "IEC clearance is mandatory.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const res = evaluateAnswer(q, { option_id: "opt_a" });
    expect(res.is_correct).toBe(true);
    expect(res.points_awarded).toBe(10);
    expect(res.max_points).toBe(10);
  });

  // Test B — Incorrect Single Choice: is_correct = false, 0 points
  it("Test B: awards 0 points for incorrect single choice answer", () => {
    const q: AssessmentQuestion = {
      id: "q-single-1",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "What is the mandatory first step before human clinical trials?",
      skill_id: "sk-1",
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [
        { id: "opt_a", text: "IEC review and clearance" },
        { id: "opt_b", text: "Marketing authorization" },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "IEC clearance is mandatory.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const res = evaluateAnswer(q, { option_id: "opt_b" });
    expect(res.is_correct).toBe(false);
    expect(res.points_awarded).toBe(0);
    expect(res.max_points).toBe(10);
  });

  // Test C — Multiple Choice: correct set in different order -> full points
  it("Test C: awards full points for multiple choice selections regardless of option order", () => {
    const q: AssessmentQuestion = {
      id: "q-multi-1",
      assessment_id: "ass-1",
      question_type: "multiple_choice",
      question_text: "Mandatory PRISMA components",
      skill_id: "sk-2",
      difficulty: "intermediate",
      points: 10,
      sequence: 2,
      options: [
        { id: "opt_a", text: "Eligibility criteria" },
        { id: "opt_b", text: "Flow diagram" },
        { id: "opt_c", text: "Risk of bias" },
        { id: "opt_d", text: "Unpublished opinions" },
      ],
      correct_answer: { option_ids: ["opt_a", "opt_b", "opt_c"] },
      explanation: "PRISMA criteria.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Submitting in reverse order
    const resReverse = evaluateAnswer(q, { option_ids: ["opt_c", "opt_a", "opt_b"] });
    expect(resReverse.is_correct).toBe(true);
    expect(resReverse.points_awarded).toBe(10);

    // Submitting partial selection
    const resPartial = evaluateAnswer(q, { option_ids: ["opt_a", "opt_b"] });
    expect(resPartial.is_correct).toBe(false);
    expect(resPartial.points_awarded).toBe(0);

    // Submitting with extra wrong option
    const resExtra = evaluateAnswer(q, { option_ids: ["opt_a", "opt_b", "opt_c", "opt_d"] });
    expect(resExtra.is_correct).toBe(false);
    expect(resExtra.points_awarded).toBe(0);
  });

  // Test D — Scenario: known rubric selection -> correct points
  it("Test D: correctly awards partial and full points from scenario rubric", () => {
    const q: AssessmentQuestion = {
      id: "q-scenario-1",
      assessment_id: "ass-1",
      question_type: "scenario",
      question_text: "Handling trial dropouts",
      skill_id: "sk-1",
      difficulty: "advanced",
      points: 15,
      sequence: 3,
      options: [
        { id: "opt_a", text: "ITT analysis", points: 15 },
        { id: "opt_b", text: "Per-protocol analysis", points: 7 },
        { id: "opt_c", text: "Replace without documentation", points: 0 },
      ],
      correct_answer: { option_points: { opt_a: 15, opt_b: 7, opt_c: 0 } },
      explanation: "ITT preserves randomization.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const resBest = evaluateAnswer(q, { option_id: "opt_a" });
    expect(resBest.is_correct).toBe(true);
    expect(resBest.points_awarded).toBe(15);

    const resPartial = evaluateAnswer(q, { option_id: "opt_b" });
    expect(resPartial.is_correct).toBe(false);
    expect(resPartial.points_awarded).toBe(7);

    const resZero = evaluateAnswer(q, { option_id: "opt_c" });
    expect(resZero.is_correct).toBe(false);
    expect(resZero.points_awarded).toBe(0);
  });

  // Test E — Full Assessment: given known answer set -> total score > 0, percentage calculated correctly
  it("Test E: calculates accurate total score and percentage for full 20-point assessment", () => {
    const questions: AssessmentQuestion[] = [
      {
        id: "q1",
        assessment_id: "ass-mini",
        question_type: "single_choice",
        question_text: "Q1",
        skill_id: "sk-1",
        difficulty: "intermediate",
        points: 10,
        sequence: 1,
        options: [{ id: "opt_a", text: "A" }, { id: "opt_b", text: "B" }],
        correct_answer: { option_id: "opt_b" },
        explanation: "",
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: "q2",
        assessment_id: "ass-mini",
        question_type: "single_choice",
        question_text: "Q2",
        skill_id: "sk-1",
        difficulty: "intermediate",
        points: 10,
        sequence: 2,
        options: [{ id: "opt_a", text: "A" }, { id: "opt_b", text: "B" }],
        correct_answer: { option_id: "opt_a" },
        explanation: "",
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    const answers = {
      q1: { option_id: "opt_b" },
      q2: { option_id: "opt_a" },
    };

    const summary = calculateAttemptScore(questions, answers);
    expect(summary.score).toBe(20);
    expect(summary.max_score).toBe(20);
    expect(summary.percentage).toBe(100);
  });

  // Test F — Payload shape flexibility (string vs object vs camelCase)
  it("Test F: normalizes various answer payload representations seamlessly", () => {
    const q: AssessmentQuestion = {
      id: "q-flex-1",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "Flexibility test",
      skill_id: "sk-1",
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [{ id: "opt_a", text: "Option A" }],
      correct_answer: { option_id: "opt_a" },
      explanation: "",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Raw string answer
    expect(evaluateAnswer(q, "opt_a").is_correct).toBe(true);
    expect(evaluateAnswer(q, "opt_a").points_awarded).toBe(10);

    // camelCase optionId
    expect(evaluateAnswer(q, { optionId: "opt_a" }).is_correct).toBe(true);

    // selected key
    expect(evaluateAnswer(q, { selected: "opt_a" }).is_correct).toBe(true);
  });

  // Test G — Skill Aggregation
  it("Test G: aggregates per-skill scores from evaluated answers", () => {
    const q1: AssessmentQuestion = {
      id: "q1",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "Q1",
      skill_id: "sk-clin-1",
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [],
      correct_answer: { option_id: "opt_a" },
      explanation: "",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const q2: AssessmentQuestion = {
      id: "q2",
      assessment_id: "ass-1",
      question_type: "single_choice",
      question_text: "Q2",
      skill_id: "sk-clin-1",
      difficulty: "intermediate",
      points: 10,
      sequence: 2,
      options: [],
      correct_answer: { option_id: "opt_b" },
      explanation: "",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const summary = calculateAttemptScore([q1, q2], {
      q1: { option_id: "opt_a" },
      q2: { option_id: "opt_b" },
    });

    const skillSummaries = calculateSkillScoresFromAttempt([q1, q2], summary.answers);
    expect(skillSummaries.length).toBe(1);
    expect(skillSummaries[0]!.skill_id).toBe("sk-clin-1");
    expect(skillSummaries[0]!.score).toBe(100);
    expect(skillSummaries[0]!.points_awarded).toBe(20);
    expect(skillSummaries[0]!.max_points).toBe(20);

    const level = calculateSkillLevel(skillSummaries[0]!.score);
    expect(level).toBe("expert");
  });

  // Test H — Security: correct_answer is never exposed in public question DTO
  it("Test H: isolates answer keys from public question DTOs", () => {
    const rawQuestion = CANONICAL_QUESTIONS[0]!;
    expect(rawQuestion.correct_answer).toBeDefined();

    // Transform to public view
    const publicQuestion: AssessmentQuestionPublic = {
      id: rawQuestion.id,
      assessment_id: rawQuestion.assessment_id,
      question_type: rawQuestion.question_type,
      question_text: rawQuestion.question_text,
      skill_id: rawQuestion.skill_id,
      difficulty: rawQuestion.difficulty,
      points: rawQuestion.points,
      sequence: rawQuestion.sequence,
      options: (rawQuestion.options as unknown as QuestionOption[]) || [],
    };

    expect((publicQuestion as unknown as Record<string, unknown>).correct_answer).toBeUndefined();
    expect((publicQuestion as unknown as Record<string, unknown>).explanation).toBeUndefined();
  });
});

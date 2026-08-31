import { describe, it, expect } from "vitest";
import {
  calculateAttemptScore,
  calculateSkillScoresFromAttempt,
} from "@/lib/assessment/scoring";
import {
  CANONICAL_QUESTIONS,
} from "@/lib/assessment/canonical-data";

describe("Assessment Scoring Pipeline Forensic & Regression Suite", () => {
  it("scores 100% (20/20) for Assessment 3 when correct answers are selected", () => {
    const assess3Questions = CANONICAL_QUESTIONS.filter(
      (q) => q.assessment_id === "66666666-0000-0000-0000-000000000003"
    );
    expect(assess3Questions.length).toBe(2);

    const answersMap: Record<string, { option_id?: string; option_ids?: string[] }> = {
      "77777777-0000-0000-0000-000000000017": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000018": { option_id: "opt_a" },
    };

    const scoreSummary = calculateAttemptScore(assess3Questions, answersMap);

    expect(scoreSummary.score).toBe(20);
    expect(scoreSummary.max_score).toBe(20);
    expect(scoreSummary.percentage).toBe(100);
    expect(scoreSummary.answers.every((a) => a.is_correct)).toBe(true);
    expect(scoreSummary.answers.every((a) => a.points_awarded === 10)).toBe(true);

    const skillScores = calculateSkillScoresFromAttempt(assess3Questions, scoreSummary.answers);
    expect(skillScores.length).toBe(1);
    expect(skillScores[0]!.score).toBe(100);
    expect(skillScores[0]!.points_awarded).toBe(20);
    expect(skillScores[0]!.max_points).toBe(20);
  });

  it("scores 100% (20/20) for Assessment 4 when correct answers are selected", () => {
    const assess4Questions = CANONICAL_QUESTIONS.filter(
      (q) => q.assessment_id === "66666666-0000-0000-0000-000000000004"
    );
    expect(assess4Questions.length).toBe(2);

    const answersMap: Record<string, { option_id?: string; option_ids?: string[] }> = {
      "77777777-0000-0000-0000-000000000019": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000020": { option_id: "opt_a" },
    };

    const scoreSummary = calculateAttemptScore(assess4Questions, answersMap);

    expect(scoreSummary.score).toBe(20);
    expect(scoreSummary.max_score).toBe(20);
    expect(scoreSummary.percentage).toBe(100);
    expect(scoreSummary.answers.every((a) => a.is_correct)).toBe(true);
  });

  it("scores 100% for Assessment 1 with all question types (single, multiple, scenario)", () => {
    const assess1Questions = CANONICAL_QUESTIONS.filter(
      (q) => q.assessment_id === "66666666-0000-0000-0000-000000000001"
    );
    expect(assess1Questions.length).toBe(8);

    const answersMap: Record<string, { option_id?: string; option_ids?: string[] }> = {
      "77777777-0000-0000-0000-000000000001": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000002": { option_ids: ["opt_a", "opt_b", "opt_c"] },
      "77777777-0000-0000-0000-000000000003": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000004": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000005": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000006": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000007": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000008": { option_id: "opt_a" },
    };

    const scoreSummary = calculateAttemptScore(assess1Questions, answersMap);

    expect(scoreSummary.max_score).toBe(90);
    expect(scoreSummary.score).toBe(90);
    expect(scoreSummary.percentage).toBe(100);
  });
});

import type { AssessmentQuestion } from "@/types/domain";

export interface EvaluatedAnswerResult {
  question_id: string;
  is_correct: boolean;
  points_awarded: number;
  max_points: number;
}

export interface AttemptScoreSummary {
  score: number;
  max_score: number;
  percentage: number;
  answers: EvaluatedAnswerResult[];
}

export interface SkillScoreSummary {
  skill_id: string;
  score: number;
  points_awarded: number;
  max_points: number;
  questions_count: number;
}

export interface AnswerValuePayload {
  option_id?: string;
  option_ids?: string[];
  [key: string]: unknown;
}

export interface CorrectAnswerPayload {
  option_id?: string;
  option_ids?: string[];
  option_points?: Record<string, number>;
  [key: string]: unknown;
}

/**
 * Normalizes single option ID from diverse payload structures.
 */
export function extractSelectedOptionId(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim();
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.option_id === "string") return obj.option_id.trim();
    if (typeof obj.optionId === "string") return obj.optionId.trim();
    if (typeof obj.selected === "string") return obj.selected.trim();
    if (typeof obj.id === "string") return obj.id.trim();
    if (Array.isArray(obj.option_ids) && obj.option_ids.length > 0 && typeof obj.option_ids[0] === "string") {
      return obj.option_ids[0].trim();
    }
    if (Array.isArray(obj.optionIds) && obj.optionIds.length > 0 && typeof obj.optionIds[0] === "string") {
      return obj.optionIds[0].trim();
    }
  }
  return null;
}

/**
 * Normalizes multiple option IDs from diverse payload structures.
 */
export function extractSelectedOptionIds(val: unknown): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.filter((item): item is string => typeof item === "string").map((s) => s.trim());
  }
  if (typeof val === "string") {
    return [val.trim()];
  }
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (Array.isArray(obj.option_ids)) {
      return obj.option_ids.filter((item): item is string => typeof item === "string").map((s) => s.trim());
    }
    if (Array.isArray(obj.optionIds)) {
      return obj.optionIds.filter((item): item is string => typeof item === "string").map((s) => s.trim());
    }
    if (Array.isArray(obj.selected)) {
      return obj.selected.filter((item): item is string => typeof item === "string").map((s) => s.trim());
    }
    if (typeof obj.option_id === "string") {
      return [obj.option_id.trim()];
    }
    if (typeof obj.optionId === "string") {
      return [obj.optionId.trim()];
    }
  }
  return [];
}

/**
 * Normalizes scenario option points rubric map from diverse payload structures.
 */
export function extractScenarioOptionPoints(val: unknown): Record<string, number> {
  if (!val || typeof val !== "object") return {};
  const obj = val as Record<string, unknown>;
  const rawPoints = (obj.option_points || obj.optionPoints || obj) as Record<string, unknown>;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawPoints)) {
    const num = Number(v);
    if (!Number.isNaN(num)) {
      result[k.trim()] = num;
    }
  }
  return result;
}

/**
 * Deterministically evaluates a single question response against its authoritative answer key.
 */
export function evaluateAnswer(
  question: AssessmentQuestion,
  answerValue: unknown
): EvaluatedAnswerResult {
  const points = question.points;
  const questionType = question.question_type;
  const correctAnswer = question.correct_answer;

  if (!answerValue) {
    return {
      question_id: question.id,
      is_correct: false,
      points_awarded: 0,
      max_points: points,
    };
  }

  // 1. Single Choice Question Evaluation
  if (questionType === "single_choice") {
    const selected = extractSelectedOptionId(answerValue);
    const correct = extractSelectedOptionId(correctAnswer);
    const isCorrect = Boolean(selected && correct && selected.toLowerCase() === correct.toLowerCase());

    return {
      question_id: question.id,
      is_correct: isCorrect,
      points_awarded: isCorrect ? points : 0,
      max_points: points,
    };
  }

  // 2. Multiple Choice Question Evaluation (Exact Set Comparison)
  if (questionType === "multiple_choice") {
    const selectedList = extractSelectedOptionIds(answerValue).map((s) => s.toLowerCase());
    const correctList = extractSelectedOptionIds(correctAnswer).map((s) => s.toLowerCase());
    const selectedSet = new Set(selectedList);
    const correctSet = new Set(correctList);

    let isCorrect = false;
    if (selectedSet.size === correctSet.size && selectedSet.size > 0) {
      isCorrect = correctList.every((opt) => selectedSet.has(opt));
    }

    return {
      question_id: question.id,
      is_correct: isCorrect,
      points_awarded: isCorrect ? points : 0,
      max_points: points,
    };
  }

  // 3. Scenario Question Evaluation (Deterministic Weighted Rubric)
  if (questionType === "scenario") {
    const selected = extractSelectedOptionId(answerValue);
    const rubric = extractScenarioOptionPoints(correctAnswer);
    let awarded = 0;
    if (selected) {
      const matchingKey = Object.keys(rubric).find((k) => k.toLowerCase() === selected.toLowerCase());
      if (matchingKey !== undefined) {
        awarded = rubric[matchingKey]!;
      }
    }
    const cappedAwarded = Math.min(Math.max(0, awarded), points);
    const isCorrect = cappedAwarded === points && points > 0;

    return {
      question_id: question.id,
      is_correct: isCorrect,
      points_awarded: cappedAwarded,
      max_points: points,
    };
  }

  return {
    question_id: question.id,
    is_correct: false,
    points_awarded: 0,
    max_points: points,
  };
}

/**
 * Calculates overall attempt score, max score, and percentage deterministically.
 */
export function calculateAttemptScore(
  questions: AssessmentQuestion[],
  answersMap: Record<string, unknown>
): AttemptScoreSummary {
  const evaluatedAnswers: EvaluatedAnswerResult[] = [];
  let totalScore = 0;
  let totalMaxScore = 0;

  for (const question of questions) {
    const userAns = answersMap[question.id];
    const evaluated = evaluateAnswer(question, userAns);

    totalScore += evaluated.points_awarded;
    totalMaxScore += evaluated.max_points;
    evaluatedAnswers.push(evaluated);
  }

  const percentage =
    totalMaxScore > 0
      ? Number(((totalScore / totalMaxScore) * 100).toFixed(2))
      : 0;

  return {
    score: totalScore,
    max_score: totalMaxScore,
    percentage,
    answers: evaluatedAnswers,
  };
}

/**
 * Aggregates assessment performance by canonical skill_id to drive Skill Genome updates.
 */
export function calculateSkillScoresFromAttempt(
  questions: AssessmentQuestion[],
  evaluatedAnswers: EvaluatedAnswerResult[]
): SkillScoreSummary[] {
  const evaluatedMap = new Map<string, EvaluatedAnswerResult>();
  for (const ans of evaluatedAnswers) {
    evaluatedMap.set(ans.question_id, ans);
  }

  const skillGroups = new Map<
    string,
    { pointsAwarded: number; maxPoints: number; count: number }
  >();

  for (const q of questions) {
    const evalResult = evaluatedMap.get(q.id) || {
      points_awarded: 0,
      max_points: q.points,
    };

    const current = skillGroups.get(q.skill_id) || {
      pointsAwarded: 0,
      maxPoints: 0,
      count: 0,
    };

    current.pointsAwarded += evalResult.points_awarded;
    current.maxPoints += evalResult.max_points;
    current.count += 1;

    skillGroups.set(q.skill_id, current);
  }

  const summaries: SkillScoreSummary[] = [];
  for (const [skillId, stats] of skillGroups.entries()) {
    const score =
      stats.maxPoints > 0
        ? Math.round((stats.pointsAwarded / stats.maxPoints) * 100)
        : 0;

    summaries.push({
      skill_id: skillId,
      score,
      points_awarded: stats.pointsAwarded,
      max_points: stats.maxPoints,
      questions_count: stats.count,
    });
  }

  return summaries;
}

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

interface AnswerValuePayload {
  option_id?: string;
  option_ids?: string[];
}

interface CorrectAnswerPayload {
  option_id?: string;
  option_ids?: string[];
  option_points?: Record<string, number>;
}

/**
 * Deterministically evaluates a single question response against its authoritative answer key.
 */
export function evaluateAnswer(
  question: AssessmentQuestion,
  answerValue: AnswerValuePayload | null | undefined
): EvaluatedAnswerResult {
  const points = question.points;
  const questionType = question.question_type;
  const correctAnswer = (question.correct_answer as CorrectAnswerPayload) || {};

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
    const selected = answerValue.option_id?.trim();
    const correct = correctAnswer.option_id?.trim();
    const isCorrect = Boolean(selected && correct && selected === correct);

    return {
      question_id: question.id,
      is_correct: isCorrect,
      points_awarded: isCorrect ? points : 0,
      max_points: points,
    };
  }

  // 2. Multiple Choice Question Evaluation (Exact Set Comparison)
  if (questionType === "multiple_choice") {
    const selectedSet = new Set(answerValue.option_ids || []);
    const correctArray = correctAnswer.option_ids || [];
    const correctSet = new Set(correctArray);

    let isCorrect = false;
    if (selectedSet.size === correctSet.size && selectedSet.size > 0) {
      isCorrect = correctArray.every((opt) => selectedSet.has(opt));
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
    const selected = answerValue.option_id?.trim();
    const optionPoints = correctAnswer.option_points || {};
    const awarded = selected && selected in optionPoints ? Number(optionPoints[selected]) : 0;
    const cappedAwarded = Math.min(Math.max(0, awarded), points);
    const isCorrect = cappedAwarded === points;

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
  answersMap: Record<string, AnswerValuePayload>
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

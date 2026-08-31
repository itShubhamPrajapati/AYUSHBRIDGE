import type {
  CareerRole,
  OpportunityWithSkills,
  RoleSkill,
  Skill,
  SkillGapItem,
  StudentSkillDetail,
  InterviewLanguage,
  InterviewQuestionCategory,
  InterviewQuestionDifficulty,
  InterviewQuestionType,
} from "@/types/domain";
import type {
  GeneratedAnswerEvaluation,
  InterviewBlueprint,
  InterviewBlueprintItem,
} from "./schemas";

export const INTERVIEW_POLICY_LIMITS = {
  minQuestions: 6,
  maxQuestions: 10,
  followUpThresholdLow: 55, // skill_signal < 55 triggers follow-up
  progressionThresholdHigh: 80, // skill_signal >= 80 advances difficulty
};

/**
 * Builds a deterministic, role-grounded interview blueprint.
 * Prioritizes opportunity mandatory competencies, critical skill gaps, and role requirements.
 */
export function generateInterviewBlueprint(params: {
  careerRole: CareerRole;
  roleSkills: (RoleSkill & { skill: Skill })[];
  opportunity?: OpportunityWithSkills | null;
  studentSkills: StudentSkillDetail[];
  skillGaps: SkillGapItem[];
}): InterviewBlueprint {
  const { careerRole, roleSkills, opportunity, studentSkills, skillGaps } = params;

  // 1. Map student skills for fast lookup
  const studentSkillMap = new Map(studentSkills.map((s) => [s.skill_id, s]));
  const gapMap = new Map(skillGaps.map((g) => [g.skill.id, g]));

  // 2. Score and rank target skills
  const scoredSkills: Array<{
    skill: Skill;
    priority: number;
    is_mandatory: boolean;
    target_difficulty: InterviewQuestionDifficulty;
  }> = [];

  for (const rs of roleSkills) {
    const skill = rs.skill;
    const studentRecord = studentSkillMap.get(skill.id);
    const gap = gapMap.get(skill.id);

    // Check if opportunity requires this skill as mandatory
    const oppSkill = opportunity?.skills?.find((os) => os.skill_id === skill.id);
    const isOppMandatory = oppSkill?.is_mandatory ?? false;

    let priority = 40; // baseline
    if (isOppMandatory) priority += 50;
    if (rs.is_mandatory) priority += 30;
    if (gap?.status === "missing") priority += 25;
    if (gap?.status === "partial") priority += 15;
    if (studentRecord && studentRecord.confidence_score < 50) priority += 15;

    // Determine target initial difficulty
    let target_difficulty: InterviewQuestionDifficulty = "intermediate";
    if (studentRecord?.level === "advanced" || studentRecord?.level === "expert") {
      target_difficulty = "advanced";
    } else if (!studentRecord || studentRecord.level === "beginner") {
      target_difficulty = "beginner";
    }

    scoredSkills.push({
      skill,
      priority,
      is_mandatory: isOppMandatory || rs.is_mandatory,
      target_difficulty,
    });
  }

  // Sort descending by priority
  scoredSkills.sort((a, b) => b.priority - a.priority);

  // 3. Allocate categories across selected skills
  const categories: InterviewQuestionCategory[] = [
    "technical",
    "situational",
    "behavioral",
    "communication",
  ];

  // Pick top 4-6 target skills
  const selectedSkills = scoredSkills.slice(0, Math.min(6, scoredSkills.length));
  if (selectedSkills.length === 0 && roleSkills.length > 0) {
    selectedSkills.push({
      skill: roleSkills[0]!.skill,
      priority: 50,
      is_mandatory: false,
      target_difficulty: "intermediate",
    });
  }

  const blueprintItems: InterviewBlueprintItem[] = selectedSkills.map((item, index) => {
    const category = categories[index % categories.length] || "technical";
    return {
      skill_id: item.skill.id,
      skill_name: item.skill.name,
      category,
      target_difficulty: item.target_difficulty,
      priority: item.priority,
      is_mandatory: item.is_mandatory,
    };
  });

  return {
    target_role_id: careerRole.id,
    target_role_title: careerRole.name,
    opportunity_id: opportunity?.id || null,
    opportunity_title: opportunity?.title || null,
    items: blueprintItems,
    planned_question_count: Math.max(6, Math.min(8, blueprintItems.length + 2)),
  };
}

export interface NextQuestionDecision {
  action: "ask_question" | "complete_interview";
  skillId?: string;
  skillName?: string;
  category?: InterviewQuestionCategory;
  difficulty?: InterviewQuestionDifficulty;
  questionType?: InterviewQuestionType;
  questionNumber: number;
  reason: string;
}

/**
 * Adaptive Decision Engine
 * Determines the next question target or interview completion based on deterministic policy.
 */
export function determineNextQuestionTarget(params: {
  blueprint: InterviewBlueprint;
  totalAnswered: number;
  lastEvaluation?: GeneratedAnswerEvaluation | null;
  lastQuestionCategory?: InterviewQuestionCategory;
  lastSkillId?: string;
  lastQuestionType?: InterviewQuestionType;
  lastDifficulty?: InterviewQuestionDifficulty;
}): NextQuestionDecision {
  const {
    blueprint,
    totalAnswered,
    lastEvaluation,
    lastSkillId,
    lastQuestionType,
    lastDifficulty,
  } = params;

  const nextQuestionNumber = totalAnswered + 1;

  // 1. Hard Completion Boundary (Max 10 questions)
  if (totalAnswered >= INTERVIEW_POLICY_LIMITS.maxQuestions) {
    return {
      action: "complete_interview",
      questionNumber: nextQuestionNumber,
      reason: "Maximum question limit reached (10 questions).",
    };
  }

  // 2. Soft Completion Boundary (Min 6 questions + all blueprint items covered with solid signal)
  if (
    totalAnswered >= INTERVIEW_POLICY_LIMITS.minQuestions &&
    totalAnswered >= blueprint.items.length &&
    lastEvaluation &&
    lastEvaluation.skill_signal >= 75
  ) {
    return {
      action: "complete_interview",
      questionNumber: nextQuestionNumber,
      reason: "All blueprint competencies demonstrated with high confidence.",
    };
  }

  // 3. Adaptive Follow-up Rule: Low signal (< 55) triggers exactly one follow-up / clarification
  if (
    lastEvaluation &&
    lastEvaluation.skill_signal < INTERVIEW_POLICY_LIMITS.followUpThresholdLow &&
    lastQuestionType === "primary" &&
    lastSkillId
  ) {
    const currentItem = blueprint.items.find((i) => i.skill_id === lastSkillId);
    return {
      action: "ask_question",
      skillId: lastSkillId,
      skillName: currentItem?.skill_name || "Target Skill",
      category: "situational",
      difficulty: "beginner",
      questionType: "follow_up",
      questionNumber: nextQuestionNumber,
      reason: "Low answer signal detected (< 55%). Requesting focused scenario follow-up.",
    };
  }

  // 4. Standard Blueprint Progression
  // Select blueprint item based on answered count mod item list
  const itemIndex = totalAnswered % blueprint.items.length;
  const blueprintItem = blueprint.items[itemIndex]!;

  let nextDifficulty = blueprintItem.target_difficulty;
  if (
    lastEvaluation &&
    lastEvaluation.skill_signal >= INTERVIEW_POLICY_LIMITS.progressionThresholdHigh &&
    lastDifficulty === "intermediate"
  ) {
    nextDifficulty = "advanced";
  }

  return {
    action: "ask_question",
    skillId: blueprintItem.skill_id,
    skillName: blueprintItem.skill_name,
    category: blueprintItem.category,
    difficulty: nextDifficulty,
    questionType: "primary",
    questionNumber: nextQuestionNumber,
    reason: `Advancing to blueprint item: ${blueprintItem.skill_name} (${blueprintItem.category}).`,
  };
}

/**
 * Returns human-readable instructions for language rendering in prompts
 */
export function getLanguagePromptInstruction(lang: InterviewLanguage): string {
  switch (lang) {
    case "hi":
      return `LANGUAGE DIRECTIVE: Generate the question in clear, professional HINDI (Devanagari script). The student may answer in Hindi, English, or mixed language. Focus on clinical/domain competency, not language purity.`;
    case "hinglish":
      return `LANGUAGE DIRECTIVE: Generate the question in natural HINGLISH (Romanized Hindi-English blend commonly used in clinical discussions, e.g. "Aap ASU clinical trials mein patient consent aur GCP protocol ko kaise verify karenge?"). The student may answer in English, Hindi, or Hinglish. Evaluate domain knowledge, not language form.`;
    case "en":
    default:
      return `LANGUAGE DIRECTIVE: Generate the question in clear, professional ENGLISH. The student may answer in English or natural clinical terminology.`;
  }
}

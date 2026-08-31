import type {
  SkillLevel,
  StudentSkillDetail,
  RoleSkill,
  Skill,
  SkillGapItem,
  SkillGapStatus,
} from "@/types/domain";

const levelRanks: Record<SkillLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

/**
 * Maps a numerical score (0-100) to a controlled SkillLevel.
 * Defined engineering thresholds:
 * - 0–39: beginner
 * - 40–64: intermediate
 * - 65–84: advanced
 * - 85–100: expert
 */
export function calculateSkillLevel(score: number): SkillLevel {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  if (clamped >= 85) return "expert";
  if (clamped >= 65) return "advanced";
  if (clamped >= 40) return "intermediate";
  return "beginner";
}

/**
 * Calculates a deterministic Skill Confidence score (0-100)
 * based on evidence count, historical consistency, and score depth.
 */
export function calculateSkillConfidence(
  evidenceCount: number,
  historicalScores: number[] = []
): number {
  if (evidenceCount <= 0 || historicalScores.length === 0) {
    return 0;
  }

  // 1. Evidence count factor (caps at 5 items = 40 points)
  const countFactor = Math.min(5, evidenceCount) * 8;

  // 2. Score performance average factor (up to 45 points)
  const sum = historicalScores.reduce((acc, curr) => acc + curr, 0);
  const avg = sum / historicalScores.length;
  const scoreFactor = (avg / 100) * 45;

  // 3. Consistency bonus (low standard deviation = higher confidence)
  let variancePenalty = 0;
  if (historicalScores.length > 1) {
    const variance =
      historicalScores.reduce((acc, s) => acc + Math.pow(s - avg, 2), 0) /
      historicalScores.length;
    const stdDev = Math.sqrt(variance);
    // If standard deviation is high (> 20 points), apply minor penalty
    if (stdDev > 20) {
      variancePenalty = Math.min(15, Math.round((stdDev - 20) * 0.5));
    }
  }

  // Baseline credit for verified assessment execution (15 points)
  const baseExecutionCredit = 15;

  const total = Math.round(countFactor + scoreFactor + baseExecutionCredit - variancePenalty);
  return Math.max(10, Math.min(98, total));
}

/**
 * Calculates deterministic Skill Freshness (0-100) based on time elapsed since latest evidence.
 */
export function calculateSkillFreshness(evidenceDate: Date | string): number {
  const date = typeof evidenceDate === "string" ? new Date(evidenceDate) : evidenceDate;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const elapsedDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  if (elapsedDays <= 30) return 100;
  if (elapsedDays <= 90) return 90;
  if (elapsedDays <= 180) return 75;
  if (elapsedDays <= 365) return 60;
  return 40;
}

/**
 * Computes deterministic Skill Gap analysis comparing a student's demonstrated skills
 * against a career role's required competency matrix.
 */
export function calculateSkillGap(
  studentSkills: StudentSkillDetail[],
  roleSkills: (RoleSkill & { skill: Skill })[]
): SkillGapItem[] {
  const studentSkillMap = new Map<string, StudentSkillDetail>();
  for (const s of studentSkills) {
    studentSkillMap.set(s.skill_id, s);
  }

  return roleSkills.map((rs) => {
    const studentRecord = studentSkillMap.get(rs.skill_id);

    if (!studentRecord) {
      return {
        skill: rs.skill,
        required_level: rs.minimum_level,
        required_importance: rs.importance,
        is_mandatory: rs.is_mandatory,
        student_level: null,
        student_confidence: 0,
        student_freshness: 0,
        status: "missing" as SkillGapStatus,
        gap_description: "Competency not yet demonstrated or assessed in platform.",
      };
    }

    const currentRank = levelRanks[studentRecord.level];
    const requiredRank = levelRanks[rs.minimum_level];
    const confidence = studentRecord.confidence_score;

    if (currentRank >= requiredRank && confidence >= 50) {
      return {
        skill: rs.skill,
        required_level: rs.minimum_level,
        required_importance: rs.importance,
        is_mandatory: rs.is_mandatory,
        student_level: studentRecord.level,
        student_confidence: confidence,
        student_freshness: studentRecord.freshness_score,
        status: "met" as SkillGapStatus,
        gap_description: "Demonstrated competency meets or exceeds required industry threshold.",
      };
    }

    return {
      skill: rs.skill,
      required_level: rs.minimum_level,
      required_importance: rs.importance,
      is_mandatory: rs.is_mandatory,
      student_level: studentRecord.level,
      student_confidence: confidence,
      student_freshness: studentRecord.freshness_score,
      status: "partial" as SkillGapStatus,
      gap_description:
        currentRank < requiredRank
          ? `Current level (${studentRecord.level}) is below target (${rs.minimum_level}).`
          : `Confidence score (${confidence}%) requires further evidence to reach 50% threshold.`,
    };
  });
}

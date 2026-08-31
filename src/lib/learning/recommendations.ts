import type {
  SkillLevel,
  Skill,
  StudentSkillDetail,
  LearningProgramSkill,
  ProgramRelevanceResult,
  ProgramSkillGapItem,
  RelevanceCategory,
  OpportunityWithSkills,
} from "@/types/domain";

export const LEVEL_TO_NUMERIC: Record<SkillLevel | "none", number> = {
  none: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

export const NUMERIC_TO_LEVEL: Record<number, SkillLevel> = {
  1: "beginner",
  2: "intermediate",
  3: "advanced",
  4: "expert",
};

/**
 * Deterministically computes the skill gaps and relevance score of a Learning Program
 * relative to a student's verified and self-assessed Skill Genome.
 */
export function calculateProgramRelevance(
  programSkills: (LearningProgramSkill & { skill: Skill })[],
  studentSkills: StudentSkillDetail[],
  activeOpportunities?: OpportunityWithSkills[]
): ProgramRelevanceResult {
  if (!programSkills || programSkills.length === 0) {
    return {
      relevanceScore: 0,
      relevanceCategory: "ALREADY_STRONG",
      targetGaps: [],
      whyRecommended: ["This program has no mapped canonical skills."],
      isRecommended: false,
    };
  }

  // Create a fast lookup map for student's current demonstrated skill level
  const studentSkillMap = new Map<string, SkillLevel>();
  for (const s of studentSkills) {
    studentSkillMap.set(s.skill_id, s.level);
  }

  const gaps: ProgramSkillGapItem[] = [];
  let totalWeightedGap = 0;
  let totalWeight = 0;
  let totalMissingCount = 0;
  let totalPartialCount = 0;
  let totalStrongCount = 0;

  for (const ps of programSkills) {
    const targetRank = LEVEL_TO_NUMERIC[ps.target_level] || 1;
    const studentLevel = studentSkillMap.get(ps.skill_id) || "none";
    const studentRank = LEVEL_TO_NUMERIC[studentLevel];
    const weight = ps.importance || 1;

    const gap = Math.max(0, targetRank - studentRank);
    const normalizedGap = targetRank > 0 ? Math.min(1, gap / targetRank) : 0;

    totalWeightedGap += weight * normalizedGap;
    totalWeight += weight;

    const isMissing = studentRank === 0;
    const isPartial = studentRank > 0 && studentRank < targetRank;
    const isStrong = studentRank >= targetRank;

    if (isMissing) totalMissingCount++;
    else if (isPartial) totalPartialCount++;
    else totalStrongCount++;

    gaps.push({
      skillId: ps.skill_id,
      skillName: ps.skill?.name || "Canonical AYUSH Skill",
      domain: ps.skill?.category_id || "General",
      targetLevel: ps.target_level,
      studentLevel,
      targetRank,
      studentRank,
      gap,
      isMissing,
      isPartial,
      isStrong,
    });
  }

  const rawRelevance = totalWeight > 0 ? (totalWeightedGap / totalWeight) * 100 : 0;
  const relevanceScore = Math.round(rawRelevance);

  let relevanceCategory: RelevanceCategory = "RELEVANT";
  let isRecommended = false;

  if (totalStrongCount === programSkills.length) {
    relevanceCategory = "ALREADY_STRONG";
    isRecommended = false;
  } else if (totalMissingCount > 0) {
    relevanceCategory = "RELEVANT";
    isRecommended = true;
  } else if (totalPartialCount > 0) {
    relevanceCategory = "PARTIAL";
    isRecommended = true;
  }

  // Generate deterministic "Why Recommended" explanations
  const whyRecommended: string[] = [];

  if (relevanceCategory === "ALREADY_STRONG") {
    whyRecommended.push(
      "You already demonstrate the target proficiency level for all mapped skills in this program."
    );
  } else {
    // 1. Highlight specific skill gap items
    for (const g of gaps) {
      if (g.isMissing) {
        whyRecommended.push(
          `Targets missing skill "${g.skillName}" (Target: ${g.targetLevel}, Current: not assessed).`
        );
      } else if (g.isPartial) {
        whyRecommended.push(
          `Helps advance "${g.skillName}" from ${g.studentLevel} to ${g.targetLevel}.`
        );
      }
    }

    // 2. Cross-reference with opportunities requiring these skills (Opportunity-Aware Learning)
    if (activeOpportunities && activeOpportunities.length > 0) {
      const linkedOppTitles: string[] = [];
      for (const opp of activeOpportunities) {
        const requiredSkillIds = new Set((opp.skills || []).map((s) => s.skill_id));
        for (const g of gaps) {
          if ((g.isMissing || g.isPartial) && requiredSkillIds.has(g.skillId)) {
            linkedOppTitles.push(`"${opp.title}" (${opp.company_name})`);
            break;
          }
        }
      }

      if (linkedOppTitles.length > 0) {
        const uniqueOppList = Array.from(new Set(linkedOppTitles)).slice(0, 2);
        whyRecommended.push(
          `Directly closes prerequisite skill gaps required by: ${uniqueOppList.join(", ")}.`
        );
      }
    }

    whyRecommended.push(
      "Completing this program provides verifiable learning outcomes to strengthen your assessment readiness."
    );
  }

  return {
    relevanceScore,
    relevanceCategory,
    targetGaps: gaps,
    whyRecommended,
    isRecommended,
  };
}

/**
 * Finds recommended learning programs for a specific opportunity where the student has skill gaps.
 */
export function findProgramsForOpportunitySkillGaps(
  opportunitySkills: { skill_id: string; minimum_level?: SkillLevel; required_level?: SkillLevel; is_mandatory: boolean }[],
  studentSkills: StudentSkillDetail[],
  allPrograms: { id: string; title: string; skills: (LearningProgramSkill & { skill: Skill })[] }[]
): { programId: string; programTitle: string; matchedSkillName: string; requiredLevel: SkillLevel; studentLevel: SkillLevel | "none" }[] {
  const studentSkillMap = new Map<string, SkillLevel>();
  for (const s of studentSkills) {
    studentSkillMap.set(s.skill_id, s.level);
  }

  const recommendations: {
    programId: string;
    programTitle: string;
    matchedSkillName: string;
    requiredLevel: SkillLevel;
    studentLevel: SkillLevel | "none";
  }[] = [];

  for (const oppSkill of opportunitySkills) {
    const minLevel = oppSkill.minimum_level || oppSkill.required_level || "beginner";
    const targetRank = LEVEL_TO_NUMERIC[minLevel] || 1;
    const studentLevel = studentSkillMap.get(oppSkill.skill_id) || "none";
    const studentRank = LEVEL_TO_NUMERIC[studentLevel];

    // If student has a gap for this required opportunity skill
    if (studentRank < targetRank) {
      for (const prog of allPrograms) {
        const matchingProgSkill = (prog.skills || []).find((ps) => ps.skill_id === oppSkill.skill_id);
        if (matchingProgSkill) {
          recommendations.push({
            programId: prog.id,
            programTitle: prog.title,
            matchedSkillName: matchingProgSkill.skill?.name || "Target Skill",
            requiredLevel: minLevel,
            studentLevel,
          });
        }
      }
    }
  }

  return recommendations;
}

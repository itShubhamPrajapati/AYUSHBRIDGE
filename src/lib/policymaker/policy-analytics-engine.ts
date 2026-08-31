/**
 * Phase Q: Ministry / Policymaker Analytics & Cross-Platform Intelligence Engine
 * SIH 26044 Requirement C: Comprehensive analytics to support data-driven decisions for institutions, industries, and policymakers.
 */

export interface PolicyMetricFilter {
  domain?: string;
  institutionId?: string;
  skillCategoryId?: string;
  startDate?: string;
  endDate?: string;
}

export type SkillSupplyTier = "Strong Supply" | "Moderate Supply" | "Skill Shortage" | "Severe Gap";

export interface SkillDemandSupplyItem {
  skillId: string;
  skillName: string;
  domain: string;
  industryDemand: number;
  qualifiedSupply: number;
  coveragePercent: number;
  gap: number;
  tier: SkillSupplyTier;
  learningProgramsCount: number;
  internshipOpportunitiesCount: number;
}

export interface InstitutionBenchmarkRow {
  institutionId: string;
  institutionName: string;
  domain: string;
  totalStudents: number;
  verifiedSkillCoveragePercent: number;
  assessmentCompletionPercent: number;
  learningParticipationPercent: number;
  internshipParticipationPercent: number;
  placementConversionPercent: number;
  facultyCollaborationCount: number;
}

export interface PolicymakerExecutiveKPIs {
  totalActiveStudents: number;
  verifiedSkillCoveragePercent: number;
  assessmentCompletionPercent: number;
  learningParticipationPercent: number;
  learningCompletionPercent: number;
  internshipParticipationPercent: number;
  internshipCompletionPercent: number;
  placementConversionPercent: number;
  activeIndustryOpportunitiesCount: number;
  criticalSkillGapsCount: number;
  activeFacultyCollaborationsCount: number;
}

/**
 * Deterministically classifies a skill's demand-supply ratio into standardized policymaker tiers
 */
export function classifySkillSupplyTier(demand: number, qualifiedSupply: number): SkillSupplyTier {
  if (demand <= 0) {
    return "Strong Supply";
  }
  const ratio = (qualifiedSupply / demand) * 100;
  if (ratio >= 100) return "Strong Supply";
  if (ratio >= 60) return "Moderate Supply";
  if (ratio >= 30) return "Skill Shortage";
  return "Severe Gap";
}

/**
 * Calculates deterministic percentage with zero-division safeguard and clamping [0, 100]
 */
export function safePercentage(numerator: number, denominator: number): number {
  if (!denominator || denominator <= 0 || isNaN(denominator)) {
    return 0;
  }
  if (!numerator || numerator <= 0 || isNaN(numerator)) {
    return 0;
  }
  const result = Math.round((numerator / denominator) * 100);
  return Math.min(100, Math.max(0, result));
}

/**
 * Computes comprehensive system-wide policymaker KPIs
 */
export function computePolicymakerKPIs(params: {
  activeStudents: number;
  studentsWithVerifiedSkill: number;
  studentsWithSubmittedAssessment: number;
  uniqueStudentsInLearning: number;
  completedLearningEnrollments: number;
  totalLearningEnrollments: number;
  studentsWithStartedInternship: number;
  completedInternships: number;
  totalStartedInternships: number;
  appliedApplications: number;
  selectedOrCompletedApplications: number;
  activeOpportunities: number;
  criticalGapsCount: number;
  activeCollaborations: number;
}): PolicymakerExecutiveKPIs {
  const {
    activeStudents,
    studentsWithVerifiedSkill,
    studentsWithSubmittedAssessment,
    uniqueStudentsInLearning,
    completedLearningEnrollments,
    totalLearningEnrollments,
    studentsWithStartedInternship,
    completedInternships,
    totalStartedInternships,
    appliedApplications,
    selectedOrCompletedApplications,
    activeOpportunities,
    criticalGapsCount,
    activeCollaborations,
  } = params;

  return {
    totalActiveStudents: Math.max(0, activeStudents || 0),
    verifiedSkillCoveragePercent: safePercentage(studentsWithVerifiedSkill, activeStudents),
    assessmentCompletionPercent: safePercentage(studentsWithSubmittedAssessment, activeStudents),
    learningParticipationPercent: safePercentage(uniqueStudentsInLearning, activeStudents),
    learningCompletionPercent: safePercentage(completedLearningEnrollments, totalLearningEnrollments),
    internshipParticipationPercent: safePercentage(studentsWithStartedInternship, activeStudents),
    internshipCompletionPercent: safePercentage(completedInternships, totalStartedInternships),
    placementConversionPercent: safePercentage(selectedOrCompletedApplications, appliedApplications),
    activeIndustryOpportunitiesCount: Math.max(0, activeOpportunities || 0),
    criticalSkillGapsCount: Math.max(0, criticalGapsCount || 0),
    activeFacultyCollaborationsCount: Math.max(0, activeCollaborations || 0),
  };
}

/**
 * Centralized Matching Dimensions Configuration
 * Single source of truth for all multi-dimensional matching weights, availability, and normalization.
 */

export interface MatchingDimensionConfig {
  key: string;
  label: string;
  weight: number;
  is_available: boolean;
  description: string;
}

export type MatchingDimensionKey =
  | "skill_compatibility"
  | "verified_evidence"
  | "assessment"
  | "project_relevance"
  | "interview";

export const MATCH_DIMENSIONS: Record<MatchingDimensionKey, MatchingDimensionConfig> = {
  skill_compatibility: {
    key: "skill_compatibility",
    label: "Skill Compatibility",
    weight: 40,
    is_available: true,
    description: "Evaluates demonstrated student competency levels against required role levels and weights.",
  },
  verified_evidence: {
    key: "verified_evidence",
    label: "Verified Evidence Index",
    weight: 25,
    is_available: true,
    description: "Evaluates the depth and validity of system-verified proofs for required competencies.",
  },
  assessment: {
    key: "assessment",
    label: "Assessment Benchmarking",
    weight: 10,
    is_available: true,
    description: "Evaluates standardized objective and scenario assessment performance in related domains.",
  },
  project_relevance: {
    key: "project_relevance",
    label: "Project & Industry Challenges",
    weight: 15,
    is_available: false,
    description: "Future dimension: evaluates practical project execution and problem-solving benchmarks.",
  },
  interview: {
    key: "interview",
    label: "Domain Interview Performance",
    weight: 10,
    is_available: false,
    description: "Future dimension: evaluates structured technical and clinical communication rigor.",
  },
};

/**
 * Returns the total sum of all configured dimensions (100 in full framework)
 */
export function getTotalFrameworkWeight(): number {
  return Object.values(MATCH_DIMENSIONS).reduce((sum, dim) => sum + dim.weight, 0);
}

/**
 * Returns the sum of weights for currently active dimensions (75 in Phase 5 / 5.1)
 */
export function getAvailableDimensionsWeight(): number {
  return Object.values(MATCH_DIMENSIONS)
    .filter((dim) => dim.is_available)
    .reduce((sum, dim) => sum + dim.weight, 0);
}

/**
 * Returns the evaluated framework coverage percentage (e.g. 75% for Phase 5.1)
 */
export function getMatchCoverage(): number {
  const total = getTotalFrameworkWeight();
  const available = getAvailableDimensionsWeight();
  return total > 0 ? Math.round((available / total) * 100) : 0;
}

/**
 * Returns normalized weights across available dimensions such that active weights sum to 1.0
 */
export function getNormalizedDimensionWeights(): {
  skill: number;
  evidence: number;
  assessment: number;
} {
  const availableTotal = getAvailableDimensionsWeight();
  if (availableTotal === 0) {
    return { skill: 0, evidence: 0, assessment: 0 };
  }

  return {
    skill: MATCH_DIMENSIONS.skill_compatibility.weight / availableTotal,
    evidence: MATCH_DIMENSIONS.verified_evidence.weight / availableTotal,
    assessment: MATCH_DIMENSIONS.assessment.weight / availableTotal,
  };
}

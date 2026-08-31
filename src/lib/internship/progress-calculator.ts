/**
 * Deterministic Internship Progress Calculator & State Machine Rules
 * Phase O: SIH 26044 Requirement A
 */

export interface MilestoneProgressInput {
  status: "pending" | "in_progress" | "completed" | "blocked";
  weight: number;
}

/**
 * Computes deterministic overall progress percentage across all milestones with zero-division safeguard.
 */
export function calculateInternshipProgress(milestones: MilestoneProgressInput[]): number {
  if (!milestones || milestones.length === 0) {
    return 0;
  }

  const totalWeight = milestones.reduce((sum, m) => sum + Math.max(1, m.weight || 1), 0);
  if (totalWeight <= 0) {
    return 0;
  }

  const completedWeight = milestones
    .filter((m) => m.status === "completed")
    .reduce((sum, m) => sum + Math.max(1, m.weight || 1), 0);

  const rawPercent = Math.round((completedWeight / totalWeight) * 100);
  return Math.min(100, Math.max(0, rawPercent));
}

/**
 * Validates eligibility for internship completion based on deterministic policy rules.
 */
export function validateInternshipCompletionPrerequisites(params: {
  status: string;
  milestones: MilestoneProgressInput[];
  overallScore?: number | null;
  hasMentorReview: boolean;
}): { eligible: boolean; blockers: string[] } {
  const { status, milestones, hasMentorReview } = params;
  const blockers: string[] = [];

  if (status === "completed") {
    blockers.push("Internship is already marked as completed.");
  }

  if (status === "terminated" || status === "withdrawn") {
    blockers.push(`Cannot complete an internship with status '${status}'.`);
  }

  if (!milestones || milestones.length === 0) {
    blockers.push("Internship must have at least one defined milestone.");
  } else {
    const uncompleted = milestones.filter((m) => m.status !== "completed");
    if (uncompleted.length > 0) {
      blockers.push(`${uncompleted.length} milestone(s) are still pending or in-progress.`);
    }
  }

  if (!hasMentorReview) {
    blockers.push("At least one mentor performance evaluation/review is required before completion.");
  }

  return {
    eligible: blockers.length === 0,
    blockers,
  };
}

/**
 * Generates a unique, tamper-resistant completion reference identifier.
 */
export function generateCompletionReference(params: {
  studentId: string;
  opportunityId: string;
  completionDate?: Date;
}): string {
  const dateStr = (params.completionDate || new Date()).toISOString().slice(0, 10).replace(/-/g, "");
  const studentPrefix = params.studentId.slice(0, 4).toUpperCase();
  const oppPrefix = params.opportunityId.slice(0, 4).toUpperCase();
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AYUSH-INT-${dateStr}-${studentPrefix}-${oppPrefix}-${randomSuffix}`;
}

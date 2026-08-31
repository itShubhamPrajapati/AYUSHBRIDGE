import type {
  Profile,
  CollaborationOpportunity,
  FacultyEligibilityResult,
} from "@/types/domain";

/**
 * Deterministically evaluates a faculty member's eligibility for an academic/industry collaboration opportunity.
 * Zero AI dependency — uses pure deterministic business rules.
 */
export function evaluateFacultyEligibility(
  facultyProfile: Profile | null,
  opportunity: CollaborationOpportunity,
  facultyExperienceYears: number = 3
): FacultyEligibilityResult {
  const reasons: string[] = [];
  const blockers: string[] = [];

  if (!facultyProfile) {
    return {
      isEligible: false,
      reasons: [],
      blockers: ["User is not logged in."],
    };
  }

  // 1. Role verification
  if (facultyProfile.role !== "faculty") {
    blockers.push(`Requires 'faculty' role. Your active role is '${facultyProfile.role}'.`);
  } else {
    reasons.push("Verified AYUSH academic faculty profile.");
  }

  // 2. Publication status
  if (!opportunity.is_published || opportunity.status !== "published") {
    blockers.push(`Opportunity is currently ${opportunity.status} and not accepting applications.`);
  }

  // 3. Registration Deadline check
  if (opportunity.registration_deadline) {
    const deadline = new Date(opportunity.registration_deadline).getTime();
    if (Date.now() > deadline) {
      blockers.push(`Registration deadline (${new Date(opportunity.registration_deadline).toLocaleDateString()}) has passed.`);
    } else {
      reasons.push(`Application window open until ${new Date(opportunity.registration_deadline).toLocaleDateString()}.`);
    }
  }

  // 4. Experience check
  if (opportunity.min_experience_years > 0) {
    if (facultyExperienceYears < opportunity.min_experience_years) {
      blockers.push(`Requires at least ${opportunity.min_experience_years} years of academic/clinical experience (current: ${facultyExperienceYears} years).`);
    } else {
      reasons.push(`Satisfies minimum experience requirement (${opportunity.min_experience_years} years).`);
    }
  }

  // 5. Qualification / Specialization check if defined
  if (opportunity.required_qualification) {
    reasons.push(`Recommended academic background: ${opportunity.required_qualification}.`);
  }

  if (opportunity.required_department) {
    reasons.push(`Target academic department: ${opportunity.required_department}.`);
  }

  const isEligible = blockers.length === 0;

  return {
    isEligible,
    reasons,
    blockers,
  };
}

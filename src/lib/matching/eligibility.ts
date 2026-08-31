import type {
  EligibilityEvaluation,
  OpportunityEligibilityRules,
  StudentEligibilityProfile,
} from "@/types/domain";

/**
 * Deterministic Eligibility Engine
 * Evaluates student eligibility profile attributes against structured opportunity rules.
 * Strictly rule-based without AI, heuristics, or external dependencies.
 */
export function evaluateEligibility(
  student: StudentEligibilityProfile,
  rules: OpportunityEligibilityRules | null | undefined
): EligibilityEvaluation {
  const blockers: string[] = [];
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  // If no eligibility rules are set, the opportunity is universally eligible for verified profiles
  if (!rules) {
    if (!student.is_verified) {
      blockers.push("Account verification required to establish eligibility");
      failedRules.push("Profile Verification");
      return { eligible: false, blockers, passedRules, failedRules };
    }
    passedRules.push("Open Eligibility Criteria");
    return { eligible: true, blockers, passedRules, failedRules };
  }

  // 1. Profile Verification Check
  if (rules.requires_verified_profile && !student.is_verified) {
    blockers.push("Verified student profile badge required by the recruiter");
    failedRules.push("Verified Profile Requirement");
  } else {
    passedRules.push("Profile Verification Verified");
  }

  // 2. Minimum CGPA Check
  if (rules.minimum_cgpa !== null && rules.minimum_cgpa !== undefined) {
    const studentCgpa = student.cgpa;
    if (studentCgpa === undefined || studentCgpa === null) {
      blockers.push(
        `Minimum CGPA of ${rules.minimum_cgpa.toFixed(1)} required (Current CGPA not specified in academic profile)`
      );
      failedRules.push(`CGPA >= ${rules.minimum_cgpa}`);
    } else if (studentCgpa < rules.minimum_cgpa) {
      blockers.push(
        `Academic CGPA criteria not met: requires ${rules.minimum_cgpa.toFixed(1)} (Current: ${studentCgpa.toFixed(1)})`
      );
      failedRules.push(`CGPA >= ${rules.minimum_cgpa}`);
    } else {
      passedRules.push(
        `Academic CGPA requirement met: ${studentCgpa.toFixed(1)} >= ${rules.minimum_cgpa.toFixed(1)}`
      );
    }
  }

  // 3. Allowed Degrees / Programs Check
  const allowedDegrees = Array.isArray(rules.allowed_degrees)
    ? (rules.allowed_degrees as string[])
    : [];

  if (allowedDegrees.length > 0) {
    const studentDegree = student.degree;
    if (!studentDegree) {
      blockers.push(
        `Target qualification required: one of [${allowedDegrees.join(", ")}] (Degree not specified in academic profile)`
      );
      failedRules.push("Educational Degree Requirement");
    } else {
      const isDegreeMatched = allowedDegrees.some(
        (deg) =>
          deg.toLowerCase().trim() === studentDegree.toLowerCase().trim() ||
          studentDegree.toLowerCase().includes(deg.toLowerCase()) ||
          deg.toLowerCase().includes(studentDegree.toLowerCase())
      );

      if (isDegreeMatched) {
        passedRules.push(`Degree qualification verified: ${studentDegree}`);
      } else {
        blockers.push(
          `Target degree '${studentDegree}' does not match required qualification(s): ${allowedDegrees.join(", ")}`
        );
        failedRules.push("Educational Degree Requirement");
      }
    }
  }

  // 4. Graduation Batch Window Check
  if (rules.graduation_year_min !== null && rules.graduation_year_min !== undefined) {
    const gradYear = student.graduation_year;
    if (gradYear === undefined || gradYear === null) {
      blockers.push(
        `Graduation batch ${rules.graduation_year_min} or later required (Graduation year not specified in academic profile)`
      );
      failedRules.push(`Graduation >= ${rules.graduation_year_min}`);
    } else if (gradYear < rules.graduation_year_min) {
      blockers.push(
        `Graduation batch criteria not met: requires ${rules.graduation_year_min} or later (Current: ${gradYear})`
      );
      failedRules.push(`Graduation >= ${rules.graduation_year_min}`);
    } else {
      passedRules.push(`Graduation year verified: ${gradYear} >= ${rules.graduation_year_min}`);
    }
  }

  if (rules.graduation_year_max !== null && rules.graduation_year_max !== undefined) {
    const gradYear = student.graduation_year;
    if (gradYear === undefined || gradYear === null) {
      blockers.push(
        `Graduation batch ${rules.graduation_year_max} or earlier required (Graduation year not specified in academic profile)`
      );
      failedRules.push(`Graduation <= ${rules.graduation_year_max}`);
    } else if (gradYear > rules.graduation_year_max) {
      blockers.push(
        `Graduation batch criteria not met: requires ${rules.graduation_year_max} or earlier (Current: ${gradYear})`
      );
      failedRules.push(`Graduation <= ${rules.graduation_year_max}`);
    } else {
      passedRules.push(`Graduation year verified: ${gradYear} <= ${rules.graduation_year_max}`);
    }
  }

  // 5. Work Mode Preferences Check
  const allowedWorkModes = Array.isArray(rules.allowed_work_modes)
    ? (rules.allowed_work_modes as string[])
    : [];

  if (allowedWorkModes.length > 0 && student.preferred_work_mode) {
    if (allowedWorkModes.includes(student.preferred_work_mode)) {
      passedRules.push(`Work mode compatibility verified: ${student.preferred_work_mode}`);
    } else {
      blockers.push(
        `Work mode incompatibility: role requires one of [${allowedWorkModes.join(", ")}], student specified [${student.preferred_work_mode}]`
      );
      failedRules.push("Work Mode Compatibility");
    }
  }

  const eligible = blockers.length === 0;

  return {
    eligible,
    blockers,
    passedRules,
    failedRules,
  };
}

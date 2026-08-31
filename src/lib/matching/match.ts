import type {
  EligibilityEvaluation,
  MandatorySkillEvidenceStatus,
  OpportunityMatchResult,
  OpportunitySkillMatchItem,
  OpportunityWithSkills,
  ReadinessBlockerCode,
  SkillEvidence,
  SkillLevel,
  StudentSkillDetail,
  WhyNotMeBlocker,
  WhyMatchFact,
} from "@/types/domain";
import { MATCH_DIMENSIONS } from "./dimensions";

export { MATCH_DIMENSIONS };

export const LEVEL_HIERARCHY: Record<SkillLevel | "none", number> = {
  none: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

/**
 * Authoritative Pure Deterministic Opportunity Matching Engine (SIH26044)
 * 
 * Mathematical Specification:
 * - Skill level ranks: none = 0, beginner = 1, intermediate = 2, advanced = 3, expert = 4
 * - For each opportunity requirement:
 *     studentRank = rank of student's canonical skill level
 *     requiredRank = rank of opportunity required minimum level
 *     satisfaction = studentRank >= requiredRank ? 1.0 : (studentRank > 0 ? studentRank / requiredRank : 0.0)
 * - Weighted skill match:
 *     round( sum(importance * satisfaction) / sum(importance) * 100 )
 * 
 * CRITICAL INVARIANTS:
 * 1. 0 student skills => strictly 0% match (no non-zero ghost percentages like 14%)
 * 2. Assessment score is NOT blended into skill match (they are distinct dimensions)
 * 3. AI, portfolio completeness, and interview scores NEVER alter skill match
 * 4. Academic eligibility is evaluated separately and does not distort skill match %
 * 5. Direct Apply unlocks IF AND ONLY IF:
 *    - skillMatch === 100
 *    - All mandatory skills are met (satisfaction === 1.0)
 *    - All mandatory skills have at least 1 verified evidence proof
 *    - Academic eligibility is PASS
 *    - Opportunity has a valid recruiter application route
 */
export function calculateOpportunityMatch(
  opportunity: OpportunityWithSkills,
  studentSkills: StudentSkillDetail[],
  studentEvidence: SkillEvidence[],
  eligibility: EligibilityEvaluation,
  assessmentAverage: number = 0
): OpportunityMatchResult {
  const satisfiedSkills: OpportunitySkillMatchItem[] = [];
  const partialSkills: OpportunitySkillMatchItem[] = [];
  const missingSkills: OpportunitySkillMatchItem[] = [];
  const mandatorySkillStatuses: MandatorySkillEvidenceStatus[] = [];
  const blockers: string[] = [...eligibility.blockers];
  const blockerCodes: ReadinessBlockerCode[] = [];
  const structuredBlockers: WhyNotMeBlocker[] = [];
  const structuredWhyMatch: WhyMatchFact[] = [];
  const evidenceReasons: string[] = [];

  const requiredSkills = opportunity.skills || [];

  // 1. Evaluate Academic Eligibility
  if (!eligibility.eligible) {
    blockerCodes.push("INELIGIBLE");
    eligibility.blockers.forEach((msg) => {
      structuredBlockers.push({
        code: "INELIGIBLE",
        message: msg,
        action: "Update academic profile credentials to satisfy eligibility prerequisites.",
      });
    });
  } else {
    structuredWhyMatch.push({
      type: "eligibility_passed",
      reason_code: "ELIGIBILITY_SATISFIED",
      message: "Academic degree, CGPA, and batch eligibility prerequisites verified.",
    });
  }

  // 2. Evaluate Application Route validity
  const hasApplicationEmail = Boolean(
    opportunity.application_email &&
      opportunity.application_email.includes("@") &&
      opportunity.application_email.length > 3
  );
  const hasApplicationUrl = Boolean(
    opportunity.application_url &&
      opportunity.application_url.startsWith("http")
  );
  const hasValidApplicationRoute = hasApplicationEmail || hasApplicationUrl;

  if (!hasValidApplicationRoute) {
    blockers.push("Opportunity configuration issue: No active application route configured by recruiter.");
    blockerCodes.push("NO_APPLICATION_ROUTE");
    structuredBlockers.push({
      code: "NO_APPLICATION_ROUTE",
      message: "No active application route (email or URL) is currently configured for this opportunity.",
      action: "Recruiter configuration pending; check back shortly.",
    });
  }

  // If no requirements on opportunity
  if (requiredSkills.length === 0) {
    const isAppReady = eligibility.eligible && hasValidApplicationRoute;
    return {
      eligibility,
      matchScore: 0,
      matchCoverage: 0,
      skillMatch: 0,
      evidenceScore: 0,
      projectRelevance: "unavailable",
      assessmentScore: Math.min(100, Math.max(0, Math.round(assessmentAverage))),
      interviewScore: "unavailable",
      overallScore: 0,
      satisfiedSkills: [],
      partialSkills: [],
      missingSkills: [],
      mandatorySkillStatuses: [],
      evidenceReasons: ["No specific competencies required for this role."],
      blockers,
      blockerCodes,
      structuredBlockers,
      structuredWhyMatch,
      applicationReady: isAppReady,
    };
  }

  // 3. Evaluate Competency Satisfaction & Verified Proofs
  let totalWeight = 0;
  let weightedSatisfactionSum = 0;
  let totalVerifiedProofsCount = 0;

  const qualifyingVerifiedEvidence = studentEvidence.filter(
    (e) => e.verification_status === "verified"
  );

  for (const req of requiredSkills) {
    const importance = Number(req.importance) > 0 ? Number(req.importance) : 50;
    totalWeight += importance;

    const studentSkill = studentSkills.find((s) => s.skill_id === req.skill_id);
    const studentLevel = studentSkill?.level || null;
    const studentConfidence = studentSkill?.confidence_score || 0;
    const reqLevelRank = LEVEL_HIERARCHY[req.minimum_level] || 1;
    const studentLevelRank = studentLevel ? LEVEL_HIERARCHY[studentLevel] : 0;

    let satisfaction = 0;
    let status: "met" | "partial" | "missing";

    if (studentLevelRank >= reqLevelRank) {
      satisfaction = 1.0;
      status = "met";
      satisfiedSkills.push({
        skill: req.skill,
        required_level: req.minimum_level,
        required_importance: importance,
        is_mandatory: req.is_mandatory,
        student_level: studentLevel,
        student_confidence: studentConfidence,
        status,
      });

      structuredWhyMatch.push({
        type: req.is_mandatory ? "matched_mandatory_skill" : "matched_optional_skill",
        skill_id: req.skill_id,
        skill_name: req.skill.name,
        reason_code: "SKILL_LEVEL_MEETS_REQUIREMENT",
        message: `${req.skill.name}: Level ${studentLevel} satisfies required ${req.minimum_level}`,
      });
    } else if (studentLevelRank > 0) {
      satisfaction = studentLevelRank / reqLevelRank;
      status = "partial";
      partialSkills.push({
        skill: req.skill,
        required_level: req.minimum_level,
        required_importance: importance,
        is_mandatory: req.is_mandatory,
        student_level: studentLevel,
        student_confidence: studentConfidence,
        status,
      });

      if (req.is_mandatory) {
        const msg = `Mandatory competency '${req.skill.name}' below required proficiency (Requires: ${req.minimum_level}, Current: ${studentLevel})`;
        blockers.push(msg);
        if (!blockerCodes.includes("INSUFFICIENT_SKILL_LEVEL")) {
          blockerCodes.push("INSUFFICIENT_SKILL_LEVEL");
        }
        structuredBlockers.push({
          code: "INSUFFICIENT_SKILL_LEVEL",
          skill_id: req.skill_id,
          skill_name: req.skill.name,
          message: msg,
          action: `Take the verified domain assessment for '${req.skill.name}' to reach ${req.minimum_level} proficiency.`,
        });
      }
    } else {
      satisfaction = 0.0;
      status = "missing";
      missingSkills.push({
        skill: req.skill,
        required_level: req.minimum_level,
        required_importance: importance,
        is_mandatory: req.is_mandatory,
        student_level: null,
        student_confidence: 0,
        status,
      });

      if (req.is_mandatory) {
        const msg = `Mandatory competency '${req.skill.name}' is missing from student profile (Requires: ${req.minimum_level})`;
        blockers.push(msg);
        if (!blockerCodes.includes("MISSING_MANDATORY_SKILL")) {
          blockerCodes.push("MISSING_MANDATORY_SKILL");
        }
        structuredBlockers.push({
          code: "MISSING_MANDATORY_SKILL",
          skill_id: req.skill_id,
          skill_name: req.skill.name,
          message: msg,
          action: `Complete the skill assessment for '${req.skill.name}' to demonstrate proficiency.`,
        });
      }
    }

    weightedSatisfactionSum += importance * satisfaction;

    // Evaluate verified evidence proofs for this skill
    const skillVerifiedProofs = qualifyingVerifiedEvidence.filter(
      (e) => e.skill_id === req.skill_id
    );
    const hasEvidencePresent = studentEvidence.some((e) => e.skill_id === req.skill_id);
    const hasVerifiedEvidence = skillVerifiedProofs.length >= 1;

    if (hasVerifiedEvidence) {
      totalVerifiedProofsCount += skillVerifiedProofs.length;
      evidenceReasons.push(
        `✓ ${skillVerifiedProofs.length} verified evidence proof(s) for ${req.skill.name}`
      );
      structuredWhyMatch.push({
        type: "verified_evidence",
        skill_id: req.skill_id,
        skill_name: req.skill.name,
        reason_code: "VERIFIED_EVIDENCE_PRESENT",
        message: `${skillVerifiedProofs.length} verified proof(s) backing ${req.skill.name}`,
      });
    }

    if (req.is_mandatory) {
      mandatorySkillStatuses.push({
        skill_id: req.skill_id,
        skill_name: req.skill.name,
        required_level: req.minimum_level,
        student_level: studentLevel,
        skill_met: status === "met",
        evidence_present: hasEvidencePresent,
        evidence_verified: hasVerifiedEvidence,
        verified_proofs_count: skillVerifiedProofs.length,
      });

      if (!hasVerifiedEvidence && status === "met") {
        const msg = `Mandatory competency '${req.skill.name}' lacks verified evidence proof`;
        blockers.push(msg);
        if (!blockerCodes.includes("MISSING_VERIFIED_EVIDENCE")) {
          blockerCodes.push("MISSING_VERIFIED_EVIDENCE");
        }
        structuredBlockers.push({
          code: "MISSING_VERIFIED_EVIDENCE",
          skill_id: req.skill_id,
          skill_name: req.skill.name,
          message: msg,
          action: `Complete a verified assessment or project submission for '${req.skill.name}' to generate verified proof.`,
        });
      }
    }
  }

  // 4. Calculate Pure Weighted Match Percentage
  const rawSkillMatch =
    totalWeight > 0 ? Math.round((weightedSatisfactionSum / totalWeight) * 100) : 0;
  const clampedSkillMatch = Math.min(100, Math.max(0, rawSkillMatch));

  // If skill match is below 100%, record blocker for Direct Apply
  if (clampedSkillMatch < 100) {
    const msg = `Overall skill match is ${clampedSkillMatch}% (100% skill match required to unlock Direct Apply)`;
    blockers.push(msg);
    if (!blockerCodes.includes("INCOMPLETE_SKILL_MATCH")) {
      blockerCodes.push("INCOMPLETE_SKILL_MATCH");
    }
    structuredBlockers.push({
      code: "INCOMPLETE_SKILL_MATCH",
      message: msg,
      action: "Satisfy all required opportunity skills at their required minimum levels to achieve 100% match.",
    });
  }

  // 5. Gating Rules for Direct Apply Readiness
  const is100PercentSkillMatch = clampedSkillMatch === 100;
  const allMandatorySkillsMet = mandatorySkillStatuses.every((s) => s.skill_met);
  const allMandatoryEvidenceVerified = mandatorySkillStatuses.every((s) => s.evidence_verified);

  const applicationReady =
    is100PercentSkillMatch &&
    eligibility.eligible &&
    allMandatorySkillsMet &&
    allMandatoryEvidenceVerified &&
    hasValidApplicationRoute;

  const validAssessmentScore = Math.min(100, Math.max(0, Math.round(assessmentAverage)));

  return {
    eligibility,
    matchScore: clampedSkillMatch, // Single authoritative score
    matchCoverage: 100,
    skillMatch: clampedSkillMatch,
    evidenceScore: totalVerifiedProofsCount > 0 ? Math.min(100, totalVerifiedProofsCount * 33) : 0,
    projectRelevance: "unavailable",
    assessmentScore: validAssessmentScore,
    interviewScore: "unavailable",
    overallScore: clampedSkillMatch,
    satisfiedSkills,
    partialSkills,
    missingSkills,
    mandatorySkillStatuses,
    evidenceReasons,
    blockers,
    blockerCodes,
    structuredBlockers,
    structuredWhyMatch,
    applicationReady,
  };
}

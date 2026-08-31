import type {
  MatchExplanation,
  OpportunityMatchResult,
  OpportunityWithSkills,
  WhyMatchFact,
  WhyNotMeBlocker,
} from "@/types/domain";

/**
 * Pure Deterministic Explainability Generator
 * Produces structured, traceable "Why Match?", "Why Not Me?", and "Next Best Action" insights.
 * Zero non-deterministic LLM hallucinations.
 */
export function generateMatchExplanation(
  match: OpportunityMatchResult,
  _opportunity?: OpportunityWithSkills
): MatchExplanation {
  // 1. Structured Why Match Facts & Human-Readable Translations
  const structuredWhyMatch: WhyMatchFact[] = match.structuredWhyMatch || [];
  const whyMatch: string[] = [];

  if (structuredWhyMatch.length > 0) {
    structuredWhyMatch.forEach((fact) => {
      whyMatch.push(`✓ ${fact.message}`);
    });
  } else {
    whyMatch.push("Candidate profile registered with basic qualification prerequisites.");
  }

  // 2. Structured Why Not Me Blockers & Human-Readable Translations
  const structuredWhyNotMe: WhyNotMeBlocker[] = match.structuredBlockers || [];
  const whyNotMe: string[] = [];

  if (structuredWhyNotMe.length > 0) {
    structuredWhyNotMe.forEach((blocker) => {
      whyNotMe.push(`⛔ [${blocker.code}] ${blocker.message}`);
    });
  } else {
    whyNotMe.push("No significant competency or eligibility gaps identified for this opportunity.");
  }

  // 3. Deterministic Next Best Actions (Mapped from Blocker Codes)
  const nextBestActions: string[] = [];

  if (!match.eligibility.eligible) {
    nextBestActions.push(
      "Review academic profile credentials to verify your CGPA, degree program, and graduation year."
    );
  }

  const missingSkillBlockers = structuredWhyNotMe.filter(
    (b) => b.code === "MISSING_MANDATORY_SKILL" || b.code === "INSUFFICIENT_SKILL_LEVEL"
  );
  if (missingSkillBlockers.length > 0 && missingSkillBlockers[0]) {
    const first = missingSkillBlockers[0];
    nextBestActions.push(
      `Take the verified domain assessment for '${first.skill_name || "required competency"}' to demonstrate proficiency.`
    );
  }

  const evidenceBlockers = structuredWhyNotMe.filter(
    (b) => b.code === "MISSING_VERIFIED_EVIDENCE"
  );
  if (evidenceBlockers.length > 0 && evidenceBlockers[0]) {
    const first = evidenceBlockers[0];
    nextBestActions.push(
      `Complete a verified assessment or clinical submission for '${first.skill_name || "mandatory competency"}' to generate verified proof.`
    );
  }

  if (match.blockerCodes.includes("NO_APPLICATION_ROUTE")) {
    nextBestActions.push(
      "Recruiter has not opened an active application route yet. Save or monitor this role for updates."
    );
  }

  if (nextBestActions.length === 0) {
    nextBestActions.push(
      "Profile is in top standing for this opportunity. Maintain active skill freshness by reviewing recent clinical protocols."
    );
  }

  return {
    whyMatch,
    whyNotMe,
    nextBestActions,
    structuredWhyMatch,
    structuredWhyNotMe,
  };
}

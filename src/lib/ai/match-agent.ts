import { executeAIAnalysis } from "./client";
import { aiMatchExplanationResultSchema, type AIMatchExplanationResult } from "./schemas/match-explanation";
import type { OpportunityMatchResult, OpportunityWithSkills } from "@/types/domain";

export interface MatchExplanationInput {
  opportunity: OpportunityWithSkills;
  matchResult: OpportunityMatchResult;
  userId?: string;
}

/**
 * AI Match Explanation Agent
 * Produces synthesized natural-language insights over authoritative deterministic match facts.
 * CANNOT modify or override deterministic match scores, eligibility, or readiness invariants.
 */
export async function generateAIMatchExplanation(
  input: MatchExplanationInput
): Promise<AIMatchExplanationResult> {
  const { opportunity, matchResult, userId } = input;

  const satisfiedList = matchResult.satisfiedSkills
    .map((s) => `- ${s.skill.name} (${s.student_level}) [Req: ${s.required_level}]`)
    .join("\n");

  const partialList = matchResult.partialSkills
    .map((s) => `- ${s.skill.name} (Current: ${s.student_level || "beginner"}, Req: ${s.required_level})`)
    .join("\n");

  const missingList = matchResult.missingSkills
    .map((s) => `- ${s.skill.name} (Required: ${s.required_level})${s.is_mandatory ? " [MANDATORY]" : ""}`)
    .join("\n");

  const systemPrompt = `You are the AYUSH SkillBridge Match Explanation Assistant.
Your task is to synthesize deterministic match evaluation facts into clear, professional, and encouraging natural language for an AYUSH candidate.

AUTHORITATIVE DETERMINISTIC FACTS (IMMUTABLE):
- Opportunity: ${opportunity.title} at ${opportunity.company_name} (${opportunity.domain})
- Deterministic Match Score: ${matchResult.matchScore}% (Framework Coverage: ${matchResult.matchCoverage}%)
- Eligibility Status: ${matchResult.eligibility.eligible ? "PASS (Eligible)" : "FAIL (Ineligible)"}
- Application Readiness: ${matchResult.applicationReady ? "READY TO APPLY" : "NOT READY (Prerequisites Pending)"}

CONSTRAINTS & RULES:
1. Preserve all deterministic facts faithfully. Never contradict the score, eligibility, or readiness status.
2. In "summary": Deliver a 2-3 sentence executive summary explaining why the candidate scored ${matchResult.matchScore}%.
3. In "strengths": Highlight the satisfied competencies and verified evidence proofs.
4. In "gaps": Clearly describe any missing mandatory competencies, proficiency gaps, or eligibility blockers.
5. In "recommended_next_action": Provide a single, highest-impact next step.
6. Return strictly valid JSON conforming to this structure:
{
  "summary": "string",
  "strengths": ["string"],
  "gaps": ["string"],
  "recommended_next_action": "string"
}`;

  const userPrompt = `DETERMINISTIC EVALUATION DETAILS:
Satisfied Competencies:
${satisfiedList || "None"}

Partial Competency Gaps:
${partialList || "None"}

Missing Competencies:
${missingList || "None"}

Evidence Proofs:
${matchResult.evidenceReasons.join("\n") || "No verified evidence proofs"}

Identified Blockers:
${matchResult.blockers.join("\n") || "None"}

Synthesize this evaluation into structured narrative feedback. Output strictly valid JSON.`;

  const rawInputForHash = JSON.stringify({
    oppId: opportunity.id,
    score: matchResult.matchScore,
    eligible: matchResult.eligibility.eligible,
    ready: matchResult.applicationReady,
    satisfied: matchResult.satisfiedSkills.map((s) => s.skill.id),
    missing: matchResult.missingSkills.map((s) => s.skill.id),
    evidenceCount: matchResult.evidenceReasons.length,
  });

  return executeAIAnalysis<AIMatchExplanationResult>({
    feature: "match_explanation",
    systemPrompt,
    userPrompt,
    schema: aiMatchExplanationResultSchema,
    rawInputForHash,
    userId,
  });
}

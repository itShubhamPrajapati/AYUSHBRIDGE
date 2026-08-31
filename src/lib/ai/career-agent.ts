import { createClient } from "@/lib/supabase/server";
import { executeAIAnalysis } from "./client";
import { careerAdvisorResultSchema, type CareerAdvisorResult } from "./schemas/career";
import type { SkillGenomeSnapshot, StudentSkillDetail } from "@/types/domain";

export interface CareerAdvisorInput {
  careerGoal?: string;
  targetRoleTitle?: string;
  genome: SkillGenomeSnapshot;
  recentAssessmentAvg?: number;
  userId?: string;
}

/**
 * AI Career Advisor Agent
 * Synthesizes student Skill Genome state, verified evidence, and career targets into structured guidance.
 * NEVER generates match scores, eligibility, or application readiness authority.
 */
export async function generateCareerAdviceWithAI(
  input: CareerAdvisorInput
): Promise<CareerAdvisorResult> {
  const supabase = await createClient();

  // Fetch active career roles
  const { data: roles } = await supabase
    .from("career_roles")
    .select("id, title, domain, description")
    .eq("is_active", true);

  const canonicalRolesList = (roles || [])
    .map((r) => `- [${r.id}] ${r.title} (${r.domain}): ${r.description}`)
    .join("\n");

  const demonstratedSkills = (input.genome.skills || [])
    .map(
      (s: StudentSkillDetail) =>
        `- Skill ID: ${s.skill_id} | Name: ${s.skill?.name || "Skill"} | Level: ${s.level} | Confidence: ${s.confidence_score}% | Evidence: ${s.evidence?.length || 0} verified proofs`
    )
    .join("\n");

  const systemPrompt = `You are the AYUSH SkillBridge AI Career Advisor.
Your role is to analyze a student's live Skill Genome and provide structured, actionable, and encouraging career development guidance.

AVAILABLE CANONICAL ROLES:
${canonicalRolesList}

CONSTRAINTS & RULES:
1. Ground all strengths and priority gaps strictly in the student's demonstrated competencies and the canonical taxonomy.
2. In "strengths": Reference specific skill_id UUIDs from the student's genome where level is advanced/expert or evidence is strong.
3. In "priority_gaps": Identify critical missing competencies or low-evidence areas needed for their career goal, with priority ("high", "medium", "low").
4. In "recommended_roles": Recommend 1 to 3 suitable canonical role_id UUIDs with compelling domain rationale.
5. In "recommended_actions": Provide concrete next steps (e.g. taking a specific skill assessment, submitting clinical logs for verification, exploring relevant fellowships).
6. DO NOT generate numerical match scores, fake eligibility pass/fail flags, or fake application readiness badges.
7. Return strictly valid JSON conforming to this structure:
{
  "summary": "string",
  "strengths": [
    {
      "skill_id": "UUID",
      "explanation": "string"
    }
  ],
  "priority_gaps": [
    {
      "skill_id": "UUID",
      "reason": "string",
      "priority": "high" | "medium" | "low"
    }
  ],
  "recommended_roles": [
    {
      "role_id": "UUID",
      "reason": "string"
    }
  ],
  "recommended_actions": [
    {
      "type": "assessment" | "evidence" | "practice" | "opportunity",
      "title": "string",
      "reason": "string"
    }
  ]
}`;

  const userPrompt = `STUDENT SKILL GENOME & GOALS:
- Primary Career Goal: ${input.careerGoal || "Ayurvedic Clinical Research & Drug Development"}
- Target Role Preference: ${input.targetRoleTitle || "Clinical Research Associate (Ayurveda)"}
- Standardized Assessment Performance: ${input.recentAssessmentAvg || 75}% average across completed evaluations
- Total Verified Evidence Proofs: ${input.genome.verified_evidence_count}

DEMONSTRATED COMPETENCIES:
${demonstratedSkills || "No skills recorded yet in candidate genome."}

Generate structured career guidance for this student. Output strictly valid JSON.`;

  const rawInputForHash = JSON.stringify({
    goal: input.careerGoal,
    target: input.targetRoleTitle,
    skills: input.genome.skills.map((s: StudentSkillDetail) => ({
      id: s.skill_id,
      lvl: s.level,
      conf: s.confidence_score,
    })),
    evidenceCount: input.genome.verified_evidence_count,
  });

  return executeAIAnalysis<CareerAdvisorResult>({
    feature: "career_advisor",
    systemPrompt,
    userPrompt,
    schema: careerAdvisorResultSchema,
    rawInputForHash,
    userId: input.userId,
  });
}

import { z } from "zod";
import { skillLevelSchema } from "@/lib/validation/skills";

export const resumeCandidateSkillSchema = z.object({
  canonical_skill_id: z.string().min(1, "Skill ID is required"),
  canonical_skill_name: z.string().min(1, "Skill name is required"),
  evidence_phrase: z.string().min(1, "Evidence phrase is required"),
  estimated_proficiency: skillLevelSchema,
  confidence: z.number().int().min(0).max(100).default(50),
});

export const resumeSuggestedRoleSchema = z.object({
  role_id: z.string().min(1, "Role ID is required"),
  role_title: z.string().min(1, "Role title is required"),
  reason: z.string().min(1, "Reason is required"),
});

export const resumeAnalysisResultSchema = z.object({
  candidate_skills: z.array(resumeCandidateSkillSchema).default([]),
  suggested_roles: z.array(resumeSuggestedRoleSchema).default([]),
  experience_summary: z.string().default(""),
  project_summaries: z.array(z.string()).default([]),
  certification_summaries: z.array(z.string()).default([]),
  unmapped_terms: z.array(z.string()).default([]),
});

export type ResumeCandidateSkill = z.infer<typeof resumeCandidateSkillSchema>;
export type ResumeSuggestedRole = z.infer<typeof resumeSuggestedRoleSchema>;
export type ResumeAnalysisResult = z.infer<typeof resumeAnalysisResultSchema>;

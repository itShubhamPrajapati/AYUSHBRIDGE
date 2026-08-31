import { z } from "zod";
import { skillLevelSchema } from "@/lib/validation/skills";

export const proficiencySignalSchema = z.enum([
  "basic",
  "exposure",
  "intermediate",
  "strong",
  "unknown",
]);

export type ProficiencySignal = z.infer<typeof proficiencySignalSchema>;

export const candidateSnapshotSchema = z.object({
  name: z.string().nullable().default(null),
  headline: z.string().nullable().default(null),
  location: z.string().nullable().default(null),
  email: z.string().nullable().default(null),
  phone: z.string().nullable().default(null),
});

export type CandidateSnapshot = z.infer<typeof candidateSnapshotSchema>;

export const resumeEducationItemSchema = z.object({
  degree: z.string().min(1),
  institution: z.string().nullable().default(null),
  duration: z.string().nullable().default(null),
  fieldOfStudy: z.string().nullable().default(null),
});

export type ResumeEducationItem = z.infer<typeof resumeEducationItemSchema>;

export const resumeExperienceItemSchema = z.object({
  title: z.string().min(1),
  organization: z.string().nullable().default(null),
  duration: z.string().nullable().default(null),
  highlights: z.array(z.string()).default([]),
});

export type ResumeExperienceItem = z.infer<typeof resumeExperienceItemSchema>;

export const resumeProjectItemSchema = z.object({
  title: z.string().min(1),
  summary: z.string().default(""),
});

export type ResumeProjectItem = z.infer<typeof resumeProjectItemSchema>;

export const resumeSkillSignalItemSchema = z.object({
  canonicalSkillId: z.string().optional(),
  skillName: z.string().min(1),
  category: z.string().default("General AYUSH"),
  proficiencySignal: proficiencySignalSchema.default("basic"),
  evidenceSnippets: z.array(z.string()).default([]),
  source: z.literal("resume").default("resume"),
});

export type ResumeSkillSignalItem = z.infer<typeof resumeSkillSignalItemSchema>;

export const resumeSuggestedRoleSchema = z.object({
  roleId: z.string().optional(),
  roleTitle: z.string().min(1),
  reason: z.string().min(1),
});

export type ResumeSuggestedRole = z.infer<typeof resumeSuggestedRoleSchema>;

export const resumeScoreBreakdownSchema = z.object({
  education: z.number().min(0).max(20).default(0),
  experience: z.number().min(0).max(20).default(0),
  skillSpecificity: z.number().min(0).max(20).default(0),
  projects: z.number().min(0).max(15).default(0),
  certifications: z.number().min(0).max(10).default(0),
  careerClarity: z.number().min(0).max(5).default(0),
  softSkills: z.number().min(0).max(5).default(0),
  presentation: z.number().min(0).max(5).default(0),
});

export type ResumeScoreBreakdown = z.infer<typeof resumeScoreBreakdownSchema>;

// Backward-compatible schemas for existing AI responses
export const resumeCandidateSkillSchema = z.object({
  canonical_skill_id: z.string().min(1, "Skill ID is required"),
  canonical_skill_name: z.string().min(1, "Skill name is required"),
  evidence_phrase: z.string().min(1, "Evidence phrase is required"),
  estimated_proficiency: skillLevelSchema,
  confidence: z.number().int().min(0).max(100).default(50),
});

export type ResumeCandidateSkill = z.infer<typeof resumeCandidateSkillSchema>;

export const rawAISuggestedRoleSchema = z.object({
  role_id: z.string().min(1, "Role ID is required"),
  role_title: z.string().min(1, "Role title is required"),
  reason: z.string().min(1, "Reason is required"),
});

export type RawAISuggestedRole = z.infer<typeof rawAISuggestedRoleSchema>;

export const rawAIResumeAnalysisResultSchema = z.object({
  candidate: candidateSnapshotSchema.optional(),
  candidate_skills: z.array(resumeCandidateSkillSchema).default([]),
  suggested_roles: z.array(rawAISuggestedRoleSchema).default([]),
  education: z.array(resumeEducationItemSchema).optional(),
  experience: z.array(resumeExperienceItemSchema).optional(),
  projects: z.array(resumeProjectItemSchema).optional(),
  experience_summary: z.string().default(""),
  project_summaries: z.array(z.string()).default([]),
  certification_summaries: z.array(z.string()).default([]),
  unmapped_terms: z.array(z.string()).default([]),
  soft_skills: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  career_interests: z.array(z.string()).optional(),
  strengths: z.array(z.string()).optional(),
  resume_gaps: z.array(z.string()).optional(),
  recommendations: z.array(z.string()).optional(),
});

export type RawAIResumeAnalysisResult = z.infer<typeof rawAIResumeAnalysisResultSchema>;

/**
 * Authoritative Unified Resume Intelligence Contract (SIH 26044)
 */
export const resumeIntelligenceResultSchema = z.object({
  source: z.enum(["ai", "deterministic_fallback"]).default("deterministic_fallback"),
  providerName: z.string().default("Deterministic Resume Analyzer"),
  candidate: candidateSnapshotSchema.default({}),
  education: z.array(resumeEducationItemSchema).default([]),
  experience: z.array(resumeExperienceItemSchema).default([]),
  projects: z.array(resumeProjectItemSchema).default([]),
  certifications: z.array(z.string()).default([]),
  skills: z.array(resumeSkillSignalItemSchema).default([]),
  unmappedSkills: z.array(z.string()).default([]),
  softSkills: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  careerInterests: z.array(z.string()).default([]),
  suggestedRoles: z.array(resumeSuggestedRoleSchema).default([]),
  strengths: z.array(z.string()).default([]),
  resumeGaps: z.array(z.string()).default([]),
  recommendations: z.array(z.string()).default([]),
  resumeProfileScore: z.number().int().min(0).max(100).default(0),
  scoreBreakdown: resumeScoreBreakdownSchema.default({}),
  disclaimer: z.string().default(
    "This score reflects information present in the resume. It does not verify professional competency."
  ),
  // Backward compatibility properties
  candidate_skills: z.array(resumeCandidateSkillSchema).optional().default([]),
  suggested_roles: z.array(rawAISuggestedRoleSchema).optional().default([]),
  experience_summary: z.string().optional().default(""),
  project_summaries: z.array(z.string()).optional().default([]),
  certification_summaries: z.array(z.string()).optional().default([]),
  unmapped_terms: z.array(z.string()).optional().default([]),
});

export type ResumeIntelligenceResult = z.infer<typeof resumeIntelligenceResultSchema>;

// Alias for legacy imports
export type ResumeAnalysisResult = ResumeIntelligenceResult;
export const resumeAnalysisResultSchema = resumeIntelligenceResultSchema;

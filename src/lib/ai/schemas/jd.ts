import { z } from "zod";
import { skillLevelSchema } from "@/lib/validation/skills";
import { workModeSchema } from "@/lib/validation/opportunity";

export const jdRequiredSkillSchema = z.object({
  skill_id: z.string().min(1, "Skill ID is required"),
  skill_name: z.string().min(1, "Skill name is required"),
  minimum_level: skillLevelSchema,
  importance: z.number().int().min(1).max(100).default(50),
  is_mandatory: z.boolean().default(false),
});

export const jdEligibilitySuggestionSchema = z.object({
  suggested_degrees: z.array(z.string()).default([]),
  minimum_cgpa: z.number().min(0).max(10).nullable().default(null),
  allowed_work_modes: z.array(workModeSchema).default([]),
});

export const jdAnalysisResultSchema = z.object({
  suggested_role: z.object({
    role_id: z.string().nullable().default(null),
    role_title: z.string().default(""),
    rationale: z.string().default(""),
  }),
  suggested_title: z.string().default(""),
  domain: z.string().default(""),
  required_skills: z.array(jdRequiredSkillSchema).default([]),
  optional_skills: z.array(jdRequiredSkillSchema).default([]),
  competency_descriptions: z.string().default(""),
  eligibility_suggestions: jdEligibilitySuggestionSchema.default({
    suggested_degrees: [],
    minimum_cgpa: null,
    allowed_work_modes: [],
  }),
  unmapped_terms: z.array(z.string()).default([]),
});

export type JDRequiredSkill = z.infer<typeof jdRequiredSkillSchema>;
export type JDEligibilitySuggestion = z.infer<typeof jdEligibilitySuggestionSchema>;
export type JDAnalysisResult = z.infer<typeof jdAnalysisResultSchema>;

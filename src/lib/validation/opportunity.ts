import { z } from "zod";

export const opportunityTypeSchema = z.enum([
  "internship",
  "apprenticeship",
  "entry_level_job",
  "project",
  "mentorship",
  "workshop",
]);

export const opportunityStatusSchema = z.enum([
  "draft",
  "published",
  "closed",
  "archived",
]);

export const workModeSchema = z.enum(["remote", "on_site", "hybrid"]);

export const skillLevelSchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

export const opportunitySkillItemSchema = z.object({
  skill_id: z.string().uuid("Invalid skill ID"),
  importance: z.number().int().min(1).max(100).default(50),
  is_mandatory: z.boolean().default(false),
  minimum_level: skillLevelSchema.default("beginner"),
});

export const opportunityEligibilitySchema = z.object({
  minimum_cgpa: z
    .number()
    .min(0, "CGPA must be at least 0.0")
    .max(10.0, "CGPA cannot exceed 10.0")
    .nullable()
    .optional(),
  allowed_degrees: z.array(z.string().min(1)).default([]),
  graduation_year_min: z
    .number()
    .int()
    .min(2000)
    .max(2040)
    .nullable()
    .optional(),
  graduation_year_max: z
    .number()
    .int()
    .min(2000)
    .max(2040)
    .nullable()
    .optional(),
  allowed_work_modes: z.array(workModeSchema).default([]),
  location_requirement: z.string().max(200).nullable().optional(),
  requires_verified_profile: z.boolean().default(true),
});

export const createOpportunitySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200, "Title too long"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(5000, "Description too long"),
  opportunity_type: opportunityTypeSchema.default("internship"),
  domain: z.string().min(2, "Domain must be at least 2 characters").max(100),
  location: z.string().min(2, "Location is required").max(100),
  work_mode: workModeSchema.default("on_site"),
  duration: z.string().min(1, "Duration is required").max(50),
  stipend: z.string().max(100).nullable().optional(),
  application_email: z
    .string()
    .email("Invalid email address")
    .nullable()
    .optional()
    .or(z.literal("")),
  application_url: z
    .string()
    .url("Invalid URL format")
    .nullable()
    .optional()
    .or(z.literal("")),
  deadline: z.string().datetime({ offset: true }).nullable().optional().or(z.literal("")),
  skills: z
    .array(opportunitySkillItemSchema)
    .min(1, "At least one skill must be attached to the opportunity"),
  eligibility: opportunityEligibilitySchema.optional(),
});

export const updateOpportunitySchema = createOpportunitySchema.partial();

export const opportunityFilterSchema = z.object({
  query: z.string().optional(),
  type: opportunityTypeSchema.optional(),
  domain: z.string().optional(),
  work_mode: workModeSchema.optional(),
  location: z.string().optional(),
  eligible_only: z.boolean().optional(),
  sort_by: z.enum(["best_match", "deadline", "newest"]).default("best_match"),
});

export type CreateOpportunityInput = z.infer<typeof createOpportunitySchema>;
export type UpdateOpportunityInput = z.infer<typeof updateOpportunitySchema>;
export type OpportunityFilterInput = z.infer<typeof opportunityFilterSchema>;

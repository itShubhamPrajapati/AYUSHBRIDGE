import { z } from "zod";

export const appRoleSchema = z.enum([
  "student",
  "industry",
  "faculty",
  "institution",
  "admin",
]);

export const skillTypeSchema = z.enum([
  "core_domain",
  "clinical",
  "technical",
  "research",
  "soft_skill",
  "regulatory",
]);

export const skillLevelSchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

export const evidenceTypeSchema = z.enum([
  "assessment",
  "project",
  "certificate",
  "challenge",
  "interview",
  "mentor",
]);

export const verificationStatusSchema = z.enum([
  "pending",
  "verified",
  "rejected",
]);

export const institutionTypeSchema = z.enum([
  "ayurveda_college",
  "yoga_institute",
  "unani_college",
  "siddha_college",
  "homoeopathy_college",
  "university",
  "research_center",
]);

// ------------------------------------------------------------------------------
// Entity Schemas
// ------------------------------------------------------------------------------

export const institutionSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Institution name is required"),
  short_name: z.string().trim().nullable().optional(),
  type: institutionTypeSchema.default("university"),
  location: z.string().trim().min(1, "Location is required"),
  website_url: z.string().url("Must be a valid URL").nullable().optional(),
  is_verified: z.boolean().default(false),
});

export const departmentSchema = z.object({
  id: z.string().uuid().optional(),
  institution_id: z.string().uuid("Invalid institution ID"),
  name: z.string().trim().min(1, "Department name is required"),
  code: z.string().trim().min(1, "Department code is required"),
});

export const profileSchema = z.object({
  id: z.string().uuid().optional(),
  auth_user_id: z.string().uuid("Invalid Auth User UUID"),
  role: appRoleSchema.default("student"),
  full_name: z.string().trim().min(1, "Full name is required"),
  avatar_url: z.string().url().nullable().optional(),
  phone: z.string().trim().nullable().optional(),
  bio: z.string().trim().nullable().optional(),
  institution_id: z.string().uuid().nullable().optional(),
  department_id: z.string().uuid().nullable().optional(),
  is_active: z.boolean().default(true),
});

export const skillCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Category name is required"),
  slug: z.string().trim().min(1, "Category slug is required"),
  description: z.string().trim().nullable().optional(),
});

export const skillSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid("Invalid category ID"),
  name: z.string().trim().min(1, "Skill name is required"),
  slug: z.string().trim().min(1, "Skill slug is required"),
  description: z.string().trim().nullable().optional(),
  skill_type: skillTypeSchema.default("core_domain"),
  aliases: z.array(z.string()).default([]),
  is_active: z.boolean().default(true),
});

export const careerRoleSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Career role name is required"),
  slug: z.string().trim().min(1, "Career role slug is required"),
  description: z.string().trim().nullable().optional(),
  domain: z.string().trim().default("AYUSH"),
  is_active: z.boolean().default(true),
});

export const roleSkillSchema = z.object({
  id: z.string().uuid().optional(),
  role_id: z.string().uuid("Invalid role ID"),
  skill_id: z.string().uuid("Invalid skill ID"),
  importance: z.number().int().min(1, "Importance must be at least 1").max(100, "Importance cannot exceed 100"),
  is_mandatory: z.boolean().default(false),
  minimum_level: skillLevelSchema.default("intermediate"),
});

export const studentSkillSchema = z.object({
  id: z.string().uuid().optional(),
  student_id: z.string().uuid("Invalid student ID"),
  skill_id: z.string().uuid("Invalid skill ID"),
  level: skillLevelSchema.default("beginner"),
  confidence_score: z.number().int().min(0, "Confidence score must be >= 0").max(100, "Confidence score must be <= 100"),
  freshness_score: z.number().int().min(0).max(100).default(100),
  industry_relevance_score: z.number().int().min(0).max(100).default(50),
  self_declared: z.boolean().default(true),
});

export const skillEvidenceSchema = z.object({
  id: z.string().uuid().optional(),
  student_id: z.string().uuid("Invalid student ID"),
  skill_id: z.string().uuid("Invalid skill ID"),
  evidence_type: evidenceTypeSchema,
  title: z.string().trim().min(1, "Evidence title is required"),
  description: z.string().trim().nullable().optional(),
  source_reference: z.string().trim().nullable().optional(),
  verification_status: verificationStatusSchema.default("pending"),
  confidence_score: z.number().int().min(0).max(100).default(50),
  evidence_date: z.string().datetime().or(z.date()).optional(),
  metadata: z.record(z.unknown()).default({}),
});

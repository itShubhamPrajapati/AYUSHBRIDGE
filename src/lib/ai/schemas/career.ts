import { z } from "zod";

export const careerStrengthSchema = z.object({
  skill_id: z.string().min(1, "Skill ID is required"),
  explanation: z.string().min(1, "Explanation is required"),
});

export const careerGapSchema = z.object({
  skill_id: z.string().min(1, "Skill ID is required"),
  reason: z.string().min(1, "Reason is required"),
  priority: z.enum(["high", "medium", "low"]),
});

export const careerRecommendedRoleSchema = z.object({
  role_id: z.string().min(1, "Role ID is required"),
  reason: z.string().min(1, "Reason is required"),
});

export const careerRecommendedActionSchema = z.object({
  type: z.enum(["assessment", "evidence", "practice", "opportunity"]),
  title: z.string().min(1, "Title is required"),
  reason: z.string().min(1, "Reason is required"),
});

export const careerAdvisorResultSchema = z.object({
  summary: z.string().min(1, "Summary is required"),
  strengths: z.array(careerStrengthSchema).default([]),
  priority_gaps: z.array(careerGapSchema).default([]),
  recommended_roles: z.array(careerRecommendedRoleSchema).default([]),
  recommended_actions: z.array(careerRecommendedActionSchema).default([]),
});

export type CareerStrength = z.infer<typeof careerStrengthSchema>;
export type CareerGap = z.infer<typeof careerGapSchema>;
export type CareerRecommendedRole = z.infer<typeof careerRecommendedRoleSchema>;
export type CareerRecommendedAction = z.infer<typeof careerRecommendedActionSchema>;
export type CareerAdvisorResult = z.infer<typeof careerAdvisorResultSchema>;

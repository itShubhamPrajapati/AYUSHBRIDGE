import { z } from "zod";

export const skillLevelSchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

export const skillTypeSchema = z.enum([
  "clinical",
  "technical",
  "research",
  "regulatory",
  "interpersonal",
]);

export type SkillLevelInput = z.infer<typeof skillLevelSchema>;
export type SkillTypeInput = z.infer<typeof skillTypeSchema>;

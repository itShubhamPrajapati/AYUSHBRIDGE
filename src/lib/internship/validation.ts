import { z } from "zod";

/**
 * Zod validation schemas for Phase O Internship Lifecycle
 */

export const assignMentorSchema = z.object({
  participationId: z.string().uuid("Invalid participation ID"),
  mentorProfileId: z.string().uuid("Invalid mentor profile ID"),
});

export const createMilestoneSchema = z.object({
  participationId: z.string().uuid("Invalid participation ID"),
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().max(1000).optional(),
  sequence: z.number().int().min(1).default(1),
  weight: z.number().int().min(1, "Weight must be at least 1").max(10).default(1),
  targetDate: z.string().optional(),
});

export const updateMilestoneProgressSchema = z.object({
  milestoneId: z.string().uuid("Invalid milestone ID"),
  status: z.enum(["pending", "in_progress", "completed", "blocked"]),
  progressPercent: z.number().int().min(0).max(100).optional(),
  studentNotes: z.string().max(2000).optional(),
});

export const submitMentorFeedbackSchema = z.object({
  participationId: z.string().uuid("Invalid participation ID"),
  milestoneId: z.string().uuid("Invalid milestone ID").optional().nullable(),
  reviewPeriod: z.string().min(2, "Review period required (e.g. Month 1, Mid-term)"),
  technicalScore: z.number().int().min(0).max(100),
  professionalismScore: z.number().int().min(0).max(100),
  communicationScore: z.number().int().min(0).max(100),
  disciplineScore: z.number().int().min(0).max(100),
  problemSolvingScore: z.number().int().min(0).max(100),
  overallScore: z.number().int().min(0).max(100).optional(),
  feedback: z.string().min(10, "Feedback must be at least 10 characters").max(3000),
  strengths: z.array(z.string()).default([]),
  improvementAreas: z.array(z.string()).default([]),
});

export const completeInternshipSchema = z.object({
  participationId: z.string().uuid("Invalid participation ID"),
  finalScore: z.number().min(0).max(100),
  outcome: z.enum(["passed", "distinction", "incomplete"]),
  finalFeedback: z.string().min(10, "Final evaluation notes required").max(3000),
});

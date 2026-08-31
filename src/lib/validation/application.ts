import { z } from "zod";
import type { ApplicationStatus } from "@/types/domain";

export const applicationStatusSchema = z.enum([
  "saved",
  "initiated",
  "applied",
  "screening",
  "shortlisted",
  "interview",
  "selected",
  "rejected",
  "withdrawn",
  "completed",
]);

export const applicationSourceRouteSchema = z.enum([
  "email",
  "url",
  "direct",
  "manual",
]);

/**
 * Strict Application Lifecycle Transition Matrix (Phase H Policy)
 */
export const ALLOWED_APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  saved: ["initiated", "applied", "withdrawn"],
  initiated: ["applied", "withdrawn"],
  applied: ["screening", "shortlisted", "interview", "selected", "rejected", "withdrawn"],
  screening: ["shortlisted", "interview", "selected", "rejected", "withdrawn"],
  shortlisted: ["interview", "selected", "rejected", "withdrawn"],
  interview: ["selected", "rejected", "withdrawn"],
  selected: ["completed", "withdrawn"],
  rejected: [], // Terminal negative
  withdrawn: ["saved"], // Can be re-saved if student wishes to re-track
  completed: [], // Terminal positive
};

export function isValidApplicationTransition(
  currentStatus: ApplicationStatus,
  targetStatus: ApplicationStatus
): boolean {
  if (currentStatus === targetStatus) return true;
  const allowed = ALLOWED_APPLICATION_TRANSITIONS[currentStatus];
  return allowed ? allowed.includes(targetStatus) : false;
}

export const saveOpportunitySchema = z.object({
  opportunityId: z.string().uuid("Invalid opportunity ID"),
});

export const initiateApplicationSchema = z.object({
  opportunityId: z.string().uuid("Invalid opportunity ID"),
});

export const markAppliedSchema = z.object({
  opportunityId: z.string().uuid("Invalid opportunity ID").optional(),
  applicationId: z.string().uuid("Invalid application ID").optional(),
  studentNotes: z.string().max(2000, "Notes cannot exceed 2000 characters").optional(),
});

export const updateApplicationStatusSchema = z.object({
  applicationId: z.string().uuid("Invalid application ID"),
  newStatus: applicationStatusSchema,
  studentNotes: z.string().max(2000, "Notes cannot exceed 2000 characters").optional(),
});

export const updateStudentNotesSchema = z.object({
  applicationId: z.string().uuid("Invalid application ID"),
  studentNotes: z.string().max(2000, "Notes cannot exceed 2000 characters"),
});

export const recruiterReviewApplicationSchema = z.object({
  applicationId: z.string().uuid("Invalid application ID"),
  nextStatus: applicationStatusSchema,
  recruiterNote: z.string().max(2000, "Notes cannot exceed 2000 characters").optional().nullable(),
  placementOutcome: z.string().max(500, "Outcome description cannot exceed 500 characters").optional().nullable(),
});

export const recruiterFilterSchema = z.object({
  status: applicationStatusSchema.optional(),
  minMatch: z.number().min(0).max(100).optional(),
  maxMatch: z.number().min(0).max(100).optional(),
  isEligibleOnly: z.boolean().optional(),
  mandatoryMetOnly: z.boolean().optional(),
  academicProgram: z.string().optional(),
  sortBy: z.enum(["match", "date", "skills", "score"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  query: z.string().max(100).optional(),
});

export const ALLOWED_RECRUITER_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  saved: [], // Candidate must apply first
  initiated: [], // Candidate must apply first
  applied: ["screening", "shortlisted", "interview", "selected", "rejected"],
  screening: ["shortlisted", "interview", "selected", "rejected"],
  shortlisted: ["interview", "selected", "rejected"],
  interview: ["selected", "rejected"],
  selected: ["completed", "rejected"],
  rejected: [], // Terminal
  withdrawn: [], // Terminal for recruiter
  completed: [], // Terminal
};

export function isValidRecruiterTransition(
  currentStatus: ApplicationStatus,
  targetStatus: ApplicationStatus
): boolean {
  if (currentStatus === targetStatus) return true;
  const allowed = ALLOWED_RECRUITER_TRANSITIONS[currentStatus];
  return allowed ? allowed.includes(targetStatus) : false;
}

export const withdrawApplicationSchema = z.object({
  applicationId: z.string().uuid("Invalid application ID"),
});

export type SaveOpportunityInput = z.infer<typeof saveOpportunitySchema>;
export type InitiateApplicationInput = z.infer<typeof initiateApplicationSchema>;
export type MarkAppliedInput = z.infer<typeof markAppliedSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
export type UpdateStudentNotesInput = z.infer<typeof updateStudentNotesSchema>;
export type RecruiterReviewApplicationInput = z.infer<typeof recruiterReviewApplicationSchema>;
export type RecruiterFilterInput = z.infer<typeof recruiterFilterSchema>;
export type WithdrawApplicationInput = z.infer<typeof withdrawApplicationSchema>;

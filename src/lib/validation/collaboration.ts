import { z } from "zod";

export const CollaborationTypeSchema = z.enum([
  "faculty_internship",
  "industrial_training",
  "fdp",
  "consultancy",
  "research_collaboration",
  "mentorship",
  "workshop",
  "guest_lecture",
  "innovation_challenge",
  "live_industry_project",
]);

export const CollaborationDeliveryModeSchema = z.enum(["online", "on_site", "hybrid"]);

export const CollaborationStatusSchema = z.enum([
  "draft",
  "published",
  "closed",
  "completed",
  "cancelled",
]);

export const FacultyApplicationStatusSchema = z.enum([
  "interested",
  "applied",
  "under_review",
  "shortlisted",
  "accepted",
  "rejected",
  "withdrawn",
  "completed",
]);

export const ParticipationStatusSchema = z.enum([
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);

export const CollaborationSkillItemSchema = z.object({
  skill_id: z.string().uuid("Invalid canonical skill ID"),
  minimum_level: z.enum(["beginner", "intermediate", "advanced", "expert"]).default("intermediate"),
  importance: z.number().int().min(1).max(5).default(3),
  is_primary: z.boolean().default(false),
});

export const CreateCollaborationOpportunitySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  description: z.string().min(20, "Description must be at least 20 characters").max(4000),
  collaboration_type: CollaborationTypeSchema,
  domain: z.string().min(3, "Domain is required"),
  delivery_mode: CollaborationDeliveryModeSchema.default("online"),
  duration: z.string().min(2, "Duration is required (e.g. '4 Weeks')"),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  registration_deadline: z.string().optional().nullable(),
  capacity: z.number().int().min(1).max(200).default(10),
  eligibility_description: z.string().optional().nullable(),
  required_qualification: z.string().optional().nullable(),
  required_department: z.string().optional().nullable(),
  min_experience_years: z.number().int().min(0).max(40).default(0),
  skills: z.array(CollaborationSkillItemSchema).default([]),
});

export const ApplyFacultyCollaborationSchema = z.object({
  opportunity_id: z.string().uuid("Invalid opportunity ID"),
  cover_note: z.string().max(2000).optional().nullable(),
  experience_years: z.number().int().min(0).max(50).optional().nullable(),
  specialization: z.string().max(100).optional().nullable(),
});

export const ReviewFacultyApplicationSchema = z.object({
  application_id: z.string().uuid("Invalid application ID"),
  status: z.enum(["under_review", "shortlisted", "accepted", "rejected"]),
  organizer_notes: z.string().max(1000).optional().nullable(),
});

export const WithdrawFacultyApplicationSchema = z.object({
  application_id: z.string().uuid("Invalid application ID"),
});

export const RecordCollaborationParticipationSchema = z.object({
  application_id: z.string().uuid("Invalid application ID"),
  participation_status: ParticipationStatusSchema,
  outcome: z.string().min(5, "Outcome description required").max(2000),
  outcome_reference: z.string().max(100).optional().nullable(),
  organizer_notes: z.string().max(1000).optional().nullable(),
});

export const CollaborationFilterSchema = z.object({
  domain: z.string().optional(),
  collaboration_type: CollaborationTypeSchema.optional(),
  status: CollaborationStatusSchema.optional(),
  search: z.string().optional(),
});

export type CreateCollaborationOpportunityInput = z.infer<typeof CreateCollaborationOpportunitySchema>;
export type ApplyFacultyCollaborationInput = z.infer<typeof ApplyFacultyCollaborationSchema>;
export type ReviewFacultyApplicationInput = z.infer<typeof ReviewFacultyApplicationSchema>;
export type WithdrawFacultyApplicationInput = z.infer<typeof WithdrawFacultyApplicationSchema>;
export type RecordCollaborationParticipationInput = z.infer<typeof RecordCollaborationParticipationSchema>;
export type CollaborationFilterInput = z.infer<typeof CollaborationFilterSchema>;

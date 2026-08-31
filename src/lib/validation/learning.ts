import { z } from "zod";

export const ProgramTypeSchema = z.enum(["training", "certification", "workshop", "mentorship"]);
export const ProgramStatusSchema = z.enum(["draft", "published", "closed", "completed", "cancelled"]);
export const ProgramDeliveryModeSchema = z.enum(["online", "on_site", "hybrid"]);
export const EnrollmentStatusSchema = z.enum(["enrolled", "in_progress", "completed", "cancelled", "withdrawn"]);
export const EvidenceVerificationStatusSchema = z.enum(["pending", "verified", "rejected"]);
export const SkillLevelSchema = z.enum(["beginner", "intermediate", "advanced", "expert"]);

export const LearningProgramSkillInputSchema = z.object({
  skill_id: z.string().uuid("Invalid canonical skill ID"),
  target_level: SkillLevelSchema,
  importance: z.number().int().min(1).max(5).default(1),
  is_primary: z.boolean().default(true),
  learning_outcome: z.string().max(500).optional().nullable(),
});

export const CreateLearningProgramSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().min(10, "Description must be at least 10 characters").max(3000),
  program_type: ProgramTypeSchema,
  domain: z.string().min(2).max(100),
  delivery_mode: ProgramDeliveryModeSchema.default("online"),
  duration: z.string().min(1).max(100),
  start_date: z.string().datetime().optional().nullable(),
  end_date: z.string().datetime().optional().nullable(),
  registration_deadline: z.string().datetime().optional().nullable(),
  capacity: z.number().int().positive().default(50),
  certificate_available: z.boolean().default(true),
  skills: z.array(LearningProgramSkillInputSchema).min(1, "Must map at least one canonical skill"),
});

export const UpdateLearningProgramSchema = CreateLearningProgramSchema.partial().extend({
  id: z.string().uuid(),
  status: ProgramStatusSchema.optional(),
  is_published: z.boolean().optional(),
});

export const EnrollProgramSchema = z.object({
  program_id: z.string().uuid("Invalid program ID"),
  student_notes: z.string().max(1000).optional().nullable(),
});

export const UpdateEnrollmentProgressSchema = z.object({
  enrollment_id: z.string().uuid("Invalid enrollment ID"),
  progress_percent: z.number().int().min(0).max(100),
  student_notes: z.string().max(1000).optional().nullable(),
});

export const CompleteEnrollmentSchema = z.object({
  enrollment_id: z.string().uuid("Invalid enrollment ID"),
  certificate_url: z.string().url().optional().nullable(),
  certificate_reference: z.string().max(100).optional().nullable(),
  student_notes: z.string().max(1000).optional().nullable(),
});

export const RequestEvidenceVerificationSchema = z.object({
  enrollment_id: z.string().uuid("Invalid enrollment ID"),
  requested_skill_id: z.string().uuid("Invalid skill ID"),
  completion_reference: z.string().min(3, "Must provide proof reference or credential ID").max(200),
});

export const ReviewEvidenceRequestSchema = z.object({
  request_id: z.string().uuid("Invalid request ID"),
  verification_status: z.enum(["verified", "rejected"]),
  review_notes: z.string().max(1000).optional().nullable(),
});

export const LearningProgramFilterSchema = z.object({
  domain: z.string().optional(),
  program_type: ProgramTypeSchema.optional(),
  delivery_mode: ProgramDeliveryModeSchema.optional(),
  status: ProgramStatusSchema.optional(),
  search: z.string().optional(),
});

export type CreateLearningProgramInput = z.infer<typeof CreateLearningProgramSchema>;
export type UpdateLearningProgramInput = z.infer<typeof UpdateLearningProgramSchema>;
export type EnrollProgramInput = z.infer<typeof EnrollProgramSchema>;
export type UpdateEnrollmentProgressInput = z.infer<typeof UpdateEnrollmentProgressSchema>;
export type CompleteEnrollmentInput = z.infer<typeof CompleteEnrollmentSchema>;
export type RequestEvidenceVerificationInput = z.infer<typeof RequestEvidenceVerificationSchema>;
export type ReviewEvidenceRequestInput = z.infer<typeof ReviewEvidenceRequestSchema>;
export type LearningProgramFilterInput = z.infer<typeof LearningProgramFilterSchema>;

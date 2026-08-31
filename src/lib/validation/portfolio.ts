import { z } from "zod";

export const AchievementTypeSchema = z.enum([
  "award",
  "competition",
  "publication",
  "presentation",
  "innovation",
  "volunteering",
  "other",
]);

export const DocumentTypeSchema = z.enum([
  "resume",
  "certificate",
  "internship_report",
  "academic_record",
  "project_report",
  "other",
]);

export const ProjectVerificationStatusSchema = z.enum([
  "unverified",
  "pending",
  "verified",
  "rejected",
]);

export const CreateStudentProjectSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  description: z.string().min(10, "Description must be at least 10 characters").max(3000),
  domain: z.string().min(2, "Domain is required").max(100),
  role: z.string().min(2, "Role is required").max(100),
  organization_name: z.string().max(150).optional().nullable(),
  project_url: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
});

export const UpdateStudentProjectSchema = CreateStudentProjectSchema.partial().extend({
  id: z.string().uuid("Invalid project ID"),
});

export const CreateStudentAchievementSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  description: z.string().min(10, "Description must be at least 10 characters").max(3000),
  achievement_type: AchievementTypeSchema,
  issuer: z.string().min(2, "Issuer is required").max(150),
  achievement_date: z.string().optional().nullable(),
  reference_url: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
});

export const UploadStudentDocumentSchema = z.object({
  document_type: DocumentTypeSchema,
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  file_name: z.string().min(1, "File name required").max(255),
  storage_path: z.string().min(5, "Storage path required"),
  mime_type: z.enum([
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
    "text/plain",
  ]),
  file_size: z.number().int().min(1).max(10485760, "File size exceeds 10MB limit"),
});

export const UpdatePortfolioSettingsSchema = z.object({
  is_public: z.boolean().optional(),
  show_cgpa: z.boolean().optional(),
  show_contact: z.boolean().optional(),
  show_assessments: z.boolean().optional(),
  show_projects: z.boolean().optional(),
  show_achievements: z.boolean().optional(),
  show_certifications: z.boolean().optional(),
});

export type CreateStudentProjectInput = z.infer<typeof CreateStudentProjectSchema>;
export type UpdateStudentProjectInput = z.infer<typeof UpdateStudentProjectSchema>;
export type CreateStudentAchievementInput = z.infer<typeof CreateStudentAchievementSchema>;
export type UploadStudentDocumentInput = z.infer<typeof UploadStudentDocumentSchema>;
export type UpdatePortfolioSettingsInput = z.infer<typeof UpdatePortfolioSettingsSchema>;

import { z } from "zod";
import { appRoleSchema } from "./database";

export const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    email: z.string().trim().email("Please provide a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password is required"),
    role: appRoleSchema.refine((val) => val !== "admin", {
      message: "Admin accounts cannot be self-registered",
    }),
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  phone: z.string().trim().optional().or(z.literal("")),
  bio: z.string().trim().max(500, "Bio cannot exceed 500 characters").optional().or(z.literal("")),
  institutionId: z.string().uuid("Please select a valid institution").optional().or(z.literal("")).or(z.literal("none")),
  departmentId: z.string().uuid("Please select a valid department").optional().or(z.literal("")).or(z.literal("none")),
  organizationName: z.string().trim().optional().or(z.literal("")),
  designation: z.string().trim().optional().or(z.literal("")),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  phone: z.string().trim().optional().or(z.literal("")),
  bio: z.string().trim().max(500, "Bio cannot exceed 500 characters").optional().or(z.literal("")),
  avatarUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

import { describe, it, expect } from "vitest";
import {
  loginSchema,
  signupSchema,
  onboardingSchema,
  profileUpdateSchema,
} from "@/lib/validation/auth";

describe("Auth & Onboarding Validation Schemas", () => {
  describe("Login Schema", () => {
    it("validates correct login credentials", () => {
      const valid = {
        email: "student@aiia.gov.in",
        password: "Password@123",
      };
      const res = loginSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it("rejects invalid email formats", () => {
      const invalid = {
        email: "not-an-email",
        password: "Password@123",
      };
      const res = loginSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });

    it("rejects short passwords under 6 characters", () => {
      const invalid = {
        email: "student@aiia.gov.in",
        password: "123",
      };
      const res = loginSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });
  });

  describe("Signup Schema", () => {
    const validSignup = {
      email: "recruiter@ayushcompany.com",
      password: "StrongPassword123",
      confirmPassword: "StrongPassword123",
      role: "industry",
      fullName: "Dr. R. K. Nair",
    };

    it("validates correct registration details", () => {
      const res = signupSchema.safeParse(validSignup);
      expect(res.success).toBe(true);
    });

    it("rejects mismatched confirm password", () => {
      const res = signupSchema.safeParse({
        ...validSignup,
        confirmPassword: "DifferentPassword123",
      });
      expect(res.success).toBe(false);
    });

    it("prevents self-registration with admin role", () => {
      const res = signupSchema.safeParse({
        ...validSignup,
        role: "admin",
      });
      expect(res.success).toBe(false);
    });

    it("rejects single character full name", () => {
      const res = signupSchema.safeParse({
        ...validSignup,
        fullName: "A",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("Onboarding Schema", () => {
    it("validates complete onboarding payload", () => {
      const valid = {
        fullName: "Aryan Varma",
        phone: "+91 9876543210",
        bio: "Specializing in clinical Panchakarma protocols.",
        institutionId: "44444444-0000-0000-0000-000000000001",
        departmentId: "55555555-0000-0000-0000-000000000001",
      };
      const res = onboardingSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it("validates onboarding with 'none' or empty institutionId for independent scholars", () => {
      const independent = {
        fullName: "Dr. Priya Patel",
        phone: "+91 9876543210",
        bio: "Independent holistic practitioner.",
        institutionId: "none",
        departmentId: "none",
      };
      const res = onboardingSchema.safeParse(independent);
      expect(res.success).toBe(true);
    });

    it("rejects bio exceeding 500 characters", () => {
      const longBio = "A".repeat(501);
      const res = onboardingSchema.safeParse({
        fullName: "Aryan Varma",
        bio: longBio,
      });
      expect(res.success).toBe(false);
    });
  });

  describe("Profile Update Schema", () => {
    it("validates profile updates with avatar URL", () => {
      const valid = {
        fullName: "Aryan Varma",
        phone: "+91 9876543210",
        bio: "Updated clinical researcher bio.",
        avatarUrl: "https://images.example.com/avatar.jpg",
      };
      const res = profileUpdateSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it("rejects invalid avatar URL format", () => {
      const invalid = {
        fullName: "Aryan Varma",
        avatarUrl: "not-a-valid-url",
      };
      const res = profileUpdateSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });
  });
});

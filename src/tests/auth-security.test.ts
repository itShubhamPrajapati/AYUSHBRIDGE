import { describe, it, expect } from "vitest";
import { profileUpdateSchema, onboardingSchema, signupSchema } from "@/lib/validation/auth";
import { getRoleHome } from "@/lib/auth/authorization";
import type { AppRole } from "@/types/database.types";

describe("Auth & Role Security Hardening Suite", () => {
  describe("Role Immutability & Profile Update Boundary", () => {
    it("profileUpdateSchema permits updating only safe profile fields", () => {
      const valid = {
        fullName: "Dr. Aarti Sharma",
        phone: "+91 9876543210",
        bio: "Senior Researcher in Dravyaguna pharmacology.",
        avatarUrl: "https://example.com/avatar.png",
      };
      const result = profileUpdateSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("profileUpdateSchema strips/ignores any role elevation attempts", () => {
      const maliciousPayload = {
        fullName: "Student Hacker",
        role: "admin",
        is_active: true,
        auth_user_id: "00000000-0000-0000-0000-000000000000",
      };
      const result = profileUpdateSchema.safeParse(maliciousPayload);
      expect(result.success).toBe(true);
      // The parsed data must NOT contain role, is_active, or auth_user_id
      const data = result.data as Record<string, unknown>;
      expect(data["role"]).toBeUndefined();
      expect(data["is_active"]).toBeUndefined();
      expect(data["auth_user_id"]).toBeUndefined();
    });

    it("onboardingSchema strips/ignores any role modification attempts", () => {
      const payload = {
        fullName: "New Scholar",
        institutionId: "44444444-0000-0000-0000-000000000001",
        departmentId: "55555555-0000-0000-0000-000000000001",
        role: "admin",
        is_active: false,
      };
      const result = onboardingSchema.safeParse(payload);
      expect(result.success).toBe(true);
      const data = result.data as Record<string, unknown>;
      expect(data["role"]).toBeUndefined();
      expect(data["is_active"]).toBeUndefined();
    });

    it("signupSchema forbids self-registration with admin role", () => {
      const adminSignup = {
        email: "admin-attempt@example.com",
        password: "SecurePassword123",
        confirmPassword: "SecurePassword123",
        role: "admin",
        fullName: "Unauthorized Admin",
      };
      const result = signupSchema.safeParse(adminSignup);
      expect(result.success).toBe(false);
    });
  });

  describe("Server-Authoritative Role Routing", () => {
    const roles: AppRole[] = ["student", "industry", "faculty", "institution", "admin"];

    it.each(roles)("correctly resolves authoritative home for role %s", (role) => {
      const path = getRoleHome(role);
      expect(path).toBe(`/dashboard/${role}`);
    });

    it("isolates student from admin dashboard path", () => {
      const studentHome = getRoleHome("student");
      const adminHome = getRoleHome("admin");
      expect(studentHome).not.toBe(adminHome);
      expect(studentHome).toBe("/dashboard/student");
      expect(adminHome).toBe("/dashboard/admin");
    });
  });
});

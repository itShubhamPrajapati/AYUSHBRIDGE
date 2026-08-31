import { describe, it, expect } from "vitest";
import {
  appRoleSchema,
  skillLevelSchema,
  evidenceTypeSchema,
  verificationStatusSchema,
  studentSkillSchema,
  roleSkillSchema,
  skillEvidenceSchema,
  profileSchema,
  institutionSchema,
  departmentSchema,
  skillCategorySchema,
  skillSchema,
  careerRoleSchema,
} from "@/lib/validation/database";

describe("Database Domain Validation & Invariants", () => {
  describe("AppRole Enums", () => {
    it("accepts all valid application roles", () => {
      const validRoles = ["student", "industry", "faculty", "institution", "admin"];
      validRoles.forEach((role) => {
        expect(appRoleSchema.safeParse(role).success).toBe(true);
      });
    });

    it("rejects unauthorized or arbitrary roles", () => {
      const invalidRoles = ["superadmin", "guest", "recruiter", "teacher", ""];
      invalidRoles.forEach((role) => {
        expect(appRoleSchema.safeParse(role).success).toBe(false);
      });
    });
  });

  describe("SkillLevel Enums", () => {
    it("accepts valid skill levels", () => {
      const validLevels = ["beginner", "intermediate", "advanced", "expert"];
      validLevels.forEach((level) => {
        expect(skillLevelSchema.safeParse(level).success).toBe(true);
      });
    });

    it("rejects arbitrary skill levels", () => {
      const invalidLevels = ["novice", "master", "grandmaster", "10"];
      invalidLevels.forEach((level) => {
        expect(skillLevelSchema.safeParse(level).success).toBe(false);
      });
    });
  });

  describe("EvidenceType & VerificationStatus Enums", () => {
    it("accepts all valid evidence types", () => {
      const validTypes = ["assessment", "project", "certificate", "challenge", "interview", "mentor"];
      validTypes.forEach((type) => {
        expect(evidenceTypeSchema.safeParse(type).success).toBe(true);
      });
    });

    it("accepts all valid verification statuses", () => {
      const validStatuses = ["pending", "verified", "rejected"];
      validStatuses.forEach((status) => {
        expect(verificationStatusSchema.safeParse(status).success).toBe(true);
      });
    });
  });

  describe("StudentSkill Constraints", () => {
    const validStudentSkill = {
      student_id: "123e4567-e89b-12d3-a456-426614174000",
      skill_id: "223e4567-e89b-12d3-a456-426614174000",
      level: "intermediate",
      confidence_score: 85,
      freshness_score: 90,
      industry_relevance_score: 80,
      self_declared: false,
    };

    it("validates a compliant student skill record", () => {
      const result = studentSkillSchema.safeParse(validStudentSkill);
      expect(result.success).toBe(true);
    });

    it("rejects confidence score < 0 or > 100", () => {
      expect(
        studentSkillSchema.safeParse({ ...validStudentSkill, confidence_score: -5 }).success
      ).toBe(false);
      expect(
        studentSkillSchema.safeParse({ ...validStudentSkill, confidence_score: 101 }).success
      ).toBe(false);
    });

    it("rejects invalid UUIDs", () => {
      expect(
        studentSkillSchema.safeParse({ ...validStudentSkill, student_id: "not-a-uuid" }).success
      ).toBe(false);
    });
  });

  describe("RoleSkill Constraints", () => {
    const validRoleSkill = {
      role_id: "333e4567-e89b-12d3-a456-426614174000",
      skill_id: "223e4567-e89b-12d3-a456-426614174000",
      importance: 90,
      is_mandatory: true,
      minimum_level: "advanced",
    };

    it("validates compliant role_skill record", () => {
      expect(roleSkillSchema.safeParse(validRoleSkill).success).toBe(true);
    });

    it("rejects importance outside 1-100 range", () => {
      expect(roleSkillSchema.safeParse({ ...validRoleSkill, importance: 0 }).success).toBe(false);
      expect(roleSkillSchema.safeParse({ ...validRoleSkill, importance: 105 }).success).toBe(false);
    });
  });

  describe("SkillEvidence Constraints", () => {
    const validEvidence = {
      student_id: "123e4567-e89b-12d3-a456-426614174000",
      skill_id: "223e4567-e89b-12d3-a456-426614174000",
      evidence_type: "challenge",
      title: "Panchakarma Protocol Case Study",
      description: "Documented observational clinical trial case study.",
      verification_status: "pending",
      confidence_score: 80,
    };

    it("validates compliant evidence submission", () => {
      expect(skillEvidenceSchema.safeParse(validEvidence).success).toBe(true);
    });

    it("rejects empty or whitespace title", () => {
      expect(skillEvidenceSchema.safeParse({ ...validEvidence, title: "   " }).success).toBe(false);
    });
  });

  describe("Profile & Organization Entity Constraints", () => {
    it("validates a compliant profile", () => {
      const profile = {
        auth_user_id: "123e4567-e89b-12d3-a456-426614174000",
        full_name: "Dr. Ananya Sharma",
        role: "faculty",
        institution_id: "444e4567-e89b-12d3-a456-426614174000",
      };
      expect(profileSchema.safeParse(profile).success).toBe(true);
    });

    it("rejects profile with empty full_name", () => {
      const profile = {
        auth_user_id: "123e4567-e89b-12d3-a456-426614174000",
        full_name: "  ",
      };
      expect(profileSchema.safeParse(profile).success).toBe(false);
    });

    it("validates institution and department schemas", () => {
      const institution = {
        name: "National Institute of Ayurveda",
        type: "ayurveda_college",
        location: "Jaipur, Rajasthan",
        website_url: "https://nia.nic.in",
        is_verified: true,
      };
      expect(institutionSchema.safeParse(institution).success).toBe(true);

      const department = {
        institution_id: "444e4567-e89b-12d3-a456-426614174000",
        name: "Panchakarma",
        code: "NIA-PK",
      };
      expect(departmentSchema.safeParse(department).success).toBe(true);
    });

    it("validates taxonomy categories, skills, and career roles", () => {
      const category = {
        name: "Clinical Diagnostics",
        slug: "clinical-diagnostics",
      };
      expect(skillCategorySchema.safeParse(category).success).toBe(true);

      const skill = {
        category_id: "111e4567-e89b-12d3-a456-426614174000",
        name: "Nadi Pariksha",
        slug: "nadi-pariksha",
        skill_type: "clinical",
        aliases: ["Pulse diagnosis"],
      };
      expect(skillSchema.safeParse(skill).success).toBe(true);

      const careerRole = {
        name: "Clinical Research Intern",
        slug: "clinical-research-intern",
        domain: "AYUSH Research",
      };
      expect(careerRoleSchema.safeParse(careerRole).success).toBe(true);
    });
  });
});

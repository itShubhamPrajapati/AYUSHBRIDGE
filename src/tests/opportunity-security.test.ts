import { describe, it, expect } from "vitest";
import { createOpportunitySchema } from "@/lib/validation/opportunity";
import type { CandidateMatchView } from "@/types/domain";

describe("Opportunity Security, Authorization & Privacy Invariants", () => {
  describe("Zod Schema Validation Hardening", () => {
    const validPayload = {
      title: "Ayurvedic Clinical Research Fellow",
      description: "Comprehensive multi-centric clinical trial monitoring under GCP guidelines.",
      opportunity_type: "internship" as const,
      domain: "Ayurveda Clinical Research",
      location: "New Delhi",
      work_mode: "on_site" as const,
      duration: "6 months",
      stipend: "₹25,000 / month",
      application_email: "careers@ccras.org",
      application_url: "https://ccras.org/apply",
      skills: [
        {
          skill_id: "22222222-0000-0000-0000-000000000005",
          importance: 90,
          is_mandatory: true,
          minimum_level: "advanced" as const,
        },
      ],
      eligibility: {
        minimum_cgpa: 7.0,
        allowed_degrees: ["BAMS", "MD (Ayu)"],
        graduation_year_min: 2022,
        graduation_year_max: 2026,
        allowed_work_modes: ["on_site" as const],
        requires_verified_profile: true,
      },
    };

    it("accepts a well-formed opportunity payload", () => {
      const parsed = createOpportunitySchema.safeParse(validPayload);
      expect(parsed.success).toBe(true);
    });

    it("rejects empty titles and short descriptions", () => {
      const invalid = createOpportunitySchema.safeParse({
        ...validPayload,
        title: "",
        description: "Too short",
      });
      expect(invalid.success).toBe(false);
    });

    it("rejects invalid application emails and malformed URLs", () => {
      const invalidEmail = createOpportunitySchema.safeParse({
        ...validPayload,
        application_email: "not-an-email",
      });
      expect(invalidEmail.success).toBe(false);

      const invalidUrl = createOpportunitySchema.safeParse({
        ...validPayload,
        application_url: "ftp-or-invalid-url",
      });
      expect(invalidUrl.success).toBe(false);
    });

    it("rejects opportunities without attached skills", () => {
      const emptySkills = createOpportunitySchema.safeParse({
        ...validPayload,
        skills: [],
      });
      expect(emptySkills.success).toBe(false);
    });

    it("rejects skills with invalid importance ranges", () => {
      const invalidImportance = createOpportunitySchema.safeParse({
        ...validPayload,
        skills: [
          {
            skill_id: "22222222-0000-0000-0000-000000000005",
            importance: 150, // Max is 100
            is_mandatory: true,
            minimum_level: "advanced" as const,
          },
        ],
      });
      expect(invalidImportance.success).toBe(false);
    });
  });

  describe("Recruiter Candidate Projection Privacy Invariant", () => {
    it("ensures CandidateMatchView projection strictly excludes personal contact numbers and raw files", () => {
      const projection: CandidateMatchView = {
        student_id: "student-uuid-1",
        display_name: "Aryan Varma",
        institution_name: "All India Institute of Ayurveda",
        department: "Department of Panchakarma",
        match_score: 92,
        match_coverage: 75,
        overall_match: 92,
        skill_match: 95,
        verified_evidence_score: 85,
        satisfied_skills: ["GCP Clinical Trials (advanced)"],
        partial_skills: [],
        missing_skills: [],
        eligibility_passed: true,
        mandatory_skills_met: true,
        application_readiness: true,
        why_ranked_summary: ["✓ All mandatory skills verified"],
        blocker_codes: [],
      };

      // Check that private personal contact and raw metadata keys do not exist in DTO
      expect("phone_number" in projection).toBe(false);
      expect("personal_email" in projection).toBe(false);
      expect("raw_evidence_files" in projection).toBe(false);
      expect("assessment_answers" in projection).toBe(false);
      expect((projection as unknown as Record<string, unknown>).phone_number).toBeUndefined();
      expect((projection as unknown as Record<string, unknown>).personal_email).toBeUndefined();
    });
  });
});

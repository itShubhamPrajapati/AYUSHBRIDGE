import { describe, it, expect } from "vitest";
import { resumeAnalysisResultSchema } from "@/lib/ai/schemas/resume";
import { jdAnalysisResultSchema } from "@/lib/ai/schemas/jd";
import { careerAdvisorResultSchema } from "@/lib/ai/schemas/career";
import { aiMatchExplanationResultSchema } from "@/lib/ai/schemas/match-explanation";

describe("AI Structured Output Zod Schemas Validation", () => {
  describe("resumeAnalysisResultSchema", () => {
    it("validates well-formed resume analysis output", () => {
      const validPayload = {
        candidate_skills: [
          {
            canonical_skill_id: "22222222-0000-0000-0000-000000000005",
            canonical_skill_name: "AYUSH Clinical Trial Protocol Design (GCP)",
            evidence_phrase: "Led protocol drafting for 120-patient clinical trial under GCP",
            estimated_proficiency: "advanced",
            confidence: 90,
          },
        ],
        suggested_roles: [
          {
            role_id: "33333333-0000-0000-0000-000000000001",
            role_title: "Clinical Research Associate (Ayurveda)",
            reason: "Strong GCP trial drafting background",
          },
        ],
        experience_summary: "3 years clinical trial management",
        project_summaries: ["Phase II clinical trial on Ashwagandha formulation"],
        certification_summaries: ["Good Clinical Practice (GCP) Certified"],
        unmapped_terms: ["Machine Learning in Genomics"],
      };

      const result = resumeAnalysisResultSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it("rejects invalid proficiency level in candidate skills", () => {
      const invalidPayload = {
        candidate_skills: [
          {
            canonical_skill_id: "22222222-0000-0000-0000-000000000005",
            canonical_skill_name: "AYUSH Clinical Trial Protocol Design (GCP)",
            evidence_phrase: "Led protocol drafting",
            estimated_proficiency: "master_ninja", // Invalid level
            confidence: 90,
          },
        ],
      };

      const result = resumeAnalysisResultSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });
  });

  describe("jdAnalysisResultSchema", () => {
    it("validates structured job description output", () => {
      const validPayload = {
        suggested_role: {
          role_id: "33333333-0000-0000-0000-000000000001",
          role_title: "Ayurvedic Clinical Research Associate",
          rationale: "Requires GCP trial protocol design and ASU pharmacovigilance",
        },
        suggested_title: "Junior Clinical Research Associate",
        domain: "Ayurveda Clinical Research",
        required_skills: [
          {
            skill_id: "22222222-0000-0000-0000-000000000005",
            skill_name: "AYUSH Clinical Trial Protocol Design (GCP)",
            minimum_level: "intermediate",
            importance: 85,
            is_mandatory: true,
          },
        ],
        optional_skills: [],
        competency_descriptions: "Candidate will oversee trial site documentation",
        eligibility_suggestions: {
          suggested_degrees: ["BAMS", "MD (Ayu)"],
          minimum_cgpa: 7.0,
          allowed_work_modes: ["on_site"],
        },
        unmapped_terms: [],
      };

      const result = jdAnalysisResultSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });
  });

  describe("careerAdvisorResultSchema", () => {
    it("validates structured career advisor guidance", () => {
      const validPayload = {
        summary: "Candidate exhibits strong foundational proficiency in clinical research.",
        strengths: [
          {
            skill_id: "22222222-0000-0000-0000-000000000005",
            explanation: "Advanced GCP trial protocol design demonstrated with verified evidence.",
          },
        ],
        priority_gaps: [
          {
            skill_id: "22222222-0000-0000-0000-000000000008",
            reason: "ASU Pharmacovigilance is required for target research roles.",
            priority: "high",
          },
        ],
        recommended_roles: [
          {
            role_id: "33333333-0000-0000-0000-000000000001",
            reason: "Matches clinical trial monitoring strengths.",
          },
        ],
        recommended_actions: [
          {
            type: "assessment",
            title: "Take ASU Pharmacovigilance Assessment",
            reason: "Establish verified proficiency to satisfy role mandatory criteria.",
          },
        ],
      };

      const result = careerAdvisorResultSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });
  });

  describe("aiMatchExplanationResultSchema", () => {
    it("validates AI match explanation synthesis", () => {
      const validPayload = {
        summary: "You are strongly aligned with this role with 88% overall compatibility.",
        strengths: [
          "Demonstrated advanced GCP protocol design",
          "Backed by 2 verified evidence proofs",
        ],
        gaps: ["ASU Pharmacovigilance level is intermediate vs required advanced"],
        recommended_next_action: "Take the advanced ASU Pharmacovigilance assessment",
      };

      const result = aiMatchExplanationResultSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });
  });
});

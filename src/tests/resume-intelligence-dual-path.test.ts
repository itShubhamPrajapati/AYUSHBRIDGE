import { describe, it, expect, vi } from "vitest";
import {
  analyzeResumeDeterministically,
  calculateResumeProfileScore,
} from "@/lib/ai/deterministic-resume-analyzer";
import { analyzeResumeWithAI } from "@/lib/ai/resume-agent";
import { CANONICAL_SKILLS, CANONICAL_CAREER_ROLES } from "@/lib/assessment/canonical-data";
import { executeAIAnalysis } from "@/lib/ai/client";
import { AIError } from "@/lib/ai/errors";

vi.mock("@/lib/ai/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/ai/client")>("@/lib/ai/client");
  return {
    ...actual,
    executeAIAnalysis: vi.fn(),
  };
});

describe("Dual-Path Resume Intelligence & Deterministic Fallback Engine (SIH 26044)", () => {
  const samplePriyaResumeText = `
Priya Sharma
BAMS Graduate / Aspiring Ayurvedic Healthcare Professional
Location: Nagpur, Maharashtra
Email: priya.sharma@example.com
Phone: +91 9876543210

Education:
Bachelor of Ayurvedic Medicine and Surgery (BAMS)
2021–2026

Experience:
Clinical Intern – Ayurvedic Hospital
January 2026 – June 2026
- Assisted doctors during consultations
- Basic patient assessments
- Observed Panchakarma procedures
- Maintained patient records
- Clinical documentation
- Health awareness activities

Project:
Study on the Role of Ayurveda in Lifestyle Management

Skills:
Patient Assessment
Prakriti Analysis
Basic Nadi Pariksha
Patient Documentation
Basic Panchakarma Knowledge
Dravyaguna Basics
Herbal Medicine
Ayurvedic Diet Principles
Rasashastra Fundamentals
Literature Review
Basic Research Methodology
Data Collection
MS Word
Excel
PowerPoint

Certifications / Workshops:
Introduction to Panchakarma
Basics of Clinical Research
Ayurvedic Nutrition Workshop
Medical Documentation Training

Soft Skills:
Communication
Patient Interaction
Teamwork
Time Management
Adaptability
Problem Solving

Languages:
Hindi
English
Marathi
`;

  describe("1. Grounded Deterministic Resume Analysis on Real Sample Resume", () => {
    it("extracts candidate snapshot with high precision", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.candidate.name).toBe("Priya Sharma");
      expect(result.candidate.headline).toContain("BAMS Graduate");
      expect(result.candidate.location).toContain("Nagpur");
      expect(result.candidate.email).toBe("priya.sharma@example.com");
    });

    it("extracts accredited education and duration correctly", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.education.length).toBeGreaterThanOrEqual(1);
      const bams = result.education.find((e) => e.degree.includes("BAMS"));
      expect(bams).toBeDefined();
      expect(bams?.degree).toContain("Bachelor of Ayurvedic Medicine and Surgery");
      expect(bams?.duration).toBe("2021–2026");
    });

    it("extracts clinical internship and experience highlights", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.experience.length).toBeGreaterThanOrEqual(1);
      const exp = result.experience[0];
      expect(exp?.title).toBe("Clinical Intern");
      expect(exp?.organization).toContain("Ayurvedic Hospital");
      expect(exp?.duration).toContain("January 2026 – June 2026");
      expect(exp?.highlights.length).toBeGreaterThanOrEqual(3);
    });

    it("extracts research project details", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.projects.length).toBeGreaterThanOrEqual(1);
      expect(result.projects[0]?.title).toContain("Lifestyle Management");
    });

    it("maps resume skills to canonical AYUSH taxonomy with conservative signals", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.skills.length).toBeGreaterThanOrEqual(4);

      // Verify canonical Panchakarma mapping
      const panchakarma = result.skills.find((s) => s.skillName.includes("Panchakarma"));
      expect(panchakarma).toBeDefined();
      expect(panchakarma?.proficiencySignal).toBe("exposure");

      // Verify canonical Nadi Pariksha mapping
      const nadiPariksha = result.skills.find((s) => s.skillName.includes("Nadi Pariksha"));
      expect(nadiPariksha).toBeDefined();
      expect(nadiPariksha?.proficiencySignal).toBe("basic");

      // Verify canonical Dravyaguna mapping
      const dravyaguna = result.skills.find((s) => s.skillName.includes("Dravyaguna"));
      expect(dravyaguna).toBeDefined();

      // Verify Unmapped Tools
      expect(result.unmappedSkills).toContain("MS Word");
      expect(result.unmappedSkills).toContain("Excel");
      expect(result.unmappedSkills).toContain("PowerPoint");
    });

    it("extracts certifications, soft skills, and languages without hallucination", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.certifications).toContain("Introduction to Panchakarma");
      expect(result.certifications).toContain("Basics of Clinical Research");
      expect(result.certifications).toContain("Ayurvedic Nutrition Workshop");
      expect(result.certifications).toContain("Medical Documentation Training");

      expect(result.languages).toContain("Hindi");
      expect(result.languages).toContain("English");
      expect(result.languages).toContain("Marathi");

      expect(result.softSkills).toContain("Communication");
      expect(result.softSkills).toContain("Patient Interaction");
      expect(result.softSkills).toContain("Teamwork");
    });

    it("strictly forbids invented facts not present in resume", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      // Must not invent peer-reviewed journal papers
      expect(result.strengths.some((s) => s.includes("peer-reviewed"))).toBe(false);
      // Must identify missing publications in gaps
      expect(result.resumeGaps.some((g) => g.includes("publication"))).toBe(true);
    });

    it("calculates exact deterministic Resume Profile Score (89/100) exactly matching component sum", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      // Invariant: totalScore === sum(componentScores)
      const reconstructedSum =
        result.scoreBreakdown.education +
        result.scoreBreakdown.experience +
        result.scoreBreakdown.skillSpecificity +
        result.scoreBreakdown.projects +
        result.scoreBreakdown.certifications +
        result.scoreBreakdown.careerClarity +
        result.scoreBreakdown.softSkills +
        result.scoreBreakdown.presentation;

      expect(result.resumeProfileScore).toBe(reconstructedSum);
      expect(result.resumeProfileScore).toBe(89);
      expect(result.resumeProfileScore).toBeGreaterThanOrEqual(0);
      expect(result.resumeProfileScore).toBeLessThanOrEqual(100);

      expect(result.scoreBreakdown.education).toBe(16);
      expect(result.scoreBreakdown.experience).toBe(16);
      expect(result.scoreBreakdown.skillSpecificity).toBe(20);
      expect(result.scoreBreakdown.projects).toBe(12);
      expect(result.scoreBreakdown.certifications).toBe(10);
      expect(result.scoreBreakdown.careerClarity).toBe(5);
      expect(result.scoreBreakdown.softSkills).toBe(5);
      expect(result.scoreBreakdown.presentation).toBe(5);
    });

    it("generates honest resume gaps and recommendations", () => {
      const result = analyzeResumeDeterministically(
        samplePriyaResumeText,
        CANONICAL_SKILLS,
        CANONICAL_CAREER_ROLES
      );

      expect(result.resumeGaps.length).toBeGreaterThanOrEqual(1);
      expect(result.recommendations.length).toBeGreaterThanOrEqual(3);
      expect(result.disclaimer).toContain("does not verify professional competency");
    });
  });

  describe("2. Resume Profile Score Formula Determinism & Boundary Invariants", () => {
    it("reconstructs totalScore from components across edge case scenarios", () => {
      const edgeCases = [
        {
          hasDegree: false,
          hasInstitution: false,
          hasEducationDates: false,
          experienceCount: 0,
          hasExperienceHighlights: false,
          matchedCanonicalSkillsCount: 0,
          projectsCount: 0,
          certificationsCount: 0,
          hasCareerHeadlineOrObjective: false,
          softSkillsCount: 0,
          hasContactInfo: false,
        },
        {
          hasDegree: true,
          hasInstitution: true,
          hasEducationDates: true,
          experienceCount: 1,
          hasExperienceHighlights: true,
          matchedCanonicalSkillsCount: 4,
          projectsCount: 1,
          certificationsCount: 2,
          hasCareerHeadlineOrObjective: true,
          softSkillsCount: 2,
          hasContactInfo: true,
        },
      ];

      for (const edge of edgeCases) {
        const { totalScore, breakdown } = calculateResumeProfileScore(edge);
        const sum =
          breakdown.education +
          breakdown.experience +
          breakdown.skillSpecificity +
          breakdown.projects +
          breakdown.certifications +
          breakdown.careerClarity +
          breakdown.softSkills +
          breakdown.presentation;

        expect(totalScore).toBe(sum);
        expect(totalScore).toBeGreaterThanOrEqual(0);
        expect(totalScore).toBeLessThanOrEqual(100);
      }
    });

    it("returns zero / minimal score for completely empty or unformatted input", () => {
      const emptyResult = calculateResumeProfileScore({
        hasDegree: false,
        hasInstitution: false,
        hasEducationDates: false,
        experienceCount: 0,
        hasExperienceHighlights: false,
        matchedCanonicalSkillsCount: 0,
        projectsCount: 0,
        certificationsCount: 0,
        hasCareerHeadlineOrObjective: false,
        softSkillsCount: 0,
        hasContactInfo: false,
      });

      expect(emptyResult.totalScore).toBe(2); // minimal baseline for missing contact
    });

    it("calculates partial score when only education and contact are provided", () => {
      const partialResult = calculateResumeProfileScore({
        hasDegree: true,
        hasInstitution: true,
        hasEducationDates: true,
        experienceCount: 0,
        hasExperienceHighlights: false,
        matchedCanonicalSkillsCount: 0,
        projectsCount: 0,
        certificationsCount: 0,
        hasCareerHeadlineOrObjective: false,
        softSkillsCount: 0,
        hasContactInfo: true,
      });

      // 20 (education) + 5 (contact) = 25
      expect(partialResult.totalScore).toBe(25);
    });

    it("never exceeds 100 points maximum limit", () => {
      const maxResult = calculateResumeProfileScore({
        hasDegree: true,
        hasInstitution: true,
        hasEducationDates: true,
        experienceCount: 5,
        hasExperienceHighlights: true,
        matchedCanonicalSkillsCount: 20,
        projectsCount: 10,
        certificationsCount: 10,
        hasCareerHeadlineOrObjective: true,
        softSkillsCount: 10,
        hasContactInfo: true,
      });

      expect(maxResult.totalScore).toBe(100);
    });
  });

  describe("3. Dual-Path Fallback Resilience & Failure Recovery", () => {
    it("handles AI 429 quota exhaustion by executing deterministic fallback", async () => {
      vi.mocked(executeAIAnalysis).mockRejectedValueOnce(
        new AIError("AI_RATE_LIMITED", "Resource exhausted. Quota limit reached.", 429)
      );

      const result = await analyzeResumeWithAI(samplePriyaResumeText, "test-student-id");

      expect(result).toBeDefined();
      expect(result.source).toBe("deterministic_fallback");
      expect(result.providerName).toBe("Deterministic Resume Analyzer");
      expect(result.candidate.name).toBe("Priya Sharma");
      expect(result.resumeProfileScore).toBe(89);
    });

    it("handles AI timeout by executing deterministic fallback", async () => {
      vi.mocked(executeAIAnalysis).mockRejectedValueOnce(
        new AIError("AI_TIMEOUT", "AI provider timed out after 30 seconds.", 504)
      );

      const result = await analyzeResumeWithAI(samplePriyaResumeText, "test-student-id");

      expect(result).toBeDefined();
      expect(result.source).toBe("deterministic_fallback");
      expect(result.providerName).toBe("Deterministic Resume Analyzer");
      expect(result.candidate.name).toBe("Priya Sharma");
      expect(result.resumeProfileScore).toBe(89);
    });

    it("handles AI malformed response by executing deterministic fallback", async () => {
      vi.mocked(executeAIAnalysis).mockRejectedValueOnce(
        new AIError("AI_INVALID_RESPONSE", "Invalid JSON received from AI", 500)
      );

      const result = await analyzeResumeWithAI(samplePriyaResumeText, "test-student-id");

      expect(result).toBeDefined();
      expect(result.source).toBe("deterministic_fallback");
      expect(result.providerName).toBe("Deterministic Resume Analyzer");
      expect(result.candidate.name).toBe("Priya Sharma");
      expect(result.resumeProfileScore).toBe(89);
    });
  });

  describe("4. Critical Authority & Independence Invariants", () => {
    it("ensures resume output is marked with advisory disclaimer and distinct from assessment score", () => {
      const result = analyzeResumeDeterministically(samplePriyaResumeText);

      expect(result.disclaimer).toBe(
        "This score reflects information present in the resume. It does not verify professional competency."
      );
      // All extracted skills must carry source: 'resume'
      result.skills.forEach((s) => {
        expect(s.source).toBe("resume");
      });
    });

    it("verifies skill signals use conservative taxonomy without overstating competency", () => {
      const result = analyzeResumeDeterministically(samplePriyaResumeText);

      for (const skill of result.skills) {
        expect(["basic", "exposure", "intermediate", "strong", "unknown"]).toContain(
          skill.proficiencySignal
        );
      }
    });
  });
});

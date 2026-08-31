import { describe, it, expect } from "vitest";
import { evaluateEligibility } from "@/lib/matching/eligibility";
import type { OpportunityEligibilityRules, StudentEligibilityProfile } from "@/types/domain";

describe("Deterministic Eligibility Engine", () => {
  const verifiedStudent: StudentEligibilityProfile = {
    student_id: "aaaaaaaa-0000-0000-0000-000000000001",
    degree: "BAMS",
    program: "Ayurvedic Medicine and Surgery",
    cgpa: 7.8,
    graduation_year: 2024,
    preferred_work_mode: "on_site",
    location: "Delhi NCR",
    is_verified: true,
    academic_verification_status: "verified",
  };

  const unverifiedStudent: StudentEligibilityProfile = {
    ...verifiedStudent,
    is_verified: false,
    academic_verification_status: "pending",
  };

  const baseRules: OpportunityEligibilityRules = {
    id: "rule-1",
    opportunity_id: "opp-1",
    minimum_cgpa: 7.0,
    allowed_degrees: ["BAMS", "MD (Ayu)", "B.Pharm (Ayu)"],
    graduation_year_min: 2022,
    graduation_year_max: 2026,
    allowed_work_modes: ["on_site", "hybrid"],
    location_requirement: "Delhi NCR",
    requires_verified_profile: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  it("passes eligibility when all academic, degree, and batch criteria are satisfied", () => {
    const result = evaluateEligibility(verifiedStudent, baseRules);

    expect(result.eligible).toBe(true);
    expect(result.blockers).toHaveLength(0);
    expect(result.passedRules.length).toBeGreaterThan(0);
  });

  it("fails eligibility with clear blocker when CGPA is below threshold", () => {
    const result = evaluateEligibility(
      { ...verifiedStudent, cgpa: 6.4 },
      baseRules
    );

    expect(result.eligible).toBe(false);
    expect(result.blockers.some((b) => b.includes("CGPA criteria not met"))).toBe(true);
  });

  it("fails eligibility when student degree is not in the allowed degrees list", () => {
    const result = evaluateEligibility(
      { ...verifiedStudent, degree: "B.Tech Computer Science" },
      baseRules
    );

    expect(result.eligible).toBe(false);
    expect(result.blockers.some((b) => b.includes("does not match required qualification"))).toBe(true);
  });

  it("fails eligibility when graduation batch is outside the allowed window", () => {
    const resultTooEarly = evaluateEligibility(
      { ...verifiedStudent, graduation_year: 2020 },
      baseRules
    );
    expect(resultTooEarly.eligible).toBe(false);
    expect(resultTooEarly.blockers.some((b) => b.includes("2022 or later"))).toBe(true);

    const resultTooLate = evaluateEligibility(
      { ...verifiedStudent, graduation_year: 2029 },
      baseRules
    );
    expect(resultTooLate.eligible).toBe(false);
    expect(resultTooLate.blockers.some((b) => b.includes("2026 or earlier"))).toBe(true);
  });

  it("fails eligibility when profile is unverified and rule requires verification", () => {
    const result = evaluateEligibility(unverifiedStudent, baseRules);

    expect(result.eligible).toBe(false);
    expect(result.blockers.some((b) => b.includes("Verified student profile badge required"))).toBe(true);
  });

  it("supports open eligibility when no rules are configured", () => {
    const result = evaluateEligibility(verifiedStudent, null);
    expect(result.eligible).toBe(true);
    expect(result.passedRules).toContain("Open Eligibility Criteria");
  });
});

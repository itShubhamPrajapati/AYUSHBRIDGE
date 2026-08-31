import { describe, it, expect } from "vitest";
import {
  calculateSkillLevel,
  calculateSkillConfidence,
  calculateSkillFreshness,
  calculateSkillGap,
} from "@/lib/assessment/skill-engine";
import type { StudentSkillDetail, RoleSkill, Skill } from "@/types/domain";

describe("Deterministic Skill Genome Mathematics", () => {
  describe("calculateSkillLevel (Score-to-Level Thresholds)", () => {
    it("maps 0-39 to beginner", () => {
      expect(calculateSkillLevel(0)).toBe("beginner");
      expect(calculateSkillLevel(25)).toBe("beginner");
      expect(calculateSkillLevel(39)).toBe("beginner");
    });

    it("maps 40-64 to intermediate", () => {
      expect(calculateSkillLevel(40)).toBe("intermediate");
      expect(calculateSkillLevel(50)).toBe("intermediate");
      expect(calculateSkillLevel(64)).toBe("intermediate");
    });

    it("maps 65-84 to advanced", () => {
      expect(calculateSkillLevel(65)).toBe("advanced");
      expect(calculateSkillLevel(75)).toBe("advanced");
      expect(calculateSkillLevel(84)).toBe("advanced");
    });

    it("maps 85-100 to expert", () => {
      expect(calculateSkillLevel(85)).toBe("expert");
      expect(calculateSkillLevel(95)).toBe("expert");
      expect(calculateSkillLevel(100)).toBe("expert");
    });

    it("clamps negative scores and scores above 100", () => {
      expect(calculateSkillLevel(-10)).toBe("beginner");
      expect(calculateSkillLevel(150)).toBe("expert");
    });
  });

  describe("calculateSkillConfidence", () => {
    it("returns 0 for no evidence", () => {
      expect(calculateSkillConfidence(0, [])).toBe(0);
    });

    it("calculates baseline confidence for 1 evidence item", () => {
      const conf = calculateSkillConfidence(1, [70]);
      expect(conf).toBeGreaterThanOrEqual(50);
      expect(conf).toBeLessThanOrEqual(70);
    });

    it("increases confidence with multiple consistent evidence records", () => {
      const conf1 = calculateSkillConfidence(1, [85]);
      const conf3 = calculateSkillConfidence(3, [85, 90, 85]);
      const conf5 = calculateSkillConfidence(5, [90, 92, 90, 95, 90]);

      expect(conf3).toBeGreaterThan(conf1);
      expect(conf5).toBeGreaterThan(conf3);
      expect(conf5).toBeGreaterThanOrEqual(85);
    });

    it("penalizes erratic/volatile score variance", () => {
      const consistent = calculateSkillConfidence(4, [80, 80, 82, 80]);
      const volatile = calculateSkillConfidence(4, [100, 20, 95, 25]);

      expect(consistent).toBeGreaterThan(volatile);
    });
  });

  describe("calculateSkillFreshness (Time-Decay)", () => {
    it("returns 100 for evidence within 30 days", () => {
      const recent = new Date();
      expect(calculateSkillFreshness(recent)).toBe(100);

      const days15Ago = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000);
      expect(calculateSkillFreshness(days15Ago)).toBe(100);
    });

    it("returns 90 for evidence between 31 and 90 days", () => {
      const days60Ago = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
      expect(calculateSkillFreshness(days60Ago)).toBe(90);
    });

    it("returns 75 for evidence between 91 and 180 days", () => {
      const days120Ago = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000);
      expect(calculateSkillFreshness(days120Ago)).toBe(75);
    });

    it("returns 60 for evidence between 181 and 365 days", () => {
      const days250Ago = new Date(Date.now() - 250 * 24 * 60 * 60 * 1000);
      expect(calculateSkillFreshness(days250Ago)).toBe(60);
    });

    it("returns 40 for evidence older than 365 days", () => {
      const days500Ago = new Date(Date.now() - 500 * 24 * 60 * 60 * 1000);
      expect(calculateSkillFreshness(days500Ago)).toBe(40);
    });
  });

  describe("calculateSkillGap", () => {
    const dummySkill1: Skill = {
      id: "skill-1",
      category_id: "cat-1",
      name: "Clinical Trial Protocol",
      slug: "clinical-trial-protocol",
      description: "Trial design",
      skill_type: "research",
      aliases: [],
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const dummySkill2: Skill = {
      id: "skill-2",
      category_id: "cat-1",
      name: "Panchakarma Administration",
      slug: "panchakarma-admin",
      description: "Panchakarma procedures",
      skill_type: "clinical",
      aliases: [],
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const dummySkill3: Skill = {
      id: "skill-3",
      category_id: "cat-1",
      name: "EHR Documentation",
      slug: "ehr-documentation",
      description: "Digital records",
      skill_type: "technical",
      aliases: [],
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const roleSkills: (RoleSkill & { skill: Skill })[] = [
      {
        id: "rs-1",
        role_id: "role-1",
        skill_id: "skill-1",
        importance: 90,
        is_mandatory: true,
        minimum_level: "intermediate",
        created_at: new Date().toISOString(),
        skill: dummySkill1,
      },
      {
        id: "rs-2",
        role_id: "role-1",
        skill_id: "skill-2",
        importance: 85,
        is_mandatory: true,
        minimum_level: "advanced",
        created_at: new Date().toISOString(),
        skill: dummySkill2,
      },
      {
        id: "rs-3",
        role_id: "role-1",
        skill_id: "skill-3",
        importance: 70,
        is_mandatory: false,
        minimum_level: "beginner",
        created_at: new Date().toISOString(),
        skill: dummySkill3,
      },
    ];

    it("evaluates met, partial, and missing statuses accurately", () => {
      const studentSkills: StudentSkillDetail[] = [
        // Skill 1: level intermediate (met) and confidence 75 (>= 50) -> MET
        {
          id: "ss-1",
          student_id: "student-1",
          skill_id: "skill-1",
          level: "intermediate",
          confidence_score: 75,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: { ...dummySkill1, category: { id: "cat-1", name: "Research", slug: "research", description: null, created_at: "", updated_at: "" } },
          evidence: [],
        },
        // Skill 2: level beginner (< advanced) -> PARTIAL
        {
          id: "ss-2",
          student_id: "student-1",
          skill_id: "skill-2",
          level: "beginner",
          confidence_score: 60,
          freshness_score: 100,
          industry_relevance_score: 50,
          self_declared: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          skill: { ...dummySkill2, category: { id: "cat-1", name: "Clinical", slug: "clinical", description: null, created_at: "", updated_at: "" } },
          evidence: [],
        },
        // Skill 3: missing in studentSkills -> MISSING
      ];

      const gaps = calculateSkillGap(studentSkills, roleSkills);

      expect(gaps).toHaveLength(3);
      expect(gaps[0]?.status).toBe("met");
      expect(gaps[1]?.status).toBe("partial");
      expect(gaps[2]?.status).toBe("missing");
    });
  });

  describe("Phase B Deterministic Evidence Aggregation & Manual Math Verification", () => {
    it("Empty Genome: 0 evidence records returns 0 confidence and truthful unassessed state", () => {
      const confidence = calculateSkillConfidence(0, []);
      expect(confidence).toBe(0);
    });

    it("Manual Formula Verification: 1 assessment attempt with 90% score", () => {
      // Input: 1 evidence item, score = 90%
      const evidenceCount = 1;
      const scores = [90];

      // Manual formula calculation:
      // countFactor = min(5, 1) * 8 = 8
      // scoreFactor = (90 / 100) * 45 = 40.5
      // baseExecutionCredit = 15
      // variancePenalty = 0 (only 1 item)
      // total = round(8 + 40.5 + 15 - 0) = round(63.5) = 64
      const calculatedConfidence = calculateSkillConfidence(evidenceCount, scores);
      expect(calculatedConfidence).toBe(64);

      // Level for 90% score:
      // clamped >= 85 -> "expert"
      const calculatedLevel = calculateSkillLevel(90);
      expect(calculatedLevel).toBe("expert");

      // Freshness for today:
      const calculatedFreshness = calculateSkillFreshness(new Date());
      expect(calculatedFreshness).toBe(100);
    });

    it("Multi-Evidence Aggregation: 2 attempts on same skill (80% and 90%)", () => {
      // 2 evidence items: [80, 90], avg = 85
      // countFactor = 2 * 8 = 16
      // scoreFactor = (85 / 100) * 45 = 38.25
      // baseExecutionCredit = 15
      // variance: diff from 85 is 5 -> stdDev = 5 (<= 20, penalty = 0)
      // total = round(16 + 38.25 + 15) = round(69.25) = 69
      const conf2 = calculateSkillConfidence(2, [80, 90]);
      expect(conf2).toBe(69);
      expect(conf2).toBeGreaterThan(64); // Increased confidence with 2nd evidence
    });
  });
});

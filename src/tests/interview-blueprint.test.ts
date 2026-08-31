import { describe, it, expect } from "vitest";
import { generateInterviewBlueprint } from "@/lib/interview/interview-policy";
import type {
  CareerRole,
  OpportunityWithSkills,
  RoleSkill,
  Skill,
} from "@/types/domain";

describe("Interview Blueprint Generation", () => {
  const mockCareerRole: CareerRole = {
    id: "role-1",
    name: "Ayurvedic Clinical Research Associate",
    slug: "ayurvedic-cra",
    domain: "clinical_research",
    description: "Leads clinical trials for ASU formulations",
    is_active: true,
    created_at: "2026-08-29T00:00:00Z",
    updated_at: "2026-08-29T00:00:00Z",
  };

  const skill1: Skill = {
    id: "skill-gcp",
    name: "Good Clinical Practice (AYUSH GCP)",
    slug: "ayush-gcp",
    aliases: [],
    skill_type: "regulatory",
    category_id: "cat-1",
    description: "Clinical research compliance",
    is_active: true,
    created_at: "2026-08-29T00:00:00Z",
    updated_at: "2026-08-29T00:00:00Z",
  };

  const skill2: Skill = {
    id: "skill-pv",
    name: "Pharmacovigilance in ASU Drugs",
    slug: "pharmacovigilance-asu",
    aliases: [],
    skill_type: "clinical",
    category_id: "cat-1",
    description: "Adverse event reporting",
    is_active: true,
    created_at: "2026-08-29T00:00:00Z",
    updated_at: "2026-08-29T00:00:00Z",
  };

  const skill3: Skill = {
    id: "skill-trial-design",
    name: "Ayurvedic Clinical Trial Protocol Design",
    slug: "trial-protocol-design",
    aliases: [],
    skill_type: "research",
    category_id: "cat-1",
    description: "Study design & ethics",
    is_active: true,
    created_at: "2026-08-29T00:00:00Z",
    updated_at: "2026-08-29T00:00:00Z",
  };

  const mockRoleSkills: (RoleSkill & { skill: Skill })[] = [
    {
      id: "rs-1",
      role_id: "role-1",
      skill_id: "skill-gcp",
      minimum_level: "advanced",
      importance: 90,
      is_mandatory: true,
      created_at: "2026-08-29T00:00:00Z",
      skill: skill1,
    },
    {
      id: "rs-2",
      role_id: "role-1",
      skill_id: "skill-pv",
      minimum_level: "intermediate",
      importance: 75,
      is_mandatory: false,
      created_at: "2026-08-29T00:00:00Z",
      skill: skill2,
    },
    {
      id: "rs-3",
      role_id: "role-1",
      skill_id: "skill-trial-design",
      minimum_level: "advanced",
      importance: 85,
      is_mandatory: true,
      created_at: "2026-08-29T00:00:00Z",
      skill: skill3,
    },
  ];

  it("generates deterministic blueprint with prioritized mandatory skills", () => {
    const blueprint = generateInterviewBlueprint({
      careerRole: mockCareerRole,
      roleSkills: mockRoleSkills,
      studentSkills: [],
      skillGaps: [],
    });

    expect(blueprint.target_role_id).toBe("role-1");
    expect(blueprint.target_role_title).toBe("Ayurvedic Clinical Research Associate");
    expect(blueprint.items.length).toBeGreaterThanOrEqual(3);
    expect(blueprint.planned_question_count).toBeGreaterThanOrEqual(6);
    expect(blueprint.planned_question_count).toBeLessThanOrEqual(10);

    // Mandatory skills should have highest priority in the blueprint
    const mandatoryItems = blueprint.items.filter((i) => i.is_mandatory);
    expect(mandatoryItems.length).toBe(2);
  });

  it("prioritizes opportunity mandatory competencies when opportunity is provided", () => {
    const mockOpportunity: OpportunityWithSkills = {
      id: "opp-1",
      industry_profile_id: "ind-1",
      company_name: "Himalaya Healthcare",
      title: "Senior Clinical Associate",
      domain: "clinical_research",
      location: "Bengaluru",
      work_mode: "on_site",
      opportunity_type: "entry_level_job",
      description: "Trial monitoring role",
      duration: "Full-time",
      stipend: "50k",
      application_email: "hr@example.com",
      application_url: null,
      deadline: "2026-12-31",
      status: "published",
      is_demo: false,
      created_at: "2026-08-29T00:00:00Z",
      updated_at: "2026-08-29T00:00:00Z",
      eligibility_rules: null,
      skills: [
        {
          id: "os-1",
          opportunity_id: "opp-1",
          skill_id: "skill-pv",
          minimum_level: "advanced",
          importance: 95,
          is_mandatory: true,
          created_at: "2026-08-29T00:00:00Z",
          skill: skill2,
        },
      ],
    };

    const blueprint = generateInterviewBlueprint({
      careerRole: mockCareerRole,
      roleSkills: mockRoleSkills,
      opportunity: mockOpportunity,
      studentSkills: [],
      skillGaps: [],
    });

    // skill-pv should now be marked mandatory with elevated priority
    const pvItem = blueprint.items.find((i) => i.skill_id === "skill-pv");
    expect(pvItem).toBeDefined();
    expect(pvItem?.is_mandatory).toBe(true);
    expect(pvItem?.priority).toBeGreaterThanOrEqual(90);
  });

  it("allocates multi-dimensional categories across blueprint items", () => {
    const blueprint = generateInterviewBlueprint({
      careerRole: mockCareerRole,
      roleSkills: mockRoleSkills,
      studentSkills: [],
      skillGaps: [],
    });

    const categories = blueprint.items.map((i) => i.category);
    expect(categories).toContain("technical");
    expect(categories).toContain("situational");
  });
});

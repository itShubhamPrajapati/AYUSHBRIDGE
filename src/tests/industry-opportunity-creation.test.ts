import { describe, it, expect } from "vitest";
import {
  getStoreOpportunities,
  getStoreOpportunityById,
  setStoreOpportunity,
} from "@/lib/opportunity/opportunity-store";
import type { OpportunityWithSkills } from "@/types/domain";
import { CANONICAL_SKILLS } from "@/lib/assessment/canonical-data";

describe("Industry Opportunity Management & Dual-Layer Resilience", () => {
  it("loads seeded opportunities correctly from store", () => {
    const opps = getStoreOpportunities();
    expect(opps.length).toBeGreaterThanOrEqual(1);

    const demoOpp = getStoreOpportunityById("99999999-0000-0000-0000-000000000001");
    expect(demoOpp).not.toBeNull();
    expect(demoOpp?.title).toContain("Ayurvedic Clinical Research Associate");
    expect(demoOpp?.skills.length).toBe(4);
  });

  it("allows industry partner to create and persist a new job opening in store", () => {
    const newId = "opp-new-test-industry-001";
    const newOpportunity: OpportunityWithSkills = {
      id: newId,
      industry_profile_id: "ind-partner-001",
      company_name: "Himalaya Wellness Company",
      title: "Ayurvedic Pharmacovigilance Officer",
      description: "Monitor and report adverse drug reactions and compliance with ASU pharmacovigilance guidelines.",
      opportunity_type: "entry_level_job",
      domain: "Pharmacovigilance & Safety",
      work_mode: "on_site",
      location: "Bengaluru, Karnataka",
      duration: "Full-time",
      stipend: "₹40,000 / month",
      application_email: "careers@himalayawellness.com",
      application_url: "https://himalayawellness.com/careers",
      deadline: "2026-12-31T23:59:59.000Z",
      status: "published",
      is_demo: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      skills: [
        {
          id: "opp-sk-1",
          opportunity_id: newId,
          skill_id: CANONICAL_SKILLS[0]!.id,
          importance: 50,
          is_mandatory: true,
          minimum_level: "advanced",
          created_at: new Date().toISOString(),
          skill: CANONICAL_SKILLS[0]!,
        },
      ],
      eligibility_rules: {
        id: "elig-new-001",
        opportunity_id: newId,
        minimum_cgpa: 6.5,
        allowed_degrees: ["BAMS", "MD (Ayu)"],
        graduation_year_min: 2023,
        graduation_year_max: 2027,
        allowed_work_modes: ["on_site"],
        location_requirement: "Bengaluru",
        requires_verified_profile: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };

    // Store the opportunity
    setStoreOpportunity(newOpportunity);

    // Retrieve by ID
    const retrieved = getStoreOpportunityById(newId);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.title).toBe("Ayurvedic Pharmacovigilance Officer");
    expect(retrieved?.skills[0]?.skill_id).toBe(CANONICAL_SKILLS[0]!.id);

    // Retrieve by industry partner filter
    const industryOpps = getStoreOpportunities({ industry_id: "ind-partner-001" });
    expect(industryOpps.some((o) => o.id === newId)).toBe(true);

    // Retrieve in published list
    const publishedOpps = getStoreOpportunities({ is_published_only: true });
    expect(publishedOpps.some((o) => o.id === newId)).toBe(true);
  });
});

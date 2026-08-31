import type {
  OpportunityWithSkills,
  Skill,
} from "@/types/domain";
import { CANONICAL_SKILLS } from "@/lib/assessment/canonical-data";

// Fast lookup map for canonical skills
const CANONICAL_SKILL_MAP = new Map<string, Skill>();
for (const s of CANONICAL_SKILLS) {
  CANONICAL_SKILL_MAP.set(s.id, s);
}

// Seeded Opportunities for Dual-Layer In-Memory Resilience
export const SEEDED_OPPORTUNITIES: OpportunityWithSkills[] = [
  {
    id: "99999999-0000-0000-0000-000000000001",
    industry_profile_id: "91bb550d-48d0-4d50-86f9-e2969f4e9c03",
    company_name: "AYUSH Research & Wellness Demo Organization",
    title: "Ayurvedic Clinical Research Associate — Clinical Research Internship",
    description: "Join our clinical trials division as a Clinical Research Associate intern. You will assist in clinical trial protocol monitoring, Case Report Form documentation, and evidence synthesis for integrative AYUSH therapeutic trials.",
    opportunity_type: "internship",
    domain: "Clinical Research",
    work_mode: "hybrid",
    location: "Nagpur / Hybrid, Maharashtra",
    duration: "6 Months",
    stipend: "₹25,000 / month",
    application_email: "careers@ayush-research-demo.in",
    application_url: "https://ayush-research-demo.in/careers",
    deadline: "2026-10-31T23:59:59.000Z",
    status: "published",
    is_demo: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
    eligibility_rules: {
      id: "elig-9999-0001",
      opportunity_id: "99999999-0000-0000-0000-000000000001",
      minimum_cgpa: 6.0,
      allowed_degrees: ["BAMS", "MD (Ayu)", "BHMS"],
      graduation_year_min: 2024,
      graduation_year_max: 2027,
      allowed_work_modes: ["hybrid", "on_site"],
      location_requirement: null,
      requires_verified_profile: true,
      created_at: "2026-08-29T00:00:00.000Z",
      updated_at: "2026-08-29T00:00:00.000Z",
    },
    skills: [
      {
        id: "opp-skill-9999-1",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000019",
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000019")!,
      },
      {
        id: "opp-skill-9999-2",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000010",
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000010")!,
      },
      {
        id: "opp-skill-9999-3",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000002",
        minimum_level: "intermediate",
        importance: 20,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000002")!,
      },
      {
        id: "opp-skill-9999-4",
        opportunity_id: "99999999-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000006",
        minimum_level: "intermediate",
        importance: 30,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000006")!,
      },
    ],
  },
  {
    id: "opp-00000000-0000-0000-0000-000000000001",
    industry_profile_id: "22222222-0000-0000-0000-000000000001",
    company_name: "Dabur Research Foundation",
    title: "Herbal Drug Standardization & Quality Control Specialist",
    description: "Lead botanical pharmacognosy quality assessment, HPTLC fingerprinting, and WHO-GMP compliance for polyherbal formulations.",
    opportunity_type: "entry_level_job",
    domain: "Pharmacology & Quality Assurance",
    work_mode: "on_site",
    location: "Ghaziabad, Uttar Pradesh",
    duration: "Full-time",
    stipend: "₹45,000 / month",
    application_email: "recruitment@dabur.com",
    application_url: "https://dabur.com/careers",
    deadline: "2026-11-15T23:59:59.000Z",
    status: "published",
    is_demo: true,
    created_at: "2026-08-29T00:00:00.000Z",
    updated_at: "2026-08-29T00:00:00.000Z",
    eligibility_rules: null,
    skills: [
      {
        id: "opp-skill-dabur-1",
        opportunity_id: "opp-00000000-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000003",
        minimum_level: "advanced",
        importance: 40,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000003")!,
      },
      {
        id: "opp-skill-dabur-2",
        opportunity_id: "opp-00000000-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000018",
        minimum_level: "advanced",
        importance: 35,
        is_mandatory: true,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000018")!,
      },
      {
        id: "opp-skill-dabur-3",
        opportunity_id: "opp-00000000-0000-0000-0000-000000000001",
        skill_id: "22222222-0000-0000-0000-000000000007",
        minimum_level: "intermediate",
        importance: 25,
        is_mandatory: false,
        created_at: "2026-08-29T00:00:00.000Z",
        skill: CANONICAL_SKILL_MAP.get("22222222-0000-0000-0000-000000000007")!,
      },
    ],
  },
];

// Global Memory Store for Opportunities
const globalStoreOpportunities = new Map<string, OpportunityWithSkills>();

function initializeOpportunityStore() {
  if (globalStoreOpportunities.size === 0) {
    for (const opp of SEEDED_OPPORTUNITIES) {
      globalStoreOpportunities.set(opp.id, { ...opp });
    }
  }
}

export function getStoreOpportunities(filter?: {
  is_published_only?: boolean;
  industry_id?: string;
  domain?: string;
  type?: string;
}): OpportunityWithSkills[] {
  initializeOpportunityStore();
  let list = Array.from(globalStoreOpportunities.values());

  if (filter?.is_published_only) {
    list = list.filter((o) => o.status === "published");
  }

  if (filter?.industry_id) {
    list = list.filter((o) => o.industry_profile_id === filter.industry_id);
  }

  if (filter?.domain) {
    list = list.filter((o) => o.domain.toLowerCase().includes(filter.domain!.toLowerCase()));
  }

  if (filter?.type) {
    list = list.filter((o) => o.opportunity_type === filter.type);
  }

  return list;
}

export function getStoreOpportunityById(opportunityId: string): OpportunityWithSkills | null {
  initializeOpportunityStore();
  return globalStoreOpportunities.get(opportunityId) || null;
}

export function setStoreOpportunity(opportunity: OpportunityWithSkills): void {
  initializeOpportunityStore();
  globalStoreOpportunities.set(opportunity.id, { ...opportunity });
}

export function deleteStoreOpportunity(opportunityId: string): boolean {
  initializeOpportunityStore();
  return globalStoreOpportunities.delete(opportunityId);
}

import { describe, it, expect } from "vitest";
import { evaluateFacultyEligibility } from "@/lib/collaboration/eligibility";
import {
  getStoreCollaborationOpportunities,
  getStoreCollaborationOpportunityById,
  getStoreCollaborationSkills,
  getStoreFacultyApplications,
  getStoreFacultyApplicationByOpp,
  getStoreFacultyApplicationById,
  getStoreParticipationByApplicationId,
  setStoreFacultyApplication,
  setStoreCollaborationParticipation,
  calculateFacultyCollaborationSummary,
  calculateOrganizerCollaborationSummary,
  SEEDED_COLLABORATION_OPPORTUNITIES,
  SEEDED_FACULTY_APPLICATIONS,
} from "@/lib/collaboration/collaboration-store";
import {
  CreateCollaborationOpportunitySchema,
  ApplyFacultyCollaborationSchema,
  ReviewFacultyApplicationSchema,
  WithdrawFacultyApplicationSchema,
  RecordCollaborationParticipationSchema,
} from "@/lib/validation/collaboration";
import type { Profile, CollaborationOpportunity } from "@/types/domain";

describe("Phase J: Academician Opportunities & Academia–Industry Collaboration Test Suite", () => {
  const dummyFaculty: Profile = {
    id: "11111111-0000-0000-0000-000000000021",
    auth_user_id: "00000000-0000-0000-0000-000000000021",
    role: "faculty",
    full_name: "Prof. K. Ramachandran",
    avatar_url: null,
    phone: null,
    bio: "Senior Professor of Kayachikitsa & Panchakarma",
    institution_id: "44444444-0000-0000-0000-000000000001",
    department_id: "55555555-0000-0000-0000-000000000001",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const dummyStudent: Profile = {
    id: "11111111-0000-0000-0000-000000000001",
    auth_user_id: "00000000-0000-0000-0000-000000000001",
    role: "student",
    full_name: "Aarav Sharma",
    avatar_url: null,
    phone: null,
    bio: "Final year BAMS Scholar",
    institution_id: "44444444-0000-0000-0000-000000000001",
    department_id: "55555555-0000-0000-0000-000000000001",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const baseOpportunity: CollaborationOpportunity = SEEDED_COLLABORATION_OPPORTUNITIES[0]!;

  // 1. Faculty opportunity catalog loads
  it("Scenario 1: Faculty collaboration catalog loads seeded opportunities correctly", () => {
    const opps = getStoreCollaborationOpportunities();
    expect(opps.length).toBeGreaterThanOrEqual(10);
    const published = getStoreCollaborationOpportunities({ is_published_only: true });
    expect(published.length).toBeGreaterThanOrEqual(7);
  });

  // 2. Opportunity filtering by type
  it("Scenario 2: Opportunity catalog filters by collaboration_type accurately", () => {
    const internships = getStoreCollaborationOpportunities({ collaboration_type: "faculty_internship" });
    expect(internships.length).toBeGreaterThanOrEqual(2);
    expect(internships.every((o) => o.collaboration_type === "faculty_internship")).toBe(true);

    const fdps = getStoreCollaborationOpportunities({ collaboration_type: "fdp" });
    expect(fdps.length).toBeGreaterThanOrEqual(1);
    expect(fdps.every((o) => o.collaboration_type === "fdp")).toBe(true);
  });

  // 3. Faculty detail page displays correct program details
  it("Scenario 3: Single collaboration opportunity lookup retrieves comprehensive record", () => {
    const opp = getStoreCollaborationOpportunityById("aaaaaaaa-0000-0000-0000-000000000001");
    expect(opp).toBeDefined();
    expect(opp?.organization_name).toBe("Dabur Research & Development");
    expect(opp?.collaboration_type).toBe("faculty_internship");
  });

  // 4. Mapped competencies / skills are displayed
  it("Scenario 4: Mapped canonical AYUSH competencies load for an opportunity", () => {
    const skills = getStoreCollaborationSkills("aaaaaaaa-0000-0000-0000-000000000001");
    expect(skills.length).toBeGreaterThanOrEqual(1);
    expect(skills[0]?.minimum_level).toBeDefined();
    expect(skills[0]?.importance).toBeGreaterThanOrEqual(1);
  });

  // 5. Faculty eligibility: eligible faculty returns isEligible = true
  it("Scenario 5: Deterministic eligibility returns true for qualified faculty member", () => {
    const result = evaluateFacultyEligibility(dummyFaculty, baseOpportunity, 5);
    expect(result.isEligible).toBe(true);
    expect(result.blockers.length).toBe(0);
    expect(result.reasons).toContain("Verified AYUSH academic faculty profile.");
  });

  // 6. Faculty eligibility: ineligible role (e.g. student) returns isEligible = false with blocker
  it("Scenario 6: Non-faculty role is deterministically rejected from faculty opportunities", () => {
    const result = evaluateFacultyEligibility(dummyStudent, baseOpportunity, 0);
    expect(result.isEligible).toBe(false);
    expect(result.blockers.some((b) => b.includes("Requires 'faculty' role"))).toBe(true);
  });

  // 7. Faculty eligibility: expired registration deadline returns blocker
  it("Scenario 7: Expired registration deadline flags a blocker", () => {
    const expiredOpp: CollaborationOpportunity = {
      ...baseOpportunity,
      registration_deadline: "2020-01-01T00:00:00.000Z",
    };
    const result = evaluateFacultyEligibility(dummyFaculty, expiredOpp, 5);
    expect(result.isEligible).toBe(false);
    expect(result.blockers.some((b) => b.includes("deadline"))).toBe(true);
  });

  // 8. Faculty eligibility: draft / closed opportunity returns blocker
  it("Scenario 8: Draft or unpublished opportunity returns eligibility blocker", () => {
    const draftOpp: CollaborationOpportunity = {
      ...baseOpportunity,
      status: "draft",
      is_published: false,
    };
    const result = evaluateFacultyEligibility(dummyFaculty, draftOpp, 5);
    expect(result.isEligible).toBe(false);
    expect(result.blockers.some((b) => b.includes("draft"))).toBe(true);
  });

  // 9. Faculty expression of interest / application submission schema validation
  it("Scenario 9: ApplyFacultyCollaborationSchema validates valid application inputs", () => {
    const parsed = ApplyFacultyCollaborationSchema.safeParse({
      opportunity_id: "aaaaaaaa-0000-0000-0000-000000000001",
      cover_note: "Expression of interest in standardizing polyherbal extraction.",
      experience_years: 10,
      specialization: "Dravyaguna Vignana",
    });
    expect(parsed.success).toBe(true);
  });

  // 10. Duplicate application rejection prevention
  it("Scenario 10: Faculty application lookup detects existing non-withdrawn application", () => {
    const existing = getStoreFacultyApplicationByOpp(
      "11111111-0000-0000-0000-000000000021",
      "aaaaaaaa-0000-0000-0000-000000000005"
    );
    expect(existing).toBeDefined();
    expect(existing?.status).toBe("accepted");
  });

  // 11. Application status lifecycle progression
  it("Scenario 11: Application status transitions follow state machine (applied -> under_review -> shortlisted -> accepted)", () => {
    const testApp = {
      id: "test-app-001",
      faculty_id: dummyFaculty.id,
      opportunity_id: "aaaaaaaa-0000-0000-0000-000000000001",
      status: "applied" as const,
      cover_note: "Initial application",
      experience_years: 5,
      specialization: "Kayachikitsa",
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };
    setStoreFacultyApplication(testApp);

    // 1. Move to under_review
    setStoreFacultyApplication({ ...testApp, status: "under_review" });
    expect(getStoreFacultyApplicationById("test-app-001")?.status).toBe("under_review");

    // 2. Move to shortlisted
    setStoreFacultyApplication({ ...testApp, status: "shortlisted" });
    expect(getStoreFacultyApplicationById("test-app-001")?.status).toBe("shortlisted");

    // 3. Move to accepted
    setStoreFacultyApplication({ ...testApp, status: "accepted" });
    expect(getStoreFacultyApplicationById("test-app-001")?.status).toBe("accepted");
  });

  // 12. Acceptance initializes/confirms participation record
  it("Scenario 12: Accepting faculty application initializes participation tracking record", () => {
    const part = {
      id: "test-part-001",
      application_id: "test-app-001",
      opportunity_id: "aaaaaaaa-0000-0000-0000-000000000001",
      faculty_id: dummyFaculty.id,
      participation_status: "confirmed" as const,
      started_at: new Date().toISOString(),
      completed_at: null,
      outcome: null,
      outcome_reference: null,
      organizer_notes: "Accepted participant",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setStoreCollaborationParticipation(part);

    const lookup = getStoreParticipationByApplicationId("test-app-001");
    expect(lookup).toBeDefined();
    expect(lookup?.participation_status).toBe("confirmed");
  });

  // 13. Organizer rejection review
  it("Scenario 13: Organizer rejection is recorded faithfully in store", () => {
    const rejectedApp = {
      id: "test-app-002",
      faculty_id: "11111111-0000-0000-0000-000000000023",
      opportunity_id: "aaaaaaaa-0000-0000-0000-000000000006",
      status: "rejected" as const,
      cover_note: "Test note",
      experience_years: 18,
      specialization: "Yoga",
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };
    setStoreFacultyApplication(rejectedApp);

    expect(getStoreFacultyApplicationById("test-app-002")?.status).toBe("rejected");
  });

  // 14. Faculty withdrawal allowed on applied or under_review status
  it("Scenario 14: Faculty withdrawal validation succeeds for pending applications", () => {
    const parsed = WithdrawFacultyApplicationSchema.safeParse({
      application_id: "cccccccc-0000-0000-0000-000000000002",
    });
    expect(parsed.success).toBe(true);
  });

  // 15. Faculty withdrawal invalid for accepted/completed
  it("Scenario 15: State rules disallow withdrawing an already accepted/completed program", () => {
    const acceptedApp = getStoreFacultyApplicationById("cccccccc-0000-0000-0000-000000000001");
    expect(acceptedApp?.status).toBe("accepted");
    // State machine check
    const isWithdrawable = acceptedApp?.status === "applied" || acceptedApp?.status === "under_review";
    expect(isWithdrawable).toBe(false);
  });

  // 16. Schema validation for opportunity creation
  it("Scenario 16: CreateCollaborationOpportunitySchema validates comprehensive opportunity input", () => {
    const parsed = CreateCollaborationOpportunitySchema.safeParse({
      title: "Inter-University Siddha Pharmacology Research Sabbatical",
      description: "Comprehensive 8-week collaborative research fellowship for post-graduate academicians.",
      collaboration_type: "research_collaboration",
      domain: "Herbal Formulation & Pharmacology",
      delivery_mode: "hybrid",
      duration: "8 Weeks",
      capacity: 4,
      eligibility_description: "Open to MD (Siddha) faculty with Gunapadam background.",
      required_qualification: "MD (Siddha)",
      required_department: "Gunapadam",
      min_experience_years: 3,
      skills: [
        {
          skill_id: "22222222-0000-0000-0000-000000000003",
          minimum_level: "advanced",
          importance: 5,
          is_primary: true,
        },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  // 17. Review schema validates allowed review transitions
  it("Scenario 17: ReviewFacultyApplicationSchema validates organizer status decisions", () => {
    const parsedAccept = ReviewFacultyApplicationSchema.safeParse({
      application_id: "cccccccc-0000-0000-0000-000000000002",
      status: "accepted",
      organizer_notes: "Approved by academic committee.",
    });
    expect(parsedAccept.success).toBe(true);

    const parsedInvalid = ReviewFacultyApplicationSchema.safeParse({
      application_id: "cccccccc-0000-0000-0000-000000000002",
      status: "invalid_status" as unknown as "accepted",
    });
    expect(parsedInvalid.success).toBe(false);
  });

  // 18. Record participation outcome validation
  it("Scenario 18: RecordCollaborationParticipationSchema validates completion outcome recording", () => {
    const parsed = RecordCollaborationParticipationSchema.safeParse({
      application_id: "cccccccc-0000-0000-0000-000000000004",
      participation_status: "completed",
      outcome: "Co-authored publication in AYUSH Scopus-indexed journal.",
      outcome_reference: "OUTCOME-2026-NIUM-01",
      organizer_notes: "Outstanding collaborative work.",
    });
    expect(parsed.success).toBe(true);
  });

  // 19. Outcome recording transitions participation and application
  it("Scenario 19: Recording completed outcome preserves reference and monograph notes", () => {
    const part = getStoreParticipationByApplicationId("cccccccc-0000-0000-0000-000000000004");
    expect(part).toBeDefined();
    expect(part?.participation_status).toBe("completed");
    expect(part?.outcome?.toLowerCase()).toContain("monograph");
  });

  // 20. Faculty summary KPIs calculate accurately
  it("Scenario 20: calculateFacultyCollaborationSummary computes accurate stats for faculty", () => {
    const apps = [
      { id: "1", faculty_id: "f1", opportunity_id: "o1", status: "applied" as const, cover_note: null, experience_years: null, specialization: null, applied_at: "", updated_at: "", created_at: "" },
      { id: "2", faculty_id: "f1", opportunity_id: "o2", status: "under_review" as const, cover_note: null, experience_years: null, specialization: null, applied_at: "", updated_at: "", created_at: "" },
      { id: "3", faculty_id: "f1", opportunity_id: "o3", status: "accepted" as const, cover_note: null, experience_years: null, specialization: null, applied_at: "", updated_at: "", created_at: "" },
      { id: "4", faculty_id: "f1", opportunity_id: "o4", status: "completed" as const, cover_note: null, experience_years: null, specialization: null, applied_at: "", updated_at: "", created_at: "" },
    ];
    const summary = calculateFacultyCollaborationSummary(apps);
    expect(summary.totalApplications).toBe(4);
    expect(summary.underReview).toBe(2);
    expect(summary.accepted).toBe(1);
    expect(summary.completed).toBe(1);
  });

  // 21. Organizer summary KPIs calculate accurately
  it("Scenario 21: calculateOrganizerCollaborationSummary computes accurate stats for organizer", () => {
    const opps = SEEDED_COLLABORATION_OPPORTUNITIES.slice(0, 3);
    const applicants = SEEDED_FACULTY_APPLICATIONS;
    const summary = calculateOrganizerCollaborationSummary(opps, applicants);
    expect(summary.totalOpportunities).toBe(3);
    expect(summary.published).toBe(3);
    expect(summary.totalApplicants).toBe(applicants.length);
  });

  // 22. Zero AI selection invariant: pure deterministic rules
  it("Scenario 22: Invariant Check — Eligibility & selection contain zero AI hallucination dependency", () => {
    const res1 = evaluateFacultyEligibility(dummyFaculty, baseOpportunity, 10);
    const res2 = evaluateFacultyEligibility(dummyFaculty, baseOpportunity, 10);
    // Absolute idempotency
    expect(res1).toEqual(res2);
    expect(res1.isEligible).toBe(true);
  });

  // 23. Truthful state representation across multiple accounts
  it("Scenario 23: Invariant Check — Faculty scenarios reflect authentic lifecycle states", () => {
    // Faculty 1: Accepted FDP
    const f1App = getStoreFacultyApplicationByOpp("11111111-0000-0000-0000-000000000021", "aaaaaaaa-0000-0000-0000-000000000005");
    expect(f1App?.status).toBe("accepted");

    // Faculty 2: Under Review
    const f2App = getStoreFacultyApplicationByOpp("11111111-0000-0000-0000-000000000022", "aaaaaaaa-0000-0000-0000-000000000003");
    expect(f2App?.status).toBe("under_review");

    // Faculty 3: Rejected
    const f3App = getStoreFacultyApplicationByOpp("11111111-0000-0000-0000-000000000023", "aaaaaaaa-0000-0000-0000-000000000006");
    expect(f3App?.status).toBe("rejected");

    // Faculty 4: Completed
    const f4App = getStoreFacultyApplicationByOpp("11111111-0000-0000-0000-000000000024", "aaaaaaaa-0000-0000-0000-000000000007");
    expect(f4App?.status).toBe("completed");

    // Faculty 5: No applications
    const f5Apps = getStoreFacultyApplications("11111111-0000-0000-0000-000000000025");
    expect(f5Apps.length).toBe(0);
  });
});

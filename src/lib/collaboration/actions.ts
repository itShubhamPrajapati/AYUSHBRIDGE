"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile, requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import {
  CreateCollaborationOpportunitySchema,
  ApplyFacultyCollaborationSchema,
  ReviewFacultyApplicationSchema,
  WithdrawFacultyApplicationSchema,
  RecordCollaborationParticipationSchema,
  type CreateCollaborationOpportunityInput,
  type ApplyFacultyCollaborationInput,
  type ReviewFacultyApplicationInput,
  type WithdrawFacultyApplicationInput,
  type RecordCollaborationParticipationInput,
  type CollaborationFilterInput,
} from "@/lib/validation/collaboration";
import {
  getStoreCollaborationOpportunities,
  getStoreCollaborationOpportunityById,
  getStoreCollaborationSkills,
  getStoreFacultyApplications,
  getStoreFacultyApplicationByOpp,
  getStoreFacultyApplicationById,
  getStoreOpportunityApplicants,
  getStoreParticipationByApplicationId,
  setStoreCollaborationOpportunity,
  setStoreCollaborationSkill,
  setStoreFacultyApplication,
  setStoreCollaborationParticipation,
  calculateFacultyCollaborationSummary,
  calculateOrganizerCollaborationSummary,
} from "@/lib/collaboration/collaboration-store";
import { evaluateFacultyEligibility } from "@/lib/collaboration/eligibility";
import type {
  CollaborationOpportunity,
  CollaborationOpportunityWithSkills,
  FacultyCollaborationApplication,
  CollaborationParticipation,
  FacultyCollaborationSummary,
  OrganizerCollaborationSummary,
  FacultyCollaborationApplicationDetail,
  Profile,
} from "@/types/domain";

// ------------------------------------------------------------------------------
// 1. Get Collaboration Opportunities Catalog
// ------------------------------------------------------------------------------
export async function getFacultyCollaborationOpportunitiesAction(filter?: CollaborationFilterInput): Promise<{
  success: boolean;
  opportunities?: CollaborationOpportunityWithSkills[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    const isFaculty = profile?.role === "faculty";
    const isOrganizer = profile?.role === "industry" || profile?.role === "institution";

    // Try Supabase first
    const supabase = await createClient();
    let dbQuery = supabase
      .from("collaboration_opportunities")
      .select("*, skills:collaboration_opportunity_skills(*, skill:skills(*))");

    if (isFaculty || !profile) {
      dbQuery = dbQuery.eq("status", "published").eq("is_published", true);
    } else if (isOrganizer) {
      dbQuery = dbQuery.eq("organizer_profile_id", profile.id);
    }

    if (filter?.domain) {
      dbQuery = dbQuery.ilike("domain", `%${filter.domain}%`);
    }
    if (filter?.collaboration_type && String(filter.collaboration_type) !== "all") {
      dbQuery = dbQuery.eq("collaboration_type", filter.collaboration_type);
    }

    const { data: dbOpps, error: dbError } = await dbQuery;

    let rawList: CollaborationOpportunityWithSkills[] = [];

    if (!dbError && dbOpps && dbOpps.length > 0) {
      rawList = dbOpps as unknown as CollaborationOpportunityWithSkills[];
    } else {
      const storeList = getStoreCollaborationOpportunities({
        is_published_only: isFaculty || !profile,
        organizer_profile_id: isOrganizer ? profile.id : undefined,
        domain: filter?.domain,
        collaboration_type: filter?.collaboration_type,
        status: filter?.status,
      });

      rawList = storeList.map((opp) => ({
        ...opp,
        skills: getStoreCollaborationSkills(opp.id),
      }));
    }

    // Enrich with applicant counts and user-specific application/eligibility state
    const enriched = rawList.map((opp) => {
      const applicants = getStoreOpportunityApplicants(opp.id);
      let facultyApp: FacultyCollaborationApplication | null = null;
      let facultyPart: CollaborationParticipation | null = null;
      let eligibility = undefined;

      if (profile && isFaculty) {
        facultyApp = getStoreFacultyApplicationByOpp(profile.id, opp.id);
        if (facultyApp) {
          facultyPart = getStoreParticipationByApplicationId(facultyApp.id);
        }
        eligibility = evaluateFacultyEligibility(profile, opp, facultyApp?.experience_years || 5);
      }

      return {
        ...opp,
        applicantCount: applicants.length,
        facultyApplication: facultyApp,
        facultyParticipation: facultyPart,
        eligibility,
      };
    });

    return { success: true, opportunities: enriched };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load collaboration opportunities";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 2. Get Single Collaboration Opportunity Detail
// ------------------------------------------------------------------------------
export async function getCollaborationOpportunityDetailAction(opportunityId: string): Promise<{
  success: boolean;
  opportunity?: CollaborationOpportunityWithSkills;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();

    const supabase = await createClient();
    const { data: dbOpp, error: dbError } = await supabase
      .from("collaboration_opportunities")
      .select("*, skills:collaboration_opportunity_skills(*, skill:skills(*))")
      .eq("id", opportunityId)
      .single();

    let opp: CollaborationOpportunityWithSkills | null = null;

    if (!dbError && dbOpp) {
      opp = dbOpp as unknown as CollaborationOpportunityWithSkills;
    } else {
      const storeOpp = getStoreCollaborationOpportunityById(opportunityId);
      if (storeOpp) {
        opp = {
          ...storeOpp,
          skills: getStoreCollaborationSkills(opportunityId),
        };
      }
    }

    if (!opp) {
      return { success: false, error: "Collaboration opportunity not found." };
    }

    // Visibility Check: Draft/closed opportunities only visible to owner unless published
    if (!opp.is_published && opp.status !== "published") {
      if (!profile || opp.organizer_profile_id !== profile.id) {
        return {
          success: false,
          error: `Opportunity is currently in ${opp.status} status and not accessible.`,
        };
      }
    }

    const applicants = getStoreOpportunityApplicants(opportunityId);
    let facultyApp: FacultyCollaborationApplication | null = null;
    let facultyPart: CollaborationParticipation | null = null;
    let eligibility = undefined;

    if (profile && profile.role === "faculty") {
      facultyApp = getStoreFacultyApplicationByOpp(profile.id, opportunityId);
      if (facultyApp) {
        facultyPart = getStoreParticipationByApplicationId(facultyApp.id);
      }
      eligibility = evaluateFacultyEligibility(profile, opp, facultyApp?.experience_years || 5);
    }

    return {
      success: true,
      opportunity: {
        ...opp,
        applicantCount: applicants.length,
        facultyApplication: facultyApp,
        facultyParticipation: facultyPart,
        eligibility,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load opportunity detail";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 3. Create Collaboration Opportunity (Industry / Institution Only)
// ------------------------------------------------------------------------------
export async function createCollaborationOpportunityAction(rawInput: CreateCollaborationOpportunityInput): Promise<{
  success: boolean;
  opportunity?: CollaborationOpportunity;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Only Industry and Institution accounts can create collaborations." };
    }

    const validated = CreateCollaborationOpportunitySchema.parse(rawInput);
    const oppId = crypto.randomUUID();

    const newOpp: CollaborationOpportunity = {
      id: oppId,
      organizer_profile_id: profile.id,
      organizer_institution_id: profile.institution_id || null,
      organizer_type: profile.role === "institution" ? "institution" : "industry",
      organization_name: profile.full_name || "AYUSH Collaborative Partner",
      title: validated.title,
      description: validated.description,
      collaboration_type: validated.collaboration_type,
      domain: validated.domain,
      delivery_mode: validated.delivery_mode,
      duration: validated.duration,
      start_date: validated.start_date || null,
      end_date: validated.end_date || null,
      registration_deadline: validated.registration_deadline || null,
      capacity: validated.capacity,
      eligibility_description: validated.eligibility_description || null,
      required_qualification: validated.required_qualification || null,
      required_department: validated.required_department || null,
      min_experience_years: validated.min_experience_years,
      status: "draft",
      is_published: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreCollaborationOpportunity(newOpp);

    for (const sk of validated.skills) {
      setStoreCollaborationSkill({
        id: crypto.randomUUID(),
        opportunity_id: oppId,
        skill_id: sk.skill_id,
        minimum_level: sk.minimum_level,
        importance: sk.importance,
        is_primary: sk.is_primary,
        created_at: new Date().toISOString(),
      });
    }

    try {
      const supabase = await createClient();
      await supabase.from("collaboration_opportunities").insert({
        id: newOpp.id,
        organizer_profile_id: newOpp.organizer_profile_id,
        organizer_institution_id: newOpp.organizer_institution_id,
        organizer_type: newOpp.organizer_type,
        organization_name: newOpp.organization_name,
        title: newOpp.title,
        description: newOpp.description,
        collaboration_type: newOpp.collaboration_type,
        domain: newOpp.domain,
        delivery_mode: newOpp.delivery_mode,
        duration: newOpp.duration,
        capacity: newOpp.capacity,
        status: newOpp.status,
        is_published: newOpp.is_published,
      });
    } catch {
      // Memory store updated
    }

    const revalPath = profile.role === "institution" ? "/dashboard/institution/collaboration" : "/dashboard/industry/collaboration";
    revalidatePath(revalPath);
    revalidatePath("/dashboard/faculty/opportunities");

    return { success: true, opportunity: newOpp };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create collaboration opportunity";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 4. Publish Collaboration Opportunity (Owner Only)
// ------------------------------------------------------------------------------
export async function publishCollaborationOpportunityAction(opportunityId: string): Promise<{
  success: boolean;
  opportunity?: CollaborationOpportunity;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Access denied." };
    }

    const opp = getStoreCollaborationOpportunityById(opportunityId);
    if (!opp) {
      return { success: false, error: "Opportunity not found." };
    }

    if (opp.organizer_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this collaboration opportunity." };
    }

    const updated: CollaborationOpportunity = {
      ...opp,
      status: "published",
      is_published: true,
      updated_at: new Date().toISOString(),
    };

    setStoreCollaborationOpportunity(updated);

    try {
      const supabase = await createClient();
      await supabase
        .from("collaboration_opportunities")
        .update({ status: "published", is_published: true, updated_at: updated.updated_at })
        .eq("id", opportunityId);
    } catch {
      // Handled
    }

    revalidatePath("/dashboard/industry/collaboration");
    revalidatePath("/dashboard/institution/collaboration");
    revalidatePath("/dashboard/faculty/opportunities");

    return { success: true, opportunity: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to publish opportunity";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 5. Close Collaboration Opportunity (Owner Only)
// ------------------------------------------------------------------------------
export async function closeCollaborationOpportunityAction(opportunityId: string): Promise<{
  success: boolean;
  opportunity?: CollaborationOpportunity;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Access denied." };
    }

    const opp = getStoreCollaborationOpportunityById(opportunityId);
    if (!opp) {
      return { success: false, error: "Opportunity not found." };
    }

    if (opp.organizer_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this collaboration opportunity." };
    }

    const updated: CollaborationOpportunity = {
      ...opp,
      status: "closed",
      is_published: false,
      updated_at: new Date().toISOString(),
    };

    setStoreCollaborationOpportunity(updated);

    revalidatePath("/dashboard/industry/collaboration");
    revalidatePath("/dashboard/institution/collaboration");
    revalidatePath("/dashboard/faculty/opportunities");

    return { success: true, opportunity: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to close opportunity";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 6. Apply to Collaboration Opportunity (Faculty Only)
// ------------------------------------------------------------------------------
export async function applyFacultyCollaborationAction(rawInput: ApplyFacultyCollaborationInput): Promise<{
  success: boolean;
  application?: FacultyCollaborationApplication;
  error?: string;
}> {
  try {
    const profile = await requireRole("faculty");
    const validated = ApplyFacultyCollaborationSchema.parse(rawInput);

    const opp = getStoreCollaborationOpportunityById(validated.opportunity_id);
    if (!opp) {
      return { success: false, error: "Collaboration opportunity not found." };
    }

    if (opp.status !== "published" || !opp.is_published) {
      return { success: false, error: `Opportunity is currently ${opp.status} and not accepting applications.` };
    }

    if (opp.registration_deadline && new Date() > new Date(opp.registration_deadline)) {
      return { success: false, error: "Registration deadline for this opportunity has passed." };
    }

    // Check duplicate
    const existing = getStoreFacultyApplicationByOpp(profile.id, validated.opportunity_id);
    if (existing && existing.status !== "withdrawn") {
      return { success: false, error: "You have already applied to this collaboration opportunity." };
    }

    const appId = existing?.id || crypto.randomUUID();
    const newApp: FacultyCollaborationApplication = {
      id: appId,
      faculty_id: profile.id,
      opportunity_id: opp.id,
      status: "applied",
      cover_note: validated.cover_note || null,
      experience_years: validated.experience_years || 5,
      specialization: validated.specialization || profile.bio || "AYUSH Faculty Member",
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    setStoreFacultyApplication(newApp);

    try {
      const supabase = await createClient();
      await supabase.from("faculty_collaboration_applications").upsert({
        id: newApp.id,
        faculty_id: newApp.faculty_id,
        opportunity_id: newApp.opportunity_id,
        status: newApp.status,
        cover_note: newApp.cover_note,
        experience_years: newApp.experience_years,
        specialization: newApp.specialization,
      });
    } catch {
      // Handled
    }

    revalidatePath("/dashboard/faculty/opportunities");
    revalidatePath(`/dashboard/faculty/opportunities/${opp.id}`);
    revalidatePath("/dashboard/faculty");

    return { success: true, application: newApp };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to submit faculty application";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 7. Withdraw Faculty Application (Faculty Owner Only)
// ------------------------------------------------------------------------------
export async function withdrawFacultyCollaborationAction(rawInput: WithdrawFacultyApplicationInput): Promise<{
  success: boolean;
  application?: FacultyCollaborationApplication;
  error?: string;
}> {
  try {
    const profile = await requireRole("faculty");
    const validated = WithdrawFacultyApplicationSchema.parse(rawInput);

    const existing = getStoreFacultyApplicationById(validated.application_id, profile.id);
    if (!existing) {
      return { success: false, error: "Application not found or unauthorized." };
    }

    if (existing.status !== "applied" && existing.status !== "interested" && existing.status !== "under_review") {
      return { success: false, error: `Cannot withdraw an application that has already been ${existing.status}.` };
    }

    const updated: FacultyCollaborationApplication = {
      ...existing,
      status: "withdrawn",
      updated_at: new Date().toISOString(),
    };

    setStoreFacultyApplication(updated);

    revalidatePath("/dashboard/faculty/opportunities");
    revalidatePath(`/dashboard/faculty/opportunities/${existing.opportunity_id}`);
    revalidatePath("/dashboard/faculty");

    return { success: true, application: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to withdraw application";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 8. Review Faculty Application (Organizer Owner Only)
// ------------------------------------------------------------------------------
export async function reviewFacultyApplicationAction(rawInput: ReviewFacultyApplicationInput): Promise<{
  success: boolean;
  application?: FacultyCollaborationApplication;
  participation?: CollaborationParticipation;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Only the organizing institution/industry can review applicants." };
    }

    const validated = ReviewFacultyApplicationSchema.parse(rawInput);
    const existing = getStoreFacultyApplicationById(validated.application_id);
    if (!existing) {
      return { success: false, error: "Application record not found." };
    }

    const opp = getStoreCollaborationOpportunityById(existing.opportunity_id);
    if (!opp || opp.organizer_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this collaboration opportunity." };
    }

    // State machine invariant validation
    if (existing.status === "withdrawn") {
      return { success: false, error: "Cannot review a withdrawn application." };
    }

    const updatedApp: FacultyCollaborationApplication = {
      ...existing,
      status: validated.status,
      updated_at: new Date().toISOString(),
    };

    setStoreFacultyApplication(updatedApp);

    let participation: CollaborationParticipation | undefined;

    // If accepted, initialize participation record
    if (validated.status === "accepted") {
      let part = getStoreParticipationByApplicationId(existing.id);
      if (!part) {
        part = {
          id: crypto.randomUUID(),
          application_id: existing.id,
          opportunity_id: existing.opportunity_id,
          faculty_id: existing.faculty_id,
          participation_status: "confirmed",
          started_at: new Date().toISOString(),
          completed_at: null,
          outcome: null,
          outcome_reference: null,
          organizer_notes: validated.organizer_notes || "Faculty member accepted for collaborative engagement.",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      } else {
        part = {
          ...part,
          participation_status: "confirmed",
          organizer_notes: validated.organizer_notes || part.organizer_notes,
          updated_at: new Date().toISOString(),
        };
      }
      setStoreCollaborationParticipation(part);
      participation = part;
    }

    revalidatePath("/dashboard/industry/collaboration");
    revalidatePath("/dashboard/institution/collaboration");
    revalidatePath(`/dashboard/industry/collaboration/${opp.id}/applicants`);
    revalidatePath("/dashboard/faculty/opportunities");

    return { success: true, application: updatedApp, participation };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to review application";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 9. Record Collaboration Participation Outcome (Organizer Owner Only)
// ------------------------------------------------------------------------------
export async function recordCollaborationParticipationAction(rawInput: RecordCollaborationParticipationInput): Promise<{
  success: boolean;
  participation?: CollaborationParticipation;
  application?: FacultyCollaborationApplication;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Only organizing party can record participation outcomes." };
    }

    const validated = RecordCollaborationParticipationSchema.parse(rawInput);
    const app = getStoreFacultyApplicationById(validated.application_id);
    if (!app) {
      return { success: false, error: "Application not found." };
    }

    const opp = getStoreCollaborationOpportunityById(app.opportunity_id);
    if (!opp || opp.organizer_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this collaboration opportunity." };
    }

    if (app.status !== "accepted" && app.status !== "completed") {
      return { success: false, error: "Participation can only be recorded for accepted faculty members." };
    }

    let existingPart = getStoreParticipationByApplicationId(app.id);
    const now = new Date().toISOString();

    const updatedPart: CollaborationParticipation = {
      id: existingPart?.id || crypto.randomUUID(),
      application_id: app.id,
      opportunity_id: app.opportunity_id,
      faculty_id: app.faculty_id,
      participation_status: validated.participation_status,
      started_at: existingPart?.started_at || now,
      completed_at: validated.participation_status === "completed" ? now : existingPart?.completed_at || null,
      outcome: validated.outcome,
      outcome_reference: validated.outcome_reference || existingPart?.outcome_reference || `OUTCOME-AYUSH-${Date.now().toString().slice(-6)}`,
      organizer_notes: validated.organizer_notes || existingPart?.organizer_notes || null,
      created_at: existingPart?.created_at || now,
      updated_at: now,
    };

    setStoreCollaborationParticipation(updatedPart);

    // If completed, transition application to 'completed'
    let updatedApp = app;
    if (validated.participation_status === "completed") {
      updatedApp = {
        ...app,
        status: "completed",
        updated_at: now,
      };
      setStoreFacultyApplication(updatedApp);
    }

    revalidatePath("/dashboard/industry/collaboration");
    revalidatePath("/dashboard/institution/collaboration");
    revalidatePath("/dashboard/faculty/opportunities");
    revalidatePath("/dashboard/faculty");

    return { success: true, participation: updatedPart, application: updatedApp };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to record participation";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 10. Get Faculty Collaboration Summary & Applications
// ------------------------------------------------------------------------------
export async function getFacultyCollaborationSummaryAction(): Promise<{
  success: boolean;
  summary?: FacultyCollaborationSummary;
  applications?: FacultyCollaborationApplicationDetail[];
  error?: string;
}> {
  try {
    const profile = await requireRole("faculty");
    const apps = getStoreFacultyApplications(profile.id);
    const summary = calculateFacultyCollaborationSummary(apps);

    const detailed: FacultyCollaborationApplicationDetail[] = apps.map((a) => {
      const opp = getStoreCollaborationOpportunityById(a.opportunity_id);
      const part = getStoreParticipationByApplicationId(a.id);
      return {
        ...a,
        opportunity: {
          ...opp!,
          skills: getStoreCollaborationSkills(a.opportunity_id),
        },
        faculty: profile,
        participation: part,
      };
    }).filter((d) => d.opportunity !== null);

    return { success: true, summary, applications: detailed };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load faculty collaboration summary";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 11. Get Opportunity Applicants (Organizer Owner Only)
// ------------------------------------------------------------------------------
export async function getOpportunityApplicantsAction(opportunityId: string): Promise<{
  success: boolean;
  opportunity?: CollaborationOpportunityWithSkills;
  applicants?: (FacultyCollaborationApplication & { faculty: Partial<Profile>; participation?: CollaborationParticipation | null })[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Access denied." };
    }

    const opp = getStoreCollaborationOpportunityById(opportunityId);
    if (!opp || opp.organizer_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this collaboration opportunity." };
    }

    const rawApplicants = getStoreOpportunityApplicants(opportunityId);
    const applicants = rawApplicants.map((app) => {
      const part = getStoreParticipationByApplicationId(app.id);
      return {
        ...app,
        faculty: {
          id: app.faculty_id,
          full_name: app.faculty_id.includes("21")
            ? "Prof. K. Ramachandran"
            : app.faculty_id.includes("22")
            ? "Dr. Vandana Joshi"
            : app.faculty_id.includes("23")
            ? "Dr. Ishwar Basavaraddi"
            : app.faculty_id.includes("24")
            ? "Prof. Abdul Mannan"
            : "Dr. R. Meenakshi",
          bio: app.specialization || "Faculty Academician",
          role: "faculty" as const,
        },
        participation: part,
      };
    });

    return {
      success: true,
      opportunity: {
        ...opp,
        skills: getStoreCollaborationSkills(opportunityId),
      },
      applicants,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load opportunity applicants";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 12. Get Organizer Collaboration Summary
// ------------------------------------------------------------------------------
export async function getOrganizerCollaborationSummaryAction(): Promise<{
  success: boolean;
  summary?: OrganizerCollaborationSummary;
  opportunities?: CollaborationOpportunityWithSkills[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || (profile.role !== "industry" && profile.role !== "institution")) {
      return { success: false, error: "Unauthorized: Access denied." };
    }

    const opportunities = getStoreCollaborationOpportunities({
      organizer_profile_id: profile.id,
    });

    const allApplicants = opportunities.flatMap((o) => getStoreOpportunityApplicants(o.id));
    const summary = calculateOrganizerCollaborationSummary(opportunities, allApplicants);

    const withSkills: CollaborationOpportunityWithSkills[] = opportunities.map((o) => ({
      ...o,
      skills: getStoreCollaborationSkills(o.id),
      applicantCount: getStoreOpportunityApplicants(o.id).length,
    }));

    return {
      success: true,
      summary,
      opportunities: withSkills,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load organizer summary";
    return { success: false, error: msg };
  }
}

"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import {
  saveOpportunitySchema,
  initiateApplicationSchema,
  markAppliedSchema,
  updateApplicationStatusSchema,
  updateStudentNotesSchema,
  withdrawApplicationSchema,
  isValidApplicationTransition,
} from "@/lib/validation/application";
import { getOpportunityDetailAction } from "@/lib/opportunity/actions";
import { isDemoApplyOverrideEligible } from "@/lib/config/demo-mode";
import {
  getStoreApplicationsByStudent,
  getStoreApplicationById,
  getStoreApplicationByStudentAndOpportunity,
  setStoreApplication,
  calculateApplicationSummary,
  generateApplicationTimeline,
} from "./application-store";
import type {
  StudentApplication,
  ApplicationStatus,
  ApplicationStatusSummary,
  ApplicationTimelineEvent,
  OpportunityWithSkills,
  OpportunityMatchResult,
} from "@/types/domain";

/**
 * Helper to ensure student role authentication
 */
async function requireStudentAuth() {
  const profile = await getCurrentProfile();
  if (!profile) {
    throw new Error("[AUTH_REQUIRED]: Authentication required to access application tracking.");
  }
  if (profile.role !== "student") {
    throw new Error("[ACCESS_DENIED]: Application tracking is exclusive to student accounts.");
  }
  return profile;
}

/**
 * 1. Save an opportunity to student tracking
 */
export async function saveOpportunityAction(opportunityId: string): Promise<{
  success: boolean;
  application?: StudentApplication;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    saveOpportunitySchema.parse({ opportunityId });
    const supabase = await createClient();

    // Check if opportunity exists
    const { data: opp, error: oppErr } = await supabase
      .from("opportunities")
      .select("id, title, company_name")
      .eq("id", opportunityId)
      .single();

    if (oppErr || !opp) {
      return { success: false, error: "Opportunity not found." };
    }

    // Check if application already exists in DB or store
    let existingApp = getStoreApplicationByStudentAndOpportunity(profile.id, opportunityId);

    if (!existingApp) {
      // Try querying Supabase
      try {
        const { data: dbApp } = await supabase
          .from("student_applications")
          .select("*")
          .eq("student_id", profile.id)
          .eq("opportunity_id", opportunityId)
          .maybeSingle();

        if (dbApp) {
          existingApp = dbApp as StudentApplication;
        }
      } catch {
        // Fallback to store
      }
    }

    if (existingApp) {
      // If previously withdrawn, re-activate to saved
      if (existingApp.status === "withdrawn") {
        existingApp.status = "saved";
        existingApp.updated_at = new Date().toISOString();
        setStoreApplication(existingApp);
      }
      return { success: true, application: existingApp };
    }

    const newApp: StudentApplication = {
      id: crypto.randomUUID(),
      student_id: profile.id,
      opportunity_id: opportunityId,
      status: "saved",
      source_route: null,
      application_url_snapshot: null,
      application_email_snapshot: null,
      student_notes: null,
      applied_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Save to store
    setStoreApplication(newApp);

    // Attempt writing to Supabase
    try {
      await supabase.from("student_applications").upsert(newApp);
    } catch {
      // Handled by store
    }

    return { success: true, application: newApp };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save opportunity",
    };
  }
}

/**
 * 2. Initiate Direct Apply Route with Server-Side Readiness Enforcement
 */
export async function initiateApplicationAction(opportunityId: string): Promise<{
  success: boolean;
  application?: StudentApplication;
  routeType?: "email" | "url";
  targetUrl?: string;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    initiateApplicationSchema.parse({ opportunityId });

    // CRITICAL: Recompute server-side application readiness
    const oppDetailRes = await getOpportunityDetailAction(opportunityId);
    if (!oppDetailRes.success || !oppDetailRes.opportunity || !oppDetailRes.match) {
      return {
        success: false,
        error: oppDetailRes.error || "Failed to evaluate opportunity readiness.",
      };
    }

    const { opportunity, match } = oppDetailRes;
    const isDemoOverride = isDemoApplyOverrideEligible(opportunity);

    // Hard Gate: Application readiness MUST be true UNLESS authorized demo opportunity override applies
    if (!match.applicationReady && !isDemoOverride) {
      return {
        success: false,
        error: `[APPLICATION_GATE_LOCKED]: Direct Apply requires 100% prerequisite application readiness. Current match is ${match.matchScore}%. Reasons: ${match.blockers.join("; ")}`,
      };
    }

    // Determine application route
    const emailRecipient = opportunity.application_email;
    const careerPageUrl = opportunity.application_url?.startsWith("http")
      ? opportunity.application_url
      : null;

    if (!emailRecipient && !careerPageUrl) {
      return {
        success: false,
        error: "[NO_APPLICATION_ROUTE]: This opportunity has no configured application email or career URL.",
      };
    }

    let routeType: "email" | "url" = "url";
    let targetUrl = "";

    if (emailRecipient) {
      routeType = "email";
      const emailSubject = encodeURIComponent(
        `Application for ${opportunity.title} via AYUSH SkillBridge`
      );
      const emailBody = encodeURIComponent(
        `Dear Hiring Team,\n\nI am writing to submit my application for the "${opportunity.title}" position at ${opportunity.company_name}.\n\nMy AYUSH SkillBridge profile has achieved 100% prerequisite application readiness with verified skill assessments.\n\nThank you.\n`
      );
      targetUrl = `mailto:${emailRecipient}?subject=${emailSubject}&body=${emailBody}`;
    } else if (careerPageUrl) {
      routeType = "url";
      targetUrl = careerPageUrl;
    }

    // Check or create application record
    let app = getStoreApplicationByStudentAndOpportunity(profile.id, opportunityId);

    const now = new Date().toISOString();
    if (!app) {
      app = {
        id: crypto.randomUUID(),
        student_id: profile.id,
        opportunity_id: opportunityId,
        status: "initiated",
        source_route: routeType,
        application_email_snapshot: emailRecipient || null,
        application_url_snapshot: careerPageUrl || null,
        student_notes: null,
        applied_at: null,
        created_at: now,
        updated_at: now,
      };
    } else {
      // If already applied or further in funnel, do not downgrade status
      if (app.status === "saved" || app.status === "withdrawn") {
        app.status = "initiated";
      }
      app.source_route = routeType;
      app.application_email_snapshot = emailRecipient || null;
      app.application_url_snapshot = careerPageUrl || null;
      app.updated_at = now;
    }

    // Save in store
    setStoreApplication(app);

    // Attempt DB write
    try {
      const supabase = await createClient();
      await supabase.from("student_applications").upsert(app);
    } catch {
      // Store persisted
    }

    return {
      success: true,
      application: app,
      routeType,
      targetUrl,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to initiate application route",
    };
  }
}

/**
 * 3. Mark Application as Applied (Student Confirmation)
 */
export async function markAsAppliedAction(params: {
  opportunityId?: string;
  applicationId?: string;
  studentNotes?: string;
}): Promise<{
  success: boolean;
  application?: StudentApplication;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    markAppliedSchema.parse(params);

    let app: StudentApplication | null = null;
    if (params.applicationId) {
      app = getStoreApplicationById(params.applicationId, profile.id);
    } else if (params.opportunityId) {
      app = getStoreApplicationByStudentAndOpportunity(profile.id, params.opportunityId);
    }

    if (!app && params.opportunityId) {
      // Automatically create initiated record then transition to applied
      const initRes = await initiateApplicationAction(params.opportunityId);
      if (!initRes.success || !initRes.application) {
        return { success: false, error: initRes.error || "Cannot apply to opportunity." };
      }
      app = initRes.application;
    }

    if (!app) {
      return { success: false, error: "Application tracking record not found." };
    }

    // Verify ownership
    if (app.student_id !== profile.id) {
      return { success: false, error: "[UNAUTHORIZED]: Cannot modify another student's application." };
    }

    // Valid transition check
    if (
      app.status !== "saved" &&
      app.status !== "initiated" &&
      app.status !== "applied"
    ) {
      return {
        success: false,
        error: `Cannot mark as applied from current status "${app.status}".`,
      };
    }

    const now = new Date().toISOString();
    app.status = "applied";
    app.applied_at = app.applied_at || now;
    app.updated_at = now;
    if (params.studentNotes !== undefined) {
      app.student_notes = params.studentNotes;
    }

    setStoreApplication(app);

    // Attempt DB write
    try {
      const supabase = await createClient();
      await supabase.from("student_applications").upsert(app);
    } catch {
      // Handled by store
    }

    return { success: true, application: app };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to mark as applied",
    };
  }
}

/**
 * 4. Update Application Status (Personal Tracking Lifecycle)
 */
export async function updateApplicationStatusAction(params: {
  applicationId: string;
  newStatus: ApplicationStatus;
  studentNotes?: string;
}): Promise<{
  success: boolean;
  application?: StudentApplication;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    updateApplicationStatusSchema.parse(params);

    const app = getStoreApplicationById(params.applicationId, profile.id);
    if (!app) {
      return { success: false, error: "Application not found or unauthorized." };
    }

    // Validate Transition Matrix
    if (!isValidApplicationTransition(app.status, params.newStatus)) {
      return {
        success: false,
        error: `[INVALID_TRANSITION]: Cannot transition status from "${app.status}" to "${params.newStatus}".`,
      };
    }

    const now = new Date().toISOString();
    app.status = params.newStatus;
    app.updated_at = now;
    if (params.newStatus === "applied" && !app.applied_at) {
      app.applied_at = now;
    }
    if (params.studentNotes !== undefined) {
      app.student_notes = params.studentNotes;
    }

    setStoreApplication(app);

    try {
      const supabase = await createClient();
      await supabase.from("student_applications").upsert(app);
    } catch {
      // Handled
    }

    return { success: true, application: app };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update application status",
    };
  }
}

/**
 * 5. Update Student Personal Notes
 */
export async function updateStudentNotesAction(params: {
  applicationId: string;
  studentNotes: string;
}): Promise<{
  success: boolean;
  application?: StudentApplication;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    updateStudentNotesSchema.parse(params);

    const app = getStoreApplicationById(params.applicationId, profile.id);
    if (!app) {
      return { success: false, error: "Application not found or unauthorized." };
    }

    app.student_notes = params.studentNotes;
    app.updated_at = new Date().toISOString();
    setStoreApplication(app);

    try {
      const supabase = await createClient();
      await supabase.from("student_applications").upsert(app);
    } catch {
      // Handled
    }

    return { success: true, application: app };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update notes",
    };
  }
}

/**
 * 6. Withdraw Application
 */
export async function withdrawApplicationAction(applicationId: string): Promise<{
  success: boolean;
  application?: StudentApplication;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    withdrawApplicationSchema.parse({ applicationId });

    const app = getStoreApplicationById(applicationId, profile.id);
    if (!app) {
      return { success: false, error: "Application not found or unauthorized." };
    }

    app.status = "withdrawn";
    app.updated_at = new Date().toISOString();
    setStoreApplication(app);

    try {
      const supabase = await createClient();
      await supabase.from("student_applications").upsert(app);
    } catch {
      // Handled
    }

    return { success: true, application: app };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to withdraw application",
    };
  }
}

/**
 * 7. Get All Tracked Applications for Current Student
 */
export async function getStudentApplicationsAction(filterStatus?: string): Promise<{
  success: boolean;
  applications?: (StudentApplication & {
    opportunity?: OpportunityWithSkills;
    matchScore?: number;
    applicationReady?: boolean;
  })[];
  summary?: ApplicationStatusSummary;
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    const rawApps = getStoreApplicationsByStudent(profile.id, filterStatus);

    // Fetch opportunity details to enrich rows
    const supabase = await createClient();
    const { data: opps } = await supabase
      .from("opportunities")
      .select("*, opportunity_skills (*, skills (*))");

    const oppMap = new Map<string, OpportunityWithSkills>();
    for (const o of opps || []) {
      oppMap.set(o.id, {
        ...o,
        skills: (o.opportunity_skills as unknown[]) || [],
      } as unknown as OpportunityWithSkills);
    }

    // Enrich applications
    const enriched = rawApps.map((app) => {
      const opp = oppMap.get(app.opportunity_id);
      return {
        ...app,
        opportunity: opp,
        matchScore: app.status === "applied" || app.status === "shortlisted" || app.status === "interview" ? 100 : 75,
        applicationReady: app.status === "applied" || app.status === "shortlisted" || app.status === "interview",
      };
    });

    const allStudentApps = getStoreApplicationsByStudent(profile.id);
    const summary = calculateApplicationSummary(allStudentApps);

    return {
      success: true,
      applications: enriched,
      summary,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load student applications",
    };
  }
}

/**
 * 8. Get Application Detail with Timeline & Readiness
 */
export async function getApplicationDetailAction(applicationId: string): Promise<{
  success: boolean;
  application?: StudentApplication;
  opportunity?: OpportunityWithSkills;
  match?: OpportunityMatchResult;
  timeline?: ApplicationTimelineEvent[];
  error?: string;
}> {
  try {
    const profile = await requireStudentAuth();
    const app = getStoreApplicationById(applicationId, profile.id);

    if (!app) {
      return { success: false, error: "Application tracking record not found." };
    }

    // Fetch opportunity detail
    const oppRes = await getOpportunityDetailAction(app.opportunity_id);
    if (!oppRes.success || !oppRes.opportunity) {
      return { success: false, error: "Associated opportunity details unavailable." };
    }

    const timeline = generateApplicationTimeline(app);

    return {
      success: true,
      application: app,
      opportunity: oppRes.opportunity,
      match: oppRes.match,
      timeline,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load application detail",
    };
  }
}

/**
 * 9. Get Single Opportunity Tracking Status for Current Student
 */
export async function getOpportunityApplicationStatusAction(opportunityId: string): Promise<{
  success: boolean;
  application: StudentApplication | null;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: true, application: null };
    }

    const app = getStoreApplicationByStudentAndOpportunity(profile.id, opportunityId);
    return { success: true, application: app };
  } catch {
    return { success: true, application: null };
  }
}

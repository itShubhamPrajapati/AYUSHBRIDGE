"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import {
  calculateInternshipProgress,
  validateInternshipCompletionPrerequisites,
  generateCompletionReference,
} from "./progress-calculator";
import {
  assignMentorSchema,
  createMilestoneSchema,
  updateMilestoneProgressSchema,
  submitMentorFeedbackSchema,
  completeInternshipSchema,
} from "./validation";
import { revalidatePath } from "next/cache";

/**
 * Initiates an internship participation record when a student application reaches 'selected'
 */
export async function initiateInternshipParticipationAction(applicationId: string) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized. Please sign in." };
    }

    const supabase = await createClient();

    // 1. Fetch application
    const { data: app, error: appErr } = await supabase
      .from("student_applications")
      .select("id, student_id, opportunity_id, status, opportunities(id, company_name, title, employer_id, duration)")
      .eq("id", applicationId)
      .single();

    if (appErr || !app) {
      return { success: false, error: "Application not found." };
    }

    // Verify authorized party (admin or opportunity employer)
    const opp = app.opportunities as unknown as { id: string; employer_id: string; title: string };
    if (profile.role !== "admin" && profile.id !== opp?.employer_id) {
      return { success: false, error: "Unauthorized to initiate internship for this application." };
    }

    // 2. Check existing participation
    const { data: existing } = await supabase
      .from("internship_participations")
      .select("id")
      .eq("application_id", applicationId)
      .maybeSingle();

    if (existing) {
      return { success: true, participationId: existing.id, isExisting: true };
    }

    // 3. Create participation record
    const { data: part, error: insertErr } = await supabase
      .from("internship_participations")
      .insert({
        application_id: applicationId,
        student_id: app.student_id,
        opportunity_id: app.opportunity_id,
        industry_profile_id: opp.employer_id || profile.id,
        status: "active",
        overall_progress_percent: 0,
      })
      .select()
      .single();

    if (insertErr || !part) {
      return { success: false, error: insertErr?.message || "Failed to create internship participation." };
    }

    // 4. Create standard starter milestones
    const starterMilestones = [
      { participation_id: part.id, title: "Onboarding & Clinical Safety Protocol Briefing", sequence: 1, weight: 1, status: "in_progress" },
      { participation_id: part.id, title: "Mid-Term Competency Execution & Patient Case Studies", sequence: 2, weight: 2, status: "pending" },
      { participation_id: part.id, title: "Final Clinical Documentation & Project Presentation", sequence: 3, weight: 2, status: "pending" },
    ];

    await supabase.from("internship_milestones").insert(starterMilestones);

    revalidatePath("/dashboard/student/internships");
    revalidatePath("/dashboard/industry/internships");

    return { success: true, participationId: part.id };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Internal server error" };
  }
}

/**
 * Fetches all internships for the authenticated student
 */
export async function getStudentInternshipsAction() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized", data: [] };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("internship_participations")
      .select(`
        id,
        status,
        overall_progress_percent,
        start_date,
        expected_end_date,
        final_score,
        completion_reference,
        created_at,
        opportunities (
          id,
          title,
          company_name,
          location,
          opportunity_type
        ),
        mentor_profile:profiles!internship_participations_mentor_profile_id_fkey (
          id,
          full_name,
          email
        ),
        internship_milestones (
          id,
          title,
          status,
          sequence,
          weight
        ),
        internship_mentor_feedback (
          id,
          overall_score,
          review_period,
          created_at
        )
      `)
      .eq("student_id", profile.id)
      .order("created_at", { ascending: false });

    if (error) {
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error", data: [] };
  }
}

/**
 * Fetches single internship detail for student
 */
export async function getStudentInternshipDetailAction(id: string) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("internship_participations")
      .select(`
        *,
        opportunities (
          id,
          title,
          company_name,
          location,
          opportunity_type,
          description
        ),
        mentor_profile:profiles!internship_participations_mentor_profile_id_fkey (
          id,
          full_name,
          email
        ),
        internship_milestones (
          *
        ),
        internship_mentor_feedback (
          *
        ),
        internship_completion_records (
          *
        )
      `)
      .eq("id", id)
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || "Internship not found." };
    }

    // Security check: student can only view own internship (unless admin/mentor)
    if (profile.role === "student" && data.student_id !== profile.id) {
      return { success: false, error: "Unauthorized to access this internship record." };
    }

    return { success: true, data };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Fetches all internships for an industry recruiter/mentor
 */
export async function getIndustryInternshipsAction() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized", data: [] };
    }

    const supabase = await createClient();
    let query = supabase
      .from("internship_participations")
      .select(`
        id,
        status,
        overall_progress_percent,
        start_date,
        expected_end_date,
        final_score,
        completion_reference,
        created_at,
        student:profiles!internship_participations_student_id_fkey (
          id,
          full_name,
          email
        ),
        opportunities (
          id,
          title,
          company_name
        ),
        mentor_profile:profiles!internship_participations_mentor_profile_id_fkey (
          id,
          full_name
        ),
        internship_milestones (
          id,
          status,
          weight
        ),
        internship_mentor_feedback (
          id,
          overall_score
        )
      `)
      .order("created_at", { ascending: false });

    if (profile.role === "industry") {
      query = query.or(`industry_profile_id.eq.${profile.id},mentor_profile_id.eq.${profile.id}`);
    } else if (profile.role === "faculty") {
      query = query.eq("mentor_profile_id", profile.id);
    }

    const { data, error } = await query;
    if (error) {
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error", data: [] };
  }
}

/**
 * Fetches single internship management detail for industry / mentor
 */
export async function getIndustryInternshipDetailAction(id: string) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("internship_participations")
      .select(`
        *,
        student:profiles!internship_participations_student_id_fkey (
          id,
          full_name,
          email
        ),
        opportunities (
          id,
          title,
          company_name,
          location,
          opportunity_type
        ),
        mentor_profile:profiles!internship_participations_mentor_profile_id_fkey (
          id,
          full_name,
          email
        ),
        internship_milestones (
          *
        ),
        internship_mentor_feedback (
          *
        ),
        internship_completion_records (
          *
        )
      `)
      .eq("id", id)
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || "Internship not found." };
    }

    // Verify ownership or mentor assignment
    if (
      profile.role !== "admin" &&
      data.industry_profile_id !== profile.id &&
      data.mentor_profile_id !== profile.id
    ) {
      return { success: false, error: "Unauthorized to manage this internship." };
    }

    return { success: true, data };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Assigns an authorized mentor to an active internship
 */
export async function assignInternshipMentorAction(input: unknown) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = assignMentorSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const { participationId, mentorProfileId } = parsed.data;
    const supabase = await createClient();

    // Verify participation ownership
    const { data: part, error: partErr } = await supabase
      .from("internship_participations")
      .select("id, industry_profile_id, student_id")
      .eq("id", participationId)
      .single();

    if (partErr || !part) {
      return { success: false, error: "Internship record not found." };
    }

    if (profile.role !== "admin" && part.industry_profile_id !== profile.id) {
      return { success: false, error: "Only the industry organizer or admin can assign mentors." };
    }

    if (mentorProfileId === part.student_id) {
      return { success: false, error: "Student cannot be assigned as their own mentor." };
    }

    // Update mentor
    const { error: updateErr } = await supabase
      .from("internship_participations")
      .update({
        mentor_profile_id: mentorProfileId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", participationId);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    revalidatePath(`/dashboard/industry/internships/${participationId}`);
    revalidatePath(`/dashboard/student/internships/${participationId}`);

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Creates a new milestone for an internship
 */
export async function createMilestoneAction(input: unknown) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = createMilestoneSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid milestone input" };
    }

    const { participationId, title, description, sequence, weight, targetDate } = parsed.data;
    const supabase = await createClient();

    // Verify participation
    const { data: part, error: partErr } = await supabase
      .from("internship_participations")
      .select("id, industry_profile_id, mentor_profile_id")
      .eq("id", participationId)
      .single();

    if (partErr || !part) {
      return { success: false, error: "Internship record not found." };
    }

    if (
      profile.role !== "admin" &&
      part.industry_profile_id !== profile.id &&
      part.mentor_profile_id !== profile.id
    ) {
      return { success: false, error: "Unauthorized to add milestones to this internship." };
    }

    const { data: milestone, error: insertErr } = await supabase
      .from("internship_milestones")
      .insert({
        participation_id: participationId,
        title,
        description: description || null,
        sequence,
        weight,
        target_date: targetDate || null,
        status: "pending",
        progress_percent: 0,
      })
      .select()
      .single();

    if (insertErr || !milestone) {
      return { success: false, error: insertErr?.message || "Failed to create milestone." };
    }

    revalidatePath(`/dashboard/industry/internships/${participationId}`);
    revalidatePath(`/dashboard/student/internships/${participationId}`);

    return { success: true, milestone };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Updates milestone progress and notes (student or mentor) and updates overall progress
 */
export async function updateMilestoneProgressAction(input: unknown) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = updateMilestoneProgressSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid progress update" };
    }

    const { milestoneId, status, progressPercent, studentNotes } = parsed.data;
    const supabase = await createClient();

    // 1. Fetch milestone with participation
    const { data: m, error: mErr } = await supabase
      .from("internship_milestones")
      .select("id, participation_id, status, weight, internship_participations(id, student_id, industry_profile_id, mentor_profile_id)")
      .eq("id", milestoneId)
      .single();

    if (mErr || !m) {
      return { success: false, error: "Milestone not found." };
    }

    const part = m.internship_participations as unknown as {
      id: string;
      student_id: string;
      industry_profile_id: string;
      mentor_profile_id: string | null;
    };

    const isStudent = profile.id === part.student_id;
    const isMentor = profile.id === part.mentor_profile_id || profile.id === part.industry_profile_id || profile.role === "admin";

    if (!isStudent && !isMentor) {
      return { success: false, error: "Unauthorized to modify this milestone." };
    }

    // 2. Update milestone
    const updatePayload: Record<string, unknown> = {
      status,
      progress_percent: status === "completed" ? 100 : (progressPercent ?? (status === "in_progress" ? 50 : 0)),
      updated_at: new Date().toISOString(),
    };

    if (status === "completed") {
      updatePayload.completed_at = new Date().toISOString();
    }
    if (studentNotes !== undefined) {
      updatePayload.student_notes = studentNotes;
    }

    const { error: updateErr } = await supabase
      .from("internship_milestones")
      .update(updatePayload)
      .eq("id", milestoneId);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    // 3. Recalculate overall progress deterministically
    const { data: allMilestones } = await supabase
      .from("internship_milestones")
      .select("id, status, weight")
      .eq("participation_id", part.id);

    const overallProgress = calculateInternshipProgress(
      (allMilestones || []).map((ms) => ({
        status: ms.id === milestoneId ? status : ms.status as "pending" | "in_progress" | "completed" | "blocked",
        weight: ms.weight,
      }))
    );

    await supabase
      .from("internship_participations")
      .update({
        overall_progress_percent: overallProgress,
        updated_at: new Date().toISOString(),
      })
      .eq("id", part.id);

    revalidatePath(`/dashboard/student/internships/${part.id}`);
    revalidatePath(`/dashboard/industry/internships/${part.id}`);

    return { success: true, overallProgress };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Submits structured periodic mentor evaluation feedback
 */
export async function submitMentorFeedbackAction(input: unknown) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = submitMentorFeedbackSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid evaluation input" };
    }

    const data = parsed.data;
    const supabase = await createClient();

    // Verify participation and mentor authorization
    const { data: part, error: partErr } = await supabase
      .from("internship_participations")
      .select("id, mentor_profile_id, industry_profile_id")
      .eq("id", data.participationId)
      .single();

    if (partErr || !part) {
      return { success: false, error: "Internship not found." };
    }

    const isAssignedMentor = profile.id === part.mentor_profile_id || profile.id === part.industry_profile_id || profile.role === "admin";
    if (!isAssignedMentor) {
      return { success: false, error: "Unauthorized. Only the assigned mentor or organizer can submit feedback." };
    }

    // Compute composite overall score deterministically if not explicitly provided
    const compositeScore = Math.round(
      (data.technicalScore +
        data.professionalismScore +
        data.communicationScore +
        data.disciplineScore +
        data.problemSolvingScore) /
        5
    );

    const { error: insertErr } = await supabase
      .from("internship_mentor_feedback")
      .insert({
        participation_id: data.participationId,
        mentor_profile_id: profile.id,
        milestone_id: data.milestoneId || null,
        review_period: data.reviewPeriod,
        technical_score: data.technicalScore,
        professionalism_score: data.professionalismScore,
        communication_score: data.communicationScore,
        discipline_score: data.disciplineScore,
        problem_solving_score: data.problemSolvingScore,
        overall_score: data.overallScore ?? compositeScore,
        feedback: data.feedback,
        strengths: data.strengths,
        improvement_areas: data.improvementAreas,
      });

    if (insertErr) {
      return { success: false, error: insertErr.message };
    }

    revalidatePath(`/dashboard/industry/internships/${data.participationId}`);
    revalidatePath(`/dashboard/student/internships/${data.participationId}`);

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

/**
 * Concludes the internship and writes a permanent completion record
 */
export async function completeInternshipAction(input: unknown) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = completeInternshipSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid completion data" };
    }

    const { participationId, finalScore, outcome, finalFeedback } = parsed.data;
    const supabase = await createClient();

    // 1. Fetch full participation context
    const { data: part, error: partErr } = await supabase
      .from("internship_participations")
      .select(`
        id,
        status,
        student_id,
        opportunity_id,
        industry_profile_id,
        mentor_profile_id,
        internship_milestones (
          id,
          status,
          weight
        ),
        internship_mentor_feedback (
          id,
          overall_score
        )
      `)
      .eq("id", participationId)
      .single();

    if (partErr || !part) {
      return { success: false, error: "Internship record not found." };
    }

    // Security check: Only authorized organizer, mentor, or admin
    if (
      profile.role !== "admin" &&
      part.industry_profile_id !== profile.id &&
      part.mentor_profile_id !== profile.id
    ) {
      return { success: false, error: "Unauthorized. Students cannot mark their own internship complete." };
    }

    // 2. Validate prerequisites
    const prereq = validateInternshipCompletionPrerequisites({
      status: part.status,
      milestones: (part.internship_milestones || []).map((m) => ({
        status: m.status as "pending" | "in_progress" | "completed" | "blocked",
        weight: m.weight,
      })),
      hasMentorReview: (part.internship_mentor_feedback || []).length > 0,
      overallScore: finalScore,
    });

    if (!prereq.eligible) {
      return { success: false, error: `Prerequisites not met: ${prereq.blockers.join(" ")}` };
    }

    // 3. Generate reference
    const completionReference = generateCompletionReference({
      studentId: part.student_id,
      opportunityId: part.opportunity_id,
    });

    // 4. Create Completion Record
    const { error: compErr } = await supabase
      .from("internship_completion_records")
      .insert({
        participation_id: participationId,
        student_id: part.student_id,
        verified_by: profile.id,
        completion_reference: completionReference,
        final_score: finalScore,
        outcome,
        final_feedback: finalFeedback,
      });

    if (compErr) {
      return { success: false, error: compErr.message };
    }

    // 5. Update participation status
    const { error: updateErr } = await supabase
      .from("internship_participations")
      .update({
        status: "completed",
        overall_progress_percent: 100,
        final_score: finalScore,
        actual_end_date: new Date().toISOString(),
        completion_reference: completionReference,
        completion_notes: finalFeedback,
        updated_at: new Date().toISOString(),
      })
      .eq("id", participationId);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    revalidatePath(`/dashboard/student/internships/${participationId}`);
    revalidatePath(`/dashboard/industry/internships/${participationId}`);
    revalidatePath(`/dashboard/student/portfolio`);

    return { success: true, completionReference };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Server error" };
  }
}

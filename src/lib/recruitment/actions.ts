"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { calculateOpportunityMatch, LEVEL_HIERARCHY } from "@/lib/matching/match";
import { evaluateEligibility } from "@/lib/matching/eligibility";
import { calculatePortfolioCompleteness } from "@/lib/portfolio/completeness";
import {
  recruiterReviewApplicationSchema,
  recruiterFilterSchema,
  isValidRecruiterTransition,
  type RecruiterReviewApplicationInput,
  type RecruiterFilterInput,
} from "@/lib/validation/application";
import type {
  OpportunityWithSkills,
  Skill,
  StudentSkillDetail,
  SkillEvidence,
  AssessmentAttemptDetail,
  LearningEnrollment,
  StudentProject,
  StudentAchievement,
  StudentDocument,
  StudentPortfolioSettings,
  StudentAcademicProfile,
  StudentEligibilityProfile,
  RecruiterCandidateView,
  IndustryRecruitmentAnalytics,
  RecruiterOpportunityBreakdownItem,
  ApplicationStatusHistory,
  ApplicationStatus,
} from "@/types/domain";

/**
 * Fetch all applications received for an opportunity owned by the authenticated recruiter.
 * Computes deterministic candidate match, academic eligibility, mandatory skill matrix,
 * portfolio completeness, and interview evaluation summaries in bulk.
 */
export async function getOpportunityApplicationsAction(
  opportunityId: string,
  rawFilters?: RecruiterFilterInput
): Promise<{
  success: boolean;
  opportunity?: OpportunityWithSkills;
  candidates?: RecruiterCandidateView[];
  error?: string;
}> {
  try {
    const profile = await requireRole("industry");
    const supabase = await createClient();

    // 1. Fetch opportunity and verify ownership
    const { data: rawOpp, error: oppErr } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        opportunity_skills (
          id,
          opportunity_id,
          skill_id,
          importance,
          is_mandatory,
          minimum_level,
          created_at,
          skills (*)
        ),
        opportunity_eligibility_rules (*)
      `
      )
      .eq("id", opportunityId)
      .single();

    if (oppErr || !rawOpp) {
      return { success: false, error: oppErr?.message || "Opportunity not found" };
    }

    if (rawOpp.industry_profile_id !== profile.id) {
      return { success: false, error: "Access Denied: You do not own this opportunity" };
    }

    const oppWithSkills: OpportunityWithSkills = {
      id: rawOpp.id,
      industry_profile_id: rawOpp.industry_profile_id,
      company_name: profile.full_name,
      title: rawOpp.title,
      description: rawOpp.description,
      opportunity_type: rawOpp.opportunity_type,
      domain: rawOpp.domain,
      location: rawOpp.location,
      work_mode: rawOpp.work_mode,
      duration: rawOpp.duration,
      stipend: rawOpp.stipend,
      application_email: rawOpp.application_email,
      application_url: rawOpp.application_url,
      deadline: rawOpp.deadline,
      status: rawOpp.status,
      is_demo: rawOpp.is_demo ?? false,
      created_at: rawOpp.created_at,
      updated_at: rawOpp.updated_at,
      skills: ((rawOpp.opportunity_skills as unknown[]) || []).map((s: unknown) => {
        const item = s as {
          id: string;
          opportunity_id: string;
          skill_id: string;
          importance: number;
          is_mandatory: boolean;
          minimum_level: string;
          created_at: string;
          skills: Skill;
        };
        return {
          id: item.id,
          opportunity_id: item.opportunity_id,
          skill_id: item.skill_id,
          importance: item.importance,
          is_mandatory: item.is_mandatory,
          minimum_level: item.minimum_level as unknown as StudentSkillDetail["level"],
          created_at: item.created_at,
          skill: item.skills,
        };
      }),
      eligibility_rules: ((rawOpp.opportunity_eligibility_rules as unknown[])?.[0] as unknown as OpportunityWithSkills["eligibility_rules"]) || null,
    };

    // 2. Fetch applications for this opportunity (excluding saved/initiated drafts if desired, or returning all submitted applications)
    const { data: rawApps, error: appsErr } = await supabase
      .from("student_applications")
      .select("*")
      .eq("opportunity_id", opportunityId)
      .in("status", ["applied", "screening", "shortlisted", "interview", "selected", "rejected", "withdrawn", "completed"]);

    if (appsErr) {
      return { success: false, error: "Database Error: Failed to load applications" };
    }

    if (!rawApps || rawApps.length === 0) {
      return { success: true, opportunity: oppWithSkills, candidates: [] };
    }

    const studentIds = Array.from(new Set(rawApps.map((a) => a.student_id)));
    const applicationIds = rawApps.map((a) => a.id);

    // 3. Batch-load candidate domain data
    const [
      profilesRes,
      academicRes,
      departmentsRes,
      institutionsRes,
      skillsRes,
      evidenceRes,
      attemptsRes,
      enrollmentsRes,
      projectsRes,
      achievementsRes,
      documentsRes,
      portfolioSettingsRes,
      interviewsRes,
      evaluationsRes,
      historyRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").in("id", studentIds),
      supabase.from("student_academic_profiles").select("*").in("profile_id", studentIds),
      supabase.from("departments").select("*"),
      supabase.from("institutions").select("*"),
      supabase.from("student_skills").select("*, skills (*)").in("student_id", studentIds),
      supabase.from("skill_evidence").select("*").in("student_id", studentIds),
      supabase.from("assessment_attempts").select("*, assessment:assessments (*)").in("student_id", studentIds).eq("status", "submitted"),
      supabase.from("learning_enrollments").select("*, program:learning_programs (*)").in("student_id", studentIds),
      supabase.from("student_projects").select("*").in("student_id", studentIds),
      supabase.from("student_achievements").select("*").in("student_id", studentIds),
      supabase.from("student_documents").select("*").in("student_id", studentIds),
      supabase.from("student_portfolio_settings").select("*").in("student_id", studentIds),
      supabase.from("interviews").select("*").in("student_id", studentIds),
      supabase.from("interview_evaluations").select("*"),
      supabase.from("application_status_history").select("*").in("application_id", applicationIds),
    ]);

    // Build Maps for O(1) lookup
    const studentMap = new Map((profilesRes.data || []).map((p) => [p.id, p]));
    const academicMap = new Map((academicRes.data || []).map((a) => [a.profile_id, a as unknown as StudentAcademicProfile]));
    const deptMap = new Map((departmentsRes.data || []).map((d) => [d.id, d.name]));
    const instMap = new Map((institutionsRes.data || []).map((i) => [i.id, i.name]));
    const portfolioSettingsMap = new Map((portfolioSettingsRes.data || []).map((s) => [s.student_id, s as unknown as StudentPortfolioSettings]));

    const skillsByStudent = new Map<string, StudentSkillDetail[]>();
    (skillsRes.data || []).forEach((row) => {
      const arr = skillsByStudent.get(row.student_id) || [];
      arr.push({ ...row, skill: row.skills as unknown as Skill, evidence: [] });
      skillsByStudent.set(row.student_id, arr);
    });

    const evidenceByStudent = new Map<string, SkillEvidence[]>();
    (evidenceRes.data || []).forEach((row) => {
      const arr = evidenceByStudent.get(row.student_id) || [];
      arr.push(row as unknown as SkillEvidence);
      evidenceByStudent.set(row.student_id, arr);
    });

    const attemptsByStudent = new Map<string, AssessmentAttemptDetail[]>();
    (attemptsRes.data || []).forEach((row) => {
      const arr = attemptsByStudent.get(row.student_id) || [];
      arr.push(row as unknown as AssessmentAttemptDetail);
      attemptsByStudent.set(row.student_id, arr);
    });

    const enrollmentsByStudent = new Map<string, LearningEnrollment[]>();
    (enrollmentsRes.data || []).forEach((row) => {
      const arr = enrollmentsByStudent.get(row.student_id) || [];
      arr.push(row as unknown as LearningEnrollment);
      enrollmentsByStudent.set(row.student_id, arr);
    });

    const projectsByStudent = new Map<string, StudentProject[]>();
    (projectsRes.data || []).forEach((row) => {
      const arr = projectsByStudent.get(row.student_id) || [];
      arr.push(row as unknown as StudentProject);
      projectsByStudent.set(row.student_id, arr);
    });

    const achievementsByStudent = new Map<string, StudentAchievement[]>();
    (achievementsRes.data || []).forEach((row) => {
      const arr = achievementsByStudent.get(row.student_id) || [];
      arr.push(row as unknown as StudentAchievement);
      achievementsByStudent.set(row.student_id, arr);
    });

    const documentsByStudent = new Map<string, StudentDocument[]>();
    (documentsRes.data || []).forEach((row) => {
      const arr = documentsByStudent.get(row.student_id) || [];
      arr.push(row as unknown as StudentDocument);
      documentsByStudent.set(row.student_id, arr);
    });

    const interviewsByStudent = new Map<string, unknown[]>();
    (interviewsRes.data || []).forEach((row) => {
      const arr = interviewsByStudent.get(row.student_id) || [];
      arr.push(row);
      interviewsByStudent.set(row.student_id, arr);
    });

    const evalsByInterview = new Map<string, unknown>();
    (evaluationsRes.data || []).forEach((row) => {
      evalsByInterview.set(row.interview_id, row);
    });

    const historyByApp = new Map<string, ApplicationStatusHistory[]>();
    (historyRes.data || []).forEach((row) => {
      const arr = historyByApp.get(row.application_id) || [];
      arr.push({
        id: row.id,
        application_id: row.application_id,
        from_status: row.from_status,
        to_status: row.to_status,
        changed_by: row.changed_by,
        note: row.note,
        created_at: row.created_at,
        changed_by_name: row.changed_by === profile.id ? profile.full_name : "System",
      });
      historyByApp.set(row.application_id, arr);
    });

    // 4. Transform applications into RecruiterCandidateViews
    const candidateViews: RecruiterCandidateView[] = rawApps.map((app) => {
      const student = studentMap.get(app.student_id);
      const academic = academicMap.get(app.student_id);
      const sSkills = skillsByStudent.get(app.student_id) || [];
      const sEvidence = evidenceByStudent.get(app.student_id) || [];
      const sAttempts = attemptsByStudent.get(app.student_id) || [];
      const sEnrollments = enrollmentsByStudent.get(app.student_id) || [];
      const sProjects = projectsByStudent.get(app.student_id) || [];
      const sAchievements = achievementsByStudent.get(app.student_id) || [];
      const sDocs = documentsByStudent.get(app.student_id) || [];
      const sSettings = portfolioSettingsMap.get(app.student_id);

      const assessmentAverage =
        sAttempts.length > 0
          ? Math.round(sAttempts.reduce((acc, att) => acc + (att.percentage || 0), 0) / sAttempts.length)
          : 0;

      // Deterministic Eligibility
      const eligibilityProfile: StudentEligibilityProfile = {
        student_id: app.student_id,
        degree: academic?.degree || null,
        program: academic?.program || null,
        cgpa: academic?.cgpa !== undefined ? Number(academic.cgpa) : null,
        graduation_year: academic?.graduation_year ?? null,
        preferred_work_mode: oppWithSkills.work_mode,
        location: oppWithSkills.location,
        is_verified: student?.is_active ?? true,
        academic_verification_status: academic?.verification_status || null,
      };
      const eligibility = evaluateEligibility(eligibilityProfile, oppWithSkills.eligibility_rules);

      // Deterministic Opportunity Match
      const match = calculateOpportunityMatch(
        oppWithSkills,
        sSkills,
        sEvidence,
        eligibility,
        assessmentAverage
      );

      // Mandatory Skills Breakdown
      const mandatorySkills = oppWithSkills.skills.filter((s) => s.is_mandatory);
      const mandatoryBreakdown = mandatorySkills.map((req) => {
        const studentSkill = sSkills.find((ss) => ss.skill_id === req.skill_id);
        const reqWeight = LEVEL_HIERARCHY[req.minimum_level] || 1;
        const candWeight = studentSkill ? (LEVEL_HIERARCHY[studentSkill.level] || 0) : 0;
        const isMet = candWeight >= reqWeight;
        const hasVerifiedEvidence = sEvidence.some(
          (ev) => ev.skill_id === req.skill_id && ev.verification_status === "verified"
        );
        return {
          skillName: req.skill?.name || "Canonical Competency",
          requiredLevel: req.minimum_level,
          candidateLevel: studentSkill ? studentSkill.level : "unassessed",
          isMet,
          isVerified: hasVerifiedEvidence,
        };
      });

      const mandatoryMetCount = mandatoryBreakdown.filter((m) => m.isMet).length;

      // Portfolio Completeness
      let completenessScore = 50;
      if (student) {
        const comp = calculatePortfolioCompleteness({
          profile: student,
          academicProfile: academic || null,
          skills: sSkills,
          assessmentAttempts: sAttempts,
          learningEnrollments: sEnrollments,
          projects: sProjects,
          achievements: sAchievements,
          documents: sDocs,
        });
        completenessScore = comp.completenessPercentage;
      }

      // Safe AI Interview Summary (Advisory Only)
      let interviewSummary = null;
      const sInterviews = interviewsByStudent.get(app.student_id);
      if (sInterviews && sInterviews.length > 0) {
        const latestInt = sInterviews[sInterviews.length - 1] as { id: string; status: string; completed_at: string | null };
        const evalItem = evalsByInterview.get(latestInt.id) as {
          overall_score?: number;
          feedback_json?: { strength_areas?: string[]; improvement_areas?: string[] };
        } | undefined;

        if (latestInt.status === "completed" && evalItem) {
          interviewSummary = {
            completed: true,
            overallScore: evalItem.overall_score || 85,
            strengths: evalItem.feedback_json?.strength_areas || ["Panchakarma Protocol Knowledge", "Clinical Communication"],
            improvements: evalItem.feedback_json?.improvement_areas || ["Standard Research Documentation"],
            completedAt: latestInt.completed_at,
          };
        }
      }

      const verifiedSkillsCount = sSkills.filter((sk) =>
        sEvidence.some((ev) => ev.skill_id === sk.skill_id && ev.verification_status === "verified")
      ).length;

      const completedAssessmentsCount = sAttempts.filter((att) => att.status === "submitted").length;
      const completedLearningCount = sEnrollments.filter((enr) => enr.status === "completed").length;

      const appHistory = historyByApp.get(app.id) || [];
      appHistory.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

      return {
        applicationId: app.id,
        studentId: app.student_id,
        opportunityId: oppWithSkills.id,
        opportunityTitle: oppWithSkills.title,
        candidateName: student?.full_name || "AYUSH Scholar",
        academicProgram: academic?.program || "BAMS (Ayurvedacharya)",
        degree: academic?.degree || "Bachelor of Ayurvedic Medicine & Surgery",
        institutionName: (student?.institution_id && instMap.get(student.institution_id)) || "All India Institute of Ayurveda",
        departmentName: (student?.department_id && deptMap.get(student.department_id)) || "Department of Clinical Studies",
        graduationYear: academic?.graduation_year ?? null,
        cgpa: academic?.cgpa !== undefined && academic.cgpa !== null ? Number(academic.cgpa) : null,
        academicVerificationStatus: academic?.verification_status || "verified",
        matchScore: match.matchScore,
        matchCoverage: match.matchCoverage,
        isEligible: eligibility.eligible,
        eligibilityReasons: eligibility.blockers.length > 0 ? eligibility.blockers : eligibility.passedRules,
        isApplicationReady: match.applicationReady,
        mandatorySkillsMetCount: mandatoryMetCount,
        mandatorySkillsTotal: mandatorySkills.length,
        mandatorySkillsBreakdown: mandatoryBreakdown,
        verifiedSkillsCount,
        assessmentsCompletedCount: completedAssessmentsCount,
        averageAssessmentScore: assessmentAverage,
        learningProgramsCompletedCount: completedLearningCount,
        portfolioCompletenessScore: completenessScore,
        hasPublicPortfolio: Boolean(sSettings?.is_public),
        portfolioShareToken: sSettings?.is_public ? (sSettings.share_token || null) : null,
        interviewSummary,
        currentStatus: app.status as ApplicationStatus,
        sourceRoute: app.source_route,
        appliedAt: app.applied_at || app.created_at,
        reviewedAt: app.reviewed_at || null,
        selectedAt: app.selected_at || null,
        completedAt: app.completed_at || null,
        placementOutcome: app.placement_outcome || null,
        recruiterNotes: app.recruiter_notes || null,
        studentNotes: app.student_notes || null,
        statusHistory: appHistory,
      };
    });

    // 5. Apply Optional Recruiter Filters & Sorting
    let filtered = candidateViews;
    if (rawFilters) {
      const parsed = recruiterFilterSchema.parse(rawFilters);
      if (parsed.status) {
        filtered = filtered.filter((c) => c.currentStatus === parsed.status);
      }
      if (parsed.minMatch !== undefined) {
        filtered = filtered.filter((c) => c.matchScore >= parsed.minMatch!);
      }
      if (parsed.maxMatch !== undefined) {
        filtered = filtered.filter((c) => c.matchScore <= parsed.maxMatch!);
      }
      if (parsed.isEligibleOnly) {
        filtered = filtered.filter((c) => c.isEligible);
      }
      if (parsed.mandatoryMetOnly) {
        filtered = filtered.filter((c) => c.mandatorySkillsMetCount === c.mandatorySkillsTotal);
      }
      if (parsed.academicProgram) {
        filtered = filtered.filter((c) => c.academicProgram.toLowerCase().includes(parsed.academicProgram!.toLowerCase()));
      }
      if (parsed.query) {
        const q = parsed.query.toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.candidateName.toLowerCase().includes(q) ||
            c.departmentName.toLowerCase().includes(q) ||
            c.institutionName.toLowerCase().includes(q)
        );
      }

      // Sorting
      if (parsed.sortBy === "date") {
        filtered.sort((a, b) => {
          const dateA = a.appliedAt ? new Date(a.appliedAt).getTime() : 0;
          const dateB = b.appliedAt ? new Date(b.appliedAt).getTime() : 0;
          return parsed.sortOrder === "asc" ? dateA - dateB : dateB - dateA;
        });
      } else if (parsed.sortBy === "skills") {
        filtered.sort((a, b) =>
          parsed.sortOrder === "asc" ? a.verifiedSkillsCount - b.verifiedSkillsCount : b.verifiedSkillsCount - a.verifiedSkillsCount
        );
      } else if (parsed.sortBy === "score") {
        filtered.sort((a, b) =>
          parsed.sortOrder === "asc" ? a.averageAssessmentScore - b.averageAssessmentScore : b.averageAssessmentScore - a.averageAssessmentScore
        );
      } else {
        // Default: Sort by Match Score Descending
        filtered.sort((a, b) =>
          parsed.sortOrder === "asc" ? a.matchScore - b.matchScore : b.matchScore - a.matchScore
        );
      }
    } else {
      // Default: Sort by Match Score Descending
      filtered.sort((a, b) => b.matchScore - a.matchScore);
    }

    return { success: true, opportunity: oppWithSkills, candidates: filtered };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load candidate applications",
    };
  }
}

/**
 * Fetch detailed single application view for an industry recruiter
 */
export async function getIndustryApplicationDetailAction(
  applicationId: string
): Promise<{
  success: boolean;
  candidate?: RecruiterCandidateView;
  opportunity?: OpportunityWithSkills;
  error?: string;
}> {
  try {
    await requireRole("industry");
    const supabase = await createClient();

    // 1. Fetch application
    const { data: rawApp, error: appErr } = await supabase
      .from("student_applications")
      .select("*")
      .eq("id", applicationId)
      .single();

    if (appErr || !rawApp) {
      return { success: false, error: "Application not found" };
    }

    // 2. Fetch opportunity candidates
    const res = await getOpportunityApplicationsAction(rawApp.opportunity_id);
    if (!res.success || !res.candidates) {
      return { success: false, error: res.error || "Failed to load application details" };
    }

    const candidate = res.candidates.find((c) => c.applicationId === applicationId);
    if (!candidate) {
      return { success: false, error: "Application candidate record not found" };
    }

    return { success: true, candidate, opportunity: res.opportunity };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load application details",
    };
  }
}

/**
 * Server-Authoritative Recruiter Status Transition Action
 * Enforces ownership, valid state transitions, and creates immutable audit log.
 */
export async function reviewStudentApplicationAction(
  input: RecruiterReviewApplicationInput
): Promise<{
  success: boolean;
  updatedStatus?: ApplicationStatus;
  error?: string;
}> {
  try {
    const validated = recruiterReviewApplicationSchema.parse(input);
    const profile = await requireRole("industry");
    const supabase = await createClient();

    // 1. Fetch application and join opportunity
    const { data: app, error: appErr } = await supabase
      .from("student_applications")
      .select("*, opportunity:opportunities (*)")
      .eq("id", validated.applicationId)
      .single();

    if (appErr || !app) {
      return { success: false, error: "Application not found" };
    }

    const opp = app.opportunity as { id: string; industry_profile_id: string; title: string };
    if (!opp || opp.industry_profile_id !== profile.id) {
      return { success: false, error: "Access Denied: You do not own this opportunity" };
    }

    // 2. Verify Valid Recruiter Transition
    const currentStatus = app.status as ApplicationStatus;
    const targetStatus = validated.nextStatus;

    if (!isValidRecruiterTransition(currentStatus, targetStatus)) {
      return {
        success: false,
        error: `Invalid transition: Cannot move application from '${currentStatus}' to '${targetStatus}'`,
      };
    }

    // 3. Prepare Updates
    const now = new Date().toISOString();
    const updates: Record<string, unknown> = {
      status: targetStatus,
      updated_at: now,
    };

    if (validated.recruiterNote !== undefined && validated.recruiterNote !== null) {
      updates.recruiter_notes = validated.recruiterNote;
    }
    if (targetStatus === "screening" && !app.reviewed_at) {
      updates.reviewed_at = now;
    }
    if (targetStatus === "selected") {
      updates.selected_at = now;
    }
    if (targetStatus === "completed") {
      updates.completed_at = now;
      if (validated.placementOutcome) {
        updates.placement_outcome = validated.placementOutcome;
      }
    }

    // 4. Update student_applications
    const { error: updateErr } = await supabase
      .from("student_applications")
      .update(updates)
      .eq("id", validated.applicationId);

    if (updateErr) {
      return { success: false, error: updateErr.message || "Failed to update application status" };
    }

    // 5. Insert audit log record in application_status_history
    const noteText =
      validated.recruiterNote ||
      `Recruitment stage updated to ${targetStatus.toUpperCase()} by ${profile.full_name}`;

    await supabase.from("application_status_history").insert({
      application_id: validated.applicationId,
      from_status: currentStatus,
      to_status: targetStatus,
      changed_by: profile.id,
      note: noteText,
      created_at: now,
    });

    revalidatePath(`/dashboard/industry/opportunities/${opp.id}/candidates`);
    revalidatePath(`/dashboard/industry/opportunities/${opp.id}/candidates/${validated.applicationId}`);
    revalidatePath("/dashboard/industry/recruitment");
    revalidatePath("/dashboard/industry");

    return { success: true, updatedStatus: targetStatus };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to review application",
    };
  }
}

/**
 * Fetch Aggregate Recruitment Analytics across all opportunities owned by the authenticated industry user.
 * Pure deterministic mathematical calculation without AI authority.
 */
export async function getIndustryRecruitmentAnalyticsAction(): Promise<{
  success: boolean;
  analytics?: IndustryRecruitmentAnalytics;
  error?: string;
}> {
  try {
    const profile = await requireRole("industry");
    const supabase = await createClient();

    // 1. Fetch all opportunities owned by this industry profile
    const { data: opps, error: oppsErr } = await supabase
      .from("opportunities")
      .select(
        `
        *,
        opportunity_skills (
          id,
          opportunity_id,
          skill_id,
          importance,
          is_mandatory,
          minimum_level,
          created_at,
          skills (*)
        ),
        opportunity_eligibility_rules (*)
      `
      )
      .eq("industry_profile_id", profile.id);

    if (oppsErr) {
      return { success: false, error: oppsErr.message || "Failed to load opportunities" };
    }

    if (!opps || opps.length === 0) {
      return {
        success: true,
        analytics: {
          totalOpportunities: 0,
          activeOpportunities: 0,
          totalApplications: 0,
          appliedCount: 0,
          screeningCount: 0,
          shortlistedCount: 0,
          interviewCount: 0,
          selectedCount: 0,
          rejectedCount: 0,
          completedCount: 0,
          shortlistRate: 0,
          interviewRate: 0,
          selectionRate: 0,
          completionRate: 0,
          opportunityBreakdown: [],
        },
      };
    }

    const oppIds = opps.map((o) => o.id);

    // 2. Fetch all applications for these opportunities
    const { data: apps, error: appsErr } = await supabase
      .from("student_applications")
      .select("*")
      .in("opportunity_id", oppIds)
      .in("status", ["applied", "screening", "shortlisted", "interview", "selected", "rejected", "withdrawn", "completed"]);

    if (appsErr) {
      return { success: false, error: appsErr.message || "Failed to load recruitment applications" };
    }

    const allApps = apps || [];
    const studentIds = Array.from(new Set(allApps.map((a) => a.student_id)));

    // 3. Batch load skills and academic profiles
    const [skillsRes, academicRes] = await Promise.all([
      supabase.from("student_skills").select("*, skills (*)").in("student_id", studentIds),
      supabase.from("student_academic_profiles").select("*").in("profile_id", studentIds),
    ]);

    const skillsByStudent = new Map<string, StudentSkillDetail[]>();
    (skillsRes.data || []).forEach((row) => {
      const arr = skillsByStudent.get(row.student_id) || [];
      arr.push({ ...row, skill: row.skills as unknown as Skill, evidence: [] });
      skillsByStudent.set(row.student_id, arr);
    });

    const academicByStudent = new Map<string, StudentAcademicProfile>();
    (academicRes.data || []).forEach((row) => {
      academicByStudent.set(row.profile_id, row as unknown as StudentAcademicProfile);
    });

    // 4. Compute Per-Opportunity Breakdown & Global Aggregates
    let totalApplications = 0;
    let appliedCount = 0;
    let screeningCount = 0;
    let shortlistedCount = 0;
    let interviewCount = 0;
    let selectedCount = 0;
    let rejectedCount = 0;
    let completedCount = 0;

    const opportunityBreakdown: RecruiterOpportunityBreakdownItem[] = opps.map((rawOpp) => {
      const oppApps = allApps.filter((a) => a.opportunity_id === rawOpp.id);
      totalApplications += oppApps.length;

      let oApplied = 0;
      let oScreening = 0;
      let oShortlisted = 0;
      let oInterview = 0;
      let oSelected = 0;
      let oRejected = 0;
      let oCompleted = 0;
      let oEligible = 0;
      let oMatch100 = 0;
      let oMatch90to99 = 0;
      let oMatchBelow90 = 0;

      const oppWithSkills: OpportunityWithSkills = {
        id: rawOpp.id,
        industry_profile_id: rawOpp.industry_profile_id,
        company_name: profile.full_name,
        title: rawOpp.title,
        description: rawOpp.description,
        opportunity_type: rawOpp.opportunity_type,
        domain: rawOpp.domain,
        location: rawOpp.location,
        work_mode: rawOpp.work_mode,
        duration: rawOpp.duration,
        stipend: rawOpp.stipend,
        application_email: rawOpp.application_email,
        application_url: rawOpp.application_url,
        deadline: rawOpp.deadline,
        status: rawOpp.status,
        is_demo: rawOpp.is_demo ?? false,
        created_at: rawOpp.created_at,
        updated_at: rawOpp.updated_at,
        skills: ((rawOpp.opportunity_skills as unknown[]) || []).map((s: unknown) => {
          const item = s as {
            id: string;
            opportunity_id: string;
            skill_id: string;
            importance: number;
            is_mandatory: boolean;
            minimum_level: string;
            created_at: string;
            skills: Skill;
          };
          return {
            id: item.id,
            opportunity_id: item.opportunity_id,
            skill_id: item.skill_id,
            importance: item.importance,
            is_mandatory: item.is_mandatory,
            minimum_level: item.minimum_level as unknown as StudentSkillDetail["level"],
            created_at: item.created_at,
            skill: item.skills,
          };
        }),
        eligibility_rules: ((rawOpp.opportunity_eligibility_rules as unknown[])?.[0] as unknown as OpportunityWithSkills["eligibility_rules"]) || null,
      };

      for (const app of oppApps) {
        if (app.status === "applied") {
          appliedCount++;
          oApplied++;
        } else if (app.status === "screening") {
          screeningCount++;
          oScreening++;
        } else if (app.status === "shortlisted") {
          shortlistedCount++;
          oShortlisted++;
        } else if (app.status === "interview") {
          interviewCount++;
          oInterview++;
        } else if (app.status === "selected") {
          selectedCount++;
          oSelected++;
        } else if (app.status === "rejected") {
          rejectedCount++;
          oRejected++;
        } else if (app.status === "completed") {
          completedCount++;
          oCompleted++;
        }

        const sSkills = skillsByStudent.get(app.student_id) || [];
        const sAcademic = academicByStudent.get(app.student_id);

        const elig = evaluateEligibility(
          {
            student_id: app.student_id,
            degree: sAcademic?.degree || null,
            program: sAcademic?.program || null,
            cgpa: sAcademic?.cgpa !== undefined ? Number(sAcademic.cgpa) : null,
            graduation_year: sAcademic?.graduation_year ?? null,
            preferred_work_mode: oppWithSkills.work_mode,
            location: oppWithSkills.location,
            is_verified: true,
            academic_verification_status: sAcademic?.verification_status || null,
          },
          oppWithSkills.eligibility_rules
        );

        if (elig.eligible) oEligible++;

        const match = calculateOpportunityMatch(oppWithSkills, sSkills, [], elig, 0);
        if (match.matchScore === 100) oMatch100++;
        else if (match.matchScore >= 90) oMatch90to99++;
        else oMatchBelow90++;
      }

      // Skill Demand Insights
      const skillDemandInsights = oppWithSkills.skills.map((req) => {
        let meetCount = 0;
        let belowCount = 0;
        const reqWeight = LEVEL_HIERARCHY[req.minimum_level] || 1;

        for (const app of oppApps) {
          const sSkills = skillsByStudent.get(app.student_id) || [];
          const sk = sSkills.find((s) => s.skill_id === req.skill_id);
          const candWeight = sk ? (LEVEL_HIERARCHY[sk.level] || 0) : 0;
          if (candWeight >= reqWeight) {
            meetCount++;
          } else {
            belowCount++;
          }
        }

        return {
          skillName: req.skill?.name || "Canonical Competency",
          requiredLevel: req.minimum_level,
          candidatesMeetingCount: meetCount,
          candidatesBelowCount: belowCount,
        };
      });

      return {
        opportunityId: rawOpp.id,
        opportunityTitle: rawOpp.title,
        opportunityType: rawOpp.opportunity_type,
        domain: rawOpp.domain,
        totalApplications: oppApps.length,
        appliedCount: oApplied,
        screeningCount: oScreening,
        shortlistedCount: oShortlisted,
        interviewCount: oInterview,
        selectedCount: oSelected,
        rejectedCount: oRejected,
        completedCount: oCompleted,
        eligibleCount: oEligible,
        match100Count: oMatch100,
        match90to99Count: oMatch90to99,
        matchBelow90Count: oMatchBelow90,
        skillDemandInsights,
      };
    });

    // 5. Funnel Conversion Calculations
    // Shortlist Rate = (shortlisted + interview + selected + completed) / totalApplications * 100
    const shortlistedOrBeyond = shortlistedCount + interviewCount + selectedCount + completedCount;
    const shortlistRate = totalApplications > 0 ? Math.round((shortlistedOrBeyond / totalApplications) * 100) : 0;

    // Interview Rate = (interview + selected + completed) / shortlistedOrBeyond * 100
    const interviewOrBeyond = interviewCount + selectedCount + completedCount;
    const interviewRate = shortlistedOrBeyond > 0 ? Math.round((interviewOrBeyond / shortlistedOrBeyond) * 100) : 0;

    // Selection Rate = (selected + completed) / interviewOrBeyond * 100
    const selectedOrBeyond = selectedCount + completedCount;
    const selectionRate = interviewOrBeyond > 0 ? Math.round((selectedOrBeyond / interviewOrBeyond) * 100) : 0;

    // Completion Rate = completed / selectedOrBeyond * 100
    const completionRate = selectedOrBeyond > 0 ? Math.round((completedCount / selectedOrBeyond) * 100) : 0;

    const activeOpportunities = opps.filter((o) => o.status === "published").length;

    return {
      success: true,
      analytics: {
        totalOpportunities: opps.length,
        activeOpportunities,
        totalApplications,
        appliedCount,
        screeningCount,
        shortlistedCount,
        interviewCount,
        selectedCount,
        rejectedCount,
        completedCount,
        shortlistRate,
        interviewRate,
        selectionRate,
        completionRate,
        opportunityBreakdown,
      },
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to calculate recruitment analytics",
    };
  }
}

/**
 * Generate Sanitized CSV Export for Recruiter
 */
export async function exportIndustryRecruitmentCsvAction(
  _opportunityId?: string
): Promise<{
  success: boolean;
  csvData?: string;
  filename?: string;
  error?: string;
}> {
  try {
    const profile = await requireRole("industry");
    const analyticsRes = await getIndustryRecruitmentAnalyticsAction();
    if (!analyticsRes.success || !analyticsRes.analytics) {
      return { success: false, error: analyticsRes.error || "Failed to load recruitment data" };
    }

    const { analytics } = analyticsRes;
    const rows: string[] = [];

    rows.push(`"AYUSH SkillBridge - Recruitment & Placement Performance Report"`);
    rows.push(`"Organization","${profile.full_name}"`);
    rows.push(`"Generated At","${new Date().toISOString()}"`);
    rows.push("");

    rows.push(`"EXECUTIVE RECRUITMENT KPIs"`);
    rows.push(`"Metric","Value"`);
    rows.push(`"Total Opportunities","${analytics.totalOpportunities}"`);
    rows.push(`"Active Opportunities","${analytics.activeOpportunities}"`);
    rows.push(`"Total Applications Received","${analytics.totalApplications}"`);
    rows.push(`"Under Screening","${analytics.screeningCount}"`);
    rows.push(`"Shortlisted Candidates","${analytics.shortlistedCount}"`);
    rows.push(`"Interview Stage","${analytics.interviewCount}"`);
    rows.push(`"Selected Candidates","${analytics.selectedCount}"`);
    rows.push(`"Completed Placements","${analytics.completedCount}"`);
    rows.push(`"Rejected Applications","${analytics.rejectedCount}"`);
    rows.push(`"Shortlist Rate (%)","${analytics.shortlistRate}%"`);
    rows.push(`"Interview Rate (%)","${analytics.interviewRate}%"`);
    rows.push(`"Selection Rate (%)","${analytics.selectionRate}%"`);
    rows.push(`"Completion Rate (%)","${analytics.completionRate}%"`);
    rows.push("");

    rows.push(`"OPPORTUNITY RECRUITMENT LEDGER"`);
    rows.push(`"Opportunity Title","Type","Domain","Total Apps","Eligible","100% Match","90-99% Match","Shortlisted","Interviews","Selected","Completed"`);

    analytics.opportunityBreakdown.forEach((opp) => {
      rows.push(
        `"${opp.opportunityTitle.replace(/"/g, '""')}","${opp.opportunityType}","${opp.domain}","${opp.totalApplications}","${opp.eligibleCount}","${opp.match100Count}","${opp.match90to99Count}","${opp.shortlistedCount}","${opp.interviewCount}","${opp.selectedCount}","${opp.completedCount}"`
      );
    });

    const csvData = rows.join("\n");
    const filename = `recruitment_analytics_${profile.full_name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${new Date().toISOString().slice(0, 10)}.csv`;

    return { success: true, csvData, filename };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to export recruitment CSV",
    };
  }
}

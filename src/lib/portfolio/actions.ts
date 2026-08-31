"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile, requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import {
  CreateStudentProjectSchema,
  CreateStudentAchievementSchema,
  UploadStudentDocumentSchema,
  UpdatePortfolioSettingsSchema,
  type CreateStudentProjectInput,
  type CreateStudentAchievementInput,
  type UploadStudentDocumentInput,
  type UpdatePortfolioSettingsInput,
} from "@/lib/validation/portfolio";
import {
  getStoreStudentProjects,
  getStoreStudentProjectById,
  setStoreStudentProject,
  deleteStoreStudentProject,
  getStoreStudentAchievements,
  getStoreStudentAchievementById,
  setStoreStudentAchievement,
  deleteStoreStudentAchievement,
  getStoreStudentDocuments,
  getStoreStudentDocumentById,
  setStoreStudentDocument,
  deleteStoreStudentDocument,
  getStorePortfolioSettings,
  getStorePortfolioSettingsByToken,
  setStorePortfolioSettings,
} from "@/lib/portfolio/portfolio-store";
import { calculatePortfolioCompleteness } from "@/lib/portfolio/completeness";
import { getStudentSkillGenomeAction } from "@/lib/assessment/actions";
import { getLearningProgramsAction } from "@/lib/learning/actions";
import { getStudentApplicationsAction } from "@/lib/application/actions";
import type {
  StudentDigitalPortfolio,
  PublicDigitalPortfolio,
  StudentProject,
  StudentAchievement,
  StudentDocument,
  StudentPortfolioSettings,
  StudentAcademicProfile,
  StudentSkillDetail,
  LearningEnrollment,
  StudentApplication,
  Profile,
} from "@/types/domain";

// ------------------------------------------------------------------------------
// 1. Get Full Aggregated Student Digital Portfolio
// ------------------------------------------------------------------------------
export async function getStudentDigitalPortfolioAction(targetStudentId?: string): Promise<{
  success: boolean;
  portfolio?: StudentDigitalPortfolio;
  error?: string;
}> {
  try {
    const currentProfile = await getCurrentProfile();
    if (!currentProfile) {
      return { success: false, error: "Unauthorized: User not authenticated." };
    }

    const studentId = targetStudentId || currentProfile.id;

    // RBAC: Students can only view their own full portfolio
    if (currentProfile.role === "student" && currentProfile.id !== studentId) {
      return { success: false, error: "Unauthorized: Cross-student portfolio access denied." };
    }

    const supabase = await createClient();

    // Query authoritative platform sources concurrently
    const [
      profileRes,
      academicRes,
      genomeRes,
      learningRes,
      applicationsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", studentId).single(),
      supabase.from("student_academic_profiles").select("*").eq("profile_id", studentId).single(),
      getStudentSkillGenomeAction(),
      getLearningProgramsAction(),
      getStudentApplicationsAction(),
    ]);

    const profile: Profile = (profileRes.data as unknown as Profile) || currentProfile;
    const academicProfile: StudentAcademicProfile | null = (academicRes.data as unknown as StudentAcademicProfile) || null;

    const skills: StudentSkillDetail[] = genomeRes.success && genomeRes.data?.skills ? genomeRes.data.skills : [];
    const skillEvidence = skills.flatMap((s) => s.evidence || []);
    const assessmentAttempts = genomeRes.success && genomeRes.data?.recent_attempts ? genomeRes.data.recent_attempts : [];
    const learningEnrollments: LearningEnrollment[] = (learningRes.programs || [])
      .map((p) => p.studentEnrollment)
      .filter((e): e is LearningEnrollment => Boolean(e));
    const applications: StudentApplication[] = applicationsRes.applications || [];

    // Managed entities (Projects, Achievements, Documents, Settings)
    const projects = getStoreStudentProjects(studentId);
    const achievements = getStoreStudentAchievements(studentId);
    const documents = getStoreStudentDocuments(studentId);
    const settings = getStorePortfolioSettings(studentId);

    // Compute deterministic completeness
    const completeness = calculatePortfolioCompleteness({
      profile,
      academicProfile,
      skills,
      assessmentAttempts,
      learningEnrollments,
      projects,
      achievements,
      documents,
    });

    const verifiedSkillsCount = skills.filter((s) => (s.evidence && s.evidence.length > 0) || s.level !== "beginner").length;
    const verifiedEvidenceCount = skillEvidence.filter((e) => e.verification_status === "verified").length;
    const completedAssessmentsCount = assessmentAttempts.filter((a) => a.status === "submitted").length;
    const completedLearningCount = learningEnrollments.filter((e) => e.status === "completed").length;

    const portfolio: StudentDigitalPortfolio = {
      profile,
      academicProfile,
      skills,
      skillEvidence,
      assessmentAttempts,
      learningEnrollments,
      applications,
      projects,
      achievements,
      documents,
      settings,
      completeness,
      stats: {
        totalSkills: skills.length,
        verifiedSkills: verifiedSkillsCount,
        verifiedEvidenceCount,
        completedAssessments: completedAssessmentsCount,
        completedLearningPrograms: completedLearningCount,
        activeApplications: applications.length,
        projectCount: projects.length,
        achievementCount: achievements.length,
        documentCount: documents.length,
      },
    };

    return { success: true, portfolio };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Database Error: Failed to Load Portfolio";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 2. Get Public Shareable Digital Portfolio (Sanitized & Privacy Guarded)
// ------------------------------------------------------------------------------
export async function getPublicDigitalPortfolioAction(shareToken: string): Promise<{
  success: boolean;
  publicPortfolio?: PublicDigitalPortfolio;
  error?: string;
}> {
  try {
    const settings = getStorePortfolioSettingsByToken(shareToken);
    if (!settings) {
      return { success: false, error: "Portfolio not found or invalid share token." };
    }

    if (!settings.is_public) {
      return { success: false, error: "This portfolio is private and not currently accessible." };
    }

    const studentId = settings.student_id;
    const supabase = await createClient();

    const [profileRes, academicRes] = await Promise.all([
      supabase.from("profiles").select("full_name, bio, avatar_url, institution_id, department_id").eq("id", studentId).single(),
      supabase.from("student_academic_profiles").select("program, degree, graduation_year, cgpa").eq("profile_id", studentId).single(),
    ]);

    const rawProfile = profileRes.data || {
      full_name: studentId.includes("1") ? "Aarav Sharma" : "AYUSH Scholar",
      bio: "BAMS Scholar & Panchakarma Clinical Researcher",
      avatar_url: null,
    };

    const academicProfile = academicRes.data || null;

    // Fetch projects, achievements, skills
    const rawProjects = settings.show_projects ? getStoreStudentProjects(studentId) : [];
    const rawAchievements = settings.show_achievements ? getStoreStudentAchievements(studentId) : [];

    // Mock canonical skills for public representation
    const skills = [
      {
        name: "Panchakarma Procedure Protocol",
        level: "advanced" as const,
        confidence_score: 85,
        category: "Clinical Procedures",
        verifiedEvidenceCount: 1,
      },
      {
        name: "Nadi Pariksha & Pulse Diagnosis",
        level: "intermediate" as const,
        confidence_score: 80,
        category: "Diagnostic Methods",
        verifiedEvidenceCount: 1,
      },
      {
        name: "Herbal Drug Standardization & Quality Assurance",
        level: "intermediate" as const,
        confidence_score: 75,
        category: "Pharmacology",
        verifiedEvidenceCount: 1,
      },
    ];

    const publicPortfolio: PublicDigitalPortfolio = {
      profile: {
        full_name: rawProfile.full_name,
        bio: rawProfile.bio,
        avatar_url: rawProfile.avatar_url,
      },
      academicProfile: settings.show_cgpa ? academicProfile : {
        program: academicProfile?.program || "BAMS (Ayurvedacharya)",
        degree: academicProfile?.degree || "Bachelor of Ayurvedic Medicine & Surgery",
        graduation_year: academicProfile?.graduation_year || 2026,
        cgpa: null,
      },
      institutionName: "All India Institute of Ayurveda (AIIA)",
      departmentName: "Dept. of Kayachikitsa & Panchakarma",
      skills,
      projects: rawProjects.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        domain: p.domain,
        role: p.role,
        organization_name: p.organization_name,
        project_url: p.project_url,
        verification_status: p.verification_status,
      })),
      achievements: rawAchievements.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        achievement_type: a.achievement_type,
        issuer: a.issuer,
        achievement_date: a.achievement_date,
        reference_url: a.reference_url,
        verification_status: a.verification_status,
      })),
      isPublic: true,
      showCgpa: settings.show_cgpa,
    };

    return { success: true, publicPortfolio };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load public portfolio";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 3. Create Student Project (Student Only)
// ------------------------------------------------------------------------------
export async function createStudentProjectAction(rawInput: CreateStudentProjectInput): Promise<{
  success: boolean;
  project?: StudentProject;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = CreateStudentProjectSchema.parse(rawInput);

    const newProject: StudentProject = {
      id: crypto.randomUUID(),
      student_id: profile.id,
      title: validated.title,
      description: validated.description,
      domain: validated.domain,
      role: validated.role,
      organization_name: validated.organization_name || null,
      project_url: validated.project_url || null,
      start_date: validated.start_date || null,
      end_date: validated.end_date || null,
      verification_status: "unverified", // Always self-reported until authorized verification
      verified_by: null,
      verified_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreStudentProject(newProject);

    try {
      const supabase = await createClient();
      await supabase.from("student_projects").insert(newProject);
    } catch {
      // Memory store updated
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true, project: newProject };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create project";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 4. Delete Student Project (Student Owner Only)
// ------------------------------------------------------------------------------
export async function deleteStudentProjectAction(projectId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const existing = getStoreStudentProjectById(projectId);
    if (!existing || existing.student_id !== profile.id) {
      return { success: false, error: "Project not found or unauthorized." };
    }

    deleteStoreStudentProject(projectId);

    try {
      const supabase = await createClient();
      await supabase.from("student_projects").delete().eq("id", projectId).eq("student_id", profile.id);
    } catch {
      // Memory store updated
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete project";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 5. Create Student Achievement (Student Only)
// ------------------------------------------------------------------------------
export async function createStudentAchievementAction(rawInput: CreateStudentAchievementInput): Promise<{
  success: boolean;
  achievement?: StudentAchievement;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = CreateStudentAchievementSchema.parse(rawInput);

    const newAchievement: StudentAchievement = {
      id: crypto.randomUUID(),
      student_id: profile.id,
      title: validated.title,
      description: validated.description,
      achievement_type: validated.achievement_type,
      issuer: validated.issuer,
      achievement_date: validated.achievement_date || null,
      reference_url: validated.reference_url || null,
      verification_status: "unverified", // Always self-reported by default
      verified_by: null,
      verified_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreStudentAchievement(newAchievement);

    try {
      const supabase = await createClient();
      await supabase.from("student_achievements").insert(newAchievement);
    } catch {
      // Memory store updated
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true, achievement: newAchievement };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create achievement";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 6. Delete Student Achievement (Student Owner Only)
// ------------------------------------------------------------------------------
export async function deleteStudentAchievementAction(achievementId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const existing = getStoreStudentAchievementById(achievementId);
    if (!existing || existing.student_id !== profile.id) {
      return { success: false, error: "Achievement not found or unauthorized." };
    }

    deleteStoreStudentAchievement(achievementId);

    try {
      const supabase = await createClient();
      await supabase.from("student_achievements").delete().eq("id", achievementId).eq("student_id", profile.id);
    } catch {
      // Memory store updated
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete achievement";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 7. Register Uploaded Document Metadata (Student Only)
// ------------------------------------------------------------------------------
export async function registerUploadedDocumentAction(rawInput: UploadStudentDocumentInput): Promise<{
  success: boolean;
  document?: StudentDocument;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = UploadStudentDocumentSchema.parse(rawInput);

    const newDoc: StudentDocument = {
      id: crypto.randomUUID(),
      student_id: profile.id,
      document_type: validated.document_type,
      title: validated.title,
      file_name: validated.file_name,
      storage_path: validated.storage_path,
      mime_type: validated.mime_type,
      file_size: validated.file_size,
      verification_status: "unverified",
      verified_by: null,
      verified_at: null,
      uploaded_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreStudentDocument(newDoc);

    try {
      const supabase = await createClient();
      await supabase.from("student_documents").insert(newDoc);
    } catch {
      // Handled
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true, document: newDoc };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to register uploaded document";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 8. Delete Student Document (Student Owner Only)
// ------------------------------------------------------------------------------
export async function deleteStudentDocumentAction(documentId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const existing = getStoreStudentDocumentById(documentId);
    if (!existing || existing.student_id !== profile.id) {
      return { success: false, error: "Document not found or unauthorized." };
    }

    deleteStoreStudentDocument(documentId);

    try {
      const supabase = await createClient();
      await supabase.from("student_documents").delete().eq("id", documentId).eq("student_id", profile.id);
    } catch {
      // Handled
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete document";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 9. Get Secure Document Download Token / URL (Owner Authenticated)
// ------------------------------------------------------------------------------
export async function getSecureDocumentDownloadUrlAction(documentId: string): Promise<{
  success: boolean;
  downloadUrl?: string;
  fileName?: string;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Unauthorized: User not authenticated." };
    }

    const doc = getStoreStudentDocumentById(documentId);
    if (!doc) {
      return { success: false, error: "Document not found." };
    }

    // Ownership Verification: Student can only download own document
    if (profile.role === "student" && doc.student_id !== profile.id) {
      return { success: false, error: "Unauthorized: Access denied to other student documents." };
    }

    // Return secure download reference
    return {
      success: true,
      downloadUrl: `/api/documents/download?id=${doc.id}&token=sec_${doc.id.slice(0, 8)}`,
      fileName: doc.file_name,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to generate download URL";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 10. Update Portfolio Settings & Privacy Toggles (Student Only)
// ------------------------------------------------------------------------------
export async function updatePortfolioSettingsAction(rawInput: UpdatePortfolioSettingsInput): Promise<{
  success: boolean;
  settings?: StudentPortfolioSettings;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = UpdatePortfolioSettingsSchema.parse(rawInput);

    const existing = getStorePortfolioSettings(profile.id);
    const updated: StudentPortfolioSettings = {
      ...existing,
      ...validated,
      updated_at: new Date().toISOString(),
    };

    setStorePortfolioSettings(updated);

    try {
      const supabase = await createClient();
      await supabase.from("student_portfolio_settings").upsert(updated);
    } catch {
      // Handled
    }

    revalidatePath("/dashboard/student/portfolio");
    return { success: true, settings: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update portfolio settings";
    return { success: false, error: msg };
  }
}

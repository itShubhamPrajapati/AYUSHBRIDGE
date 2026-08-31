"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { extractTextFromResume } from "./resume-extractor";
import { analyzeResumeWithAI } from "./resume-agent";
import { analyzeJobDescriptionWithAI } from "./jd-agent";
import { generateCareerAdviceWithAI } from "./career-agent";
import { generateAIMatchExplanation } from "./match-agent";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import { evaluateEligibility } from "@/lib/matching/eligibility";
import { AIError } from "./errors";
import type {
  CareerAdvisorResult,
  JDAnalysisResult,
  ResumeAnalysisResult,
  AIMatchExplanationResult,
} from "./schemas";
import type {
  OpportunityWithSkills,
  Skill,
  SkillEvidence,
  SkillLevel,
  StudentAcademicProfile,
  StudentEligibilityProfile,
  StudentSkillDetail,
  SkillGenomeSnapshot,
} from "@/types/domain";

export interface AnalyzeResumeParams {
  storagePath: string;
  fileName?: string;
  mimeType?: string;
}

/**
 * Upload and analyze a student resume stored in private Supabase Storage.
 *
 * SECURE ARCHITECTURE:
 * - Direct client upload to private bucket: resumes/{profile_id}/*
 * - Server action receives ONLY the storagePath reference (< 1 KB payload).
 * - Enforces zero transport of large File/FormData across the Next.js Server Action boundary.
 * - Strict multi-layer ownership validation: folder MUST equal profile.id (derived from auth.uid()).
 * - Path traversal defense (no '..', no leading/trailing path exploits).
 * - Server downloads directly from private storage bucket using authenticated access.
 * - Server validates file size (<= 5 MB), non-empty, and allowed formats (PDF, DOCX, TXT).
 * - Extracts plain text, passes to DeepSeek AI analysis, and returns structured result.
 * - No public file URLs are ever generated or exposed.
 */
export async function analyzeResumeAction(params: AnalyzeResumeParams): Promise<{
  success: boolean;
  result?: ResumeAnalysisResult;
  extractedChars?: number;
  errorCode?: string;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return {
        success: false,
        errorCode: "UNAUTHORIZED",
        error: "Access Denied: Student role required for resume analysis",
      };
    }

    if (!params || !params.storagePath || typeof params.storagePath !== "string") {
      return {
        success: false,
        errorCode: "EMPTY_FILE",
        error: "No resume storage path provided",
      };
    }

    const cleanPath = params.storagePath.trim();

    // 1. Path traversal and malformation security checks
    if (
      cleanPath.includes("..") ||
      cleanPath.startsWith("/") ||
      cleanPath.startsWith("\\") ||
      cleanPath.includes("//") ||
      cleanPath.includes("\\\\")
    ) {
      return {
        success: false,
        errorCode: "UNAUTHORIZED_PATH",
        error: "Invalid storage path structure",
      };
    }

    const segments = cleanPath.split("/").filter(Boolean);
    if (segments.length < 2) {
      return {
        success: false,
        errorCode: "UNAUTHORIZED_PATH",
        error: "Invalid resume storage path",
      };
    }

    // 2. Ownership verification: Folder must strictly equal current authenticated student's profile.id
    const ownerFolder = segments[0];
    if (ownerFolder !== profile.id) {
      return {
        success: false,
        errorCode: "UNAUTHORIZED_PATH",
        error: "Access Denied: You do not have permission to access this resume path",
      };
    }

    const lastSegment = segments[segments.length - 1] || "resume.pdf";
    const rawFileName = params.fileName || lastSegment;
    const mimeType = params.mimeType || "application/octet-stream";

    // 3. Extension & MIME validation
    const lowerName = rawFileName.toLowerCase();
    const isAllowedExt =
      lowerName.endsWith(".pdf") || lowerName.endsWith(".docx") || lowerName.endsWith(".txt");
    const allowedMimeTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "application/octet-stream", // generic browser fallback when valid extension is present
    ];

    if (!isAllowedExt || !allowedMimeTypes.includes(mimeType)) {
      return {
        success: false,
        errorCode: "UNSUPPORTED_FILE_TYPE",
        error: "Unsupported file format. Please upload a PDF, DOCX, or TXT file.",
      };
    }

    // 4. Download file from private Supabase Storage using authenticated server client
    const supabase = await createClient();
    const { data: fileBlob, error: downloadErr } = await supabase.storage
      .from("resumes")
      .download(cleanPath);

    if (downloadErr || !fileBlob) {
      return {
        success: false,
        errorCode: "RESUME_EXTRACTION_FAILED",
        error: "Failed to download resume from private storage. Ensure the file was uploaded.",
      };
    }

    const arrayBuffer = await fileBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 5. Server-side size & non-empty validation
    if (!buffer || buffer.length === 0) {
      return {
        success: false,
        errorCode: "EMPTY_FILE",
        error: "Uploaded file is empty",
      };
    }

    if (buffer.length > 5 * 1024 * 1024) {
      return {
        success: false,
        errorCode: "FILE_TOO_LARGE",
        error: "File exceeds maximum size limit of 5 MB",
      };
    }

    // 6. Extract text from document
    let extracted;
    try {
      extracted = await extractTextFromResume(buffer, rawFileName, mimeType);
    } catch (extractErr) {
      return {
        success: false,
        errorCode: "RESUME_EXTRACTION_FAILED",
        error:
          extractErr instanceof Error
            ? extractErr.message
            : "Failed to extract readable text from resume document",
      };
    }

    // 7. Execute DeepSeek AI Analysis
    try {
      const analysis = await analyzeResumeWithAI(extracted.text, profile.id);

      return {
        success: true,
        result: analysis,
        extractedChars: extracted.charCount,
      };
    } catch (aiErr: unknown) {
      if (aiErr instanceof AIError) {
        return {
          success: false,
          errorCode: aiErr.code,
          error: aiErr.userMessage,
        };
      }
      return {
        success: false,
        errorCode: "AI_UNAVAILABLE",
        error: "AI analysis is currently unavailable. Please try again later.",
      };
    }
  } catch (err: unknown) {
    return {
      success: false,
      errorCode: "RESUME_EXTRACTION_FAILED",
      error: err instanceof Error ? err.message : "Failed to analyze resume",
    };
  }
}

/**
 * Accept a suggested skill from Resume AI Analysis
 * HARDENED RULE: Accepted resume suggestions are recorded as SELF-DECLARED skills.
 * They NEVER create verified evidence.
 */
export async function acceptResumeSkillSuggestionAction(params: {
  skillId: string;
  level: SkillLevel;
  confidence?: number;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied: Student role required" };
    }

    const supabase = await createClient();

    // Verify skill exists in canonical taxonomy
    const { data: skill } = await supabase
      .from("skills")
      .select("id")
      .eq("id", params.skillId)
      .single();

    if (!skill) {
      return { success: false, error: "Canonical skill not found in taxonomy" };
    }

    // Upsert into student_skills as self_declared (unverified)
    const { error: upsertErr } = await supabase.from("student_skills").upsert(
      {
        student_id: profile.id,
        skill_id: params.skillId,
        level: params.level,
        confidence_score: Math.min(50, Math.max(10, params.confidence || 40)), // Capped for self-declared
        freshness_score: 100,
        industry_relevance_score: 75,
        self_declared: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "student_id,skill_id" }
    );

    if (upsertErr) {
      return { success: false, error: upsertErr.message };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to accept skill suggestion",
    };
  }
}

/**
 * Analyze Job Description text for Industry Recruiter
 * Output serves as drafting suggestions; recruiter must review before publishing.
 */
export async function analyzeJobDescriptionAction(params: {
  jdText: string;
}): Promise<{ success: boolean; result?: JDAnalysisResult; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry recruiter role required" };
    }

    if (!params.jdText || params.jdText.trim().length < 20) {
      return { success: false, error: "Please enter at least 20 characters of job description text" };
    }

    const result = await analyzeJobDescriptionWithAI(params.jdText, profile.id);
    return { success: true, result };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to analyze job description",
    };
  }
}

/**
 * Generate AI Career Guidance based on live student Skill Genome
 */
export async function getCareerAdviceAction(params?: {
  careerGoal?: string;
  targetRoleTitle?: string;
}): Promise<{ success: boolean; result?: CareerAdvisorResult; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied: Student role required" };
    }

    const supabase = await createClient();
    const studentId = profile.id;

    // 1. Fetch live student skills, evidence, and assessment attempts
    const [skillsRes, evidenceRes, attemptsRes] = await Promise.all([
      supabase.from("student_skills").select("*, skills (*)").eq("student_id", studentId),
      supabase.from("skill_evidence").select("*").eq("student_id", studentId),
      supabase.from("assessment_attempts").select("percentage").eq("student_id", studentId).eq("status", "submitted"),
    ]);

    const skills: StudentSkillDetail[] = (skillsRes.data || []).map((row) => ({
      ...row,
      skill: row.skills as unknown as Skill,
      evidence: [],
    }));

    const verifiedEvidence = (evidenceRes.data || []).filter(
      (e) => e.verification_status === "verified"
    );

    let assessmentAverage = 0;
    if (attemptsRes.data && attemptsRes.data.length > 0) {
      const total = attemptsRes.data.reduce((acc, curr) => acc + Number(curr.percentage || 0), 0);
      assessmentAverage = Math.round(total / attemptsRes.data.length);
    }

    // Assemble genome snapshot
    const genome: SkillGenomeSnapshot = {
      skills,
      overall_readiness: 75,
      total_skills: skills.length,
      verified_evidence_count: verifiedEvidence.length,
    };

    const advice = await generateCareerAdviceWithAI({
      careerGoal: params?.careerGoal,
      targetRoleTitle: params?.targetRoleTitle,
      genome,
      recentAssessmentAvg: assessmentAverage,
      userId: profile.id,
    });

    return { success: true, result: advice };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to generate career advice",
    };
  }
}

/**
 * Generate AI Match Explanation for Opportunity Detail
 * Preserves all deterministic match facts faithfully.
 */
export async function getAIMatchExplanationAction(
  opportunityId: string
): Promise<{
  success: boolean;
  explanation?: AIMatchExplanationResult;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    const supabase = await createClient();

    // 1. Fetch opportunity with skills and eligibility
    const { data: raw, error: oppErr } = await supabase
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

    if (oppErr || !raw) {
      return { success: false, error: "Opportunity not found" };
    }

    const { data: companyProfile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", raw.industry_profile_id)
      .single();

    const oppWithSkills: OpportunityWithSkills = {
      id: raw.id,
      industry_profile_id: raw.industry_profile_id,
      company_name: companyProfile?.full_name || "AYUSH Enterprise",
      title: raw.title,
      description: raw.description,
      opportunity_type: raw.opportunity_type,
      domain: raw.domain,
      location: raw.location,
      work_mode: raw.work_mode,
      duration: raw.duration,
      stipend: raw.stipend,
      application_email: raw.application_email,
      application_url: raw.application_url,
      deadline: raw.deadline,
      status: raw.status,
      is_demo: raw.is_demo ?? false,
      created_at: raw.created_at,
      updated_at: raw.updated_at,
      skills: ((raw.opportunity_skills as unknown[]) || []).map((s: unknown) => {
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
      eligibility_rules: (raw.opportunity_eligibility_rules as unknown[])?.[0] as unknown as OpportunityWithSkills["eligibility_rules"] || null,
    };

    // 2. Fetch student data if student is logged in
    let studentSkills: StudentSkillDetail[] = [];
    let studentEvidence: SkillEvidence[] = [];
    let assessmentAverage = 0;
    let academicProfile: StudentAcademicProfile | null = null;

    if (profile?.role === "student") {
      const studentId = profile.id;
      const [skillsRes, evidenceRes, attemptsRes, academicRes] = await Promise.all([
        supabase.from("student_skills").select("*, skills (*)").eq("student_id", studentId),
        supabase.from("skill_evidence").select("*").eq("student_id", studentId),
        supabase.from("assessment_attempts").select("percentage").eq("student_id", studentId).eq("status", "submitted"),
        supabase.from("student_academic_profiles").select("*").eq("profile_id", studentId).maybeSingle(),
      ]);

      if (skillsRes.data) {
        studentSkills = skillsRes.data.map((row) => ({
          ...row,
          skill: row.skills as unknown as Skill,
          evidence: [],
        }));
      }

      if (evidenceRes.data) {
        studentEvidence = evidenceRes.data as unknown as SkillEvidence[];
      }

      if (attemptsRes.data && attemptsRes.data.length > 0) {
        const total = attemptsRes.data.reduce((acc, curr) => acc + Number(curr.percentage || 0), 0);
        assessmentAverage = Math.round(total / attemptsRes.data.length);
      }

      if (academicRes.data) {
        academicProfile = academicRes.data as unknown as StudentAcademicProfile;
      }
    }

    const studentEligibility: StudentEligibilityProfile = {
      student_id: profile?.id || "guest",
      degree: academicProfile?.degree || null,
      program: academicProfile?.program || null,
      cgpa: academicProfile?.cgpa !== undefined ? Number(academicProfile.cgpa) : null,
      graduation_year: academicProfile?.graduation_year ?? null,
      preferred_work_mode: oppWithSkills.work_mode,
      location: oppWithSkills.location,
      is_verified: profile?.is_active ?? false,
      academic_verification_status: academicProfile?.verification_status || null,
    };

    // 3. Evaluate deterministic match
    const eligibility = evaluateEligibility(studentEligibility, oppWithSkills.eligibility_rules);
    const match = calculateOpportunityMatch(
      oppWithSkills,
      studentSkills,
      studentEvidence,
      eligibility,
      assessmentAverage
    );

    // 4. Generate AI synthesis over deterministic facts
    const explanation = await generateAIMatchExplanation({
      opportunity: oppWithSkills,
      matchResult: match,
      userId: profile?.id,
    });

    return { success: true, explanation };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to generate AI match explanation",
    };
  }
}

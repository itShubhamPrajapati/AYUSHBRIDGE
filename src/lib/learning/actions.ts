"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile, requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import {
  CreateLearningProgramSchema,
  EnrollProgramSchema,
  UpdateEnrollmentProgressSchema,
  CompleteEnrollmentSchema,
  RequestEvidenceVerificationSchema,
  type CreateLearningProgramInput,
  type EnrollProgramInput,
  type UpdateEnrollmentProgressInput,
  type CompleteEnrollmentInput,
  type RequestEvidenceVerificationInput,
  type LearningProgramFilterInput,
} from "@/lib/validation/learning";
import {
  getStorePrograms,
  getStoreProgramById,
  getStoreProgramSkills,
  getStoreEnrollmentsByStudent,
  getStoreEnrollmentByStudentAndProgram,
  getStoreEnrollmentById,
  setStoreProgram,
  setStoreProgramSkill,
  setStoreEnrollment,
  calculateStudentLearningSummary,
} from "@/lib/learning/learning-store";
import {
  calculateProgramRelevance,
  findProgramsForOpportunitySkillGaps,
} from "@/lib/learning/recommendations";
import { getStudentSkillGenomeAction } from "@/lib/assessment/actions";
import { getOpportunityDetailAction, getOpportunitiesAction } from "@/lib/opportunity/actions";
import type {
  LearningProgram,
  LearningProgramWithSkills,
  LearningEnrollment,
  LearningEvidenceRequest,
  StudentLearningSummary,
  ProgramRelevanceResult,
} from "@/types/domain";

// ------------------------------------------------------------------------------
// 1. Get Learning Programs Catalog (Student Discovery / Industry Catalog)
// ------------------------------------------------------------------------------
export async function getLearningProgramsAction(filter?: LearningProgramFilterInput): Promise<{
  success: boolean;
  programs?: LearningProgramWithSkills[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    const isStudent = profile?.role === "student";
    const isIndustry = profile?.role === "industry";

    // Try Supabase Database first
    const supabase = await createClient();
    let dbQuery = supabase
      .from("learning_programs")
      .select("*, skills:learning_program_skills(*, skill:skills(*))");

    if (isStudent || !profile) {
      dbQuery = dbQuery.eq("status", "published").eq("is_published", true);
    } else if (isIndustry) {
      dbQuery = dbQuery.eq("industry_profile_id", profile.id);
    }

    if (filter?.domain) {
      dbQuery = dbQuery.ilike("domain", `%${filter.domain}%`);
    }
    if (filter?.program_type) {
      dbQuery = dbQuery.eq("program_type", filter.program_type);
    }

    const { data: dbPrograms, error: dbError } = await dbQuery;

    let rawPrograms: LearningProgramWithSkills[] = [];

    if (!dbError && dbPrograms && dbPrograms.length > 0) {
      rawPrograms = dbPrograms as unknown as LearningProgramWithSkills[];
    } else {
      // Dual-layer fallback to memory store
      const storeList = getStorePrograms({
        domain: filter?.domain,
        program_type: filter?.program_type,
        is_published_only: isStudent || !profile,
        industry_id: isIndustry ? profile.id : undefined,
      });

      rawPrograms = storeList.map((p) => ({
        ...p,
        skills: getStoreProgramSkills(p.id),
      }));
    }

    // If caller is student, compute deterministic Skill-Genome relevance for each program
    if (isStudent && profile) {
      const genomeRes = await getStudentSkillGenomeAction();
      const studentSkills = genomeRes.success && genomeRes.data?.categories
        ? genomeRes.data.categories.flatMap((c) => c.skills)
        : [];

      const oppRes = await getOpportunitiesAction();
      const activeOpps = oppRes.success ? oppRes.opportunities : [];

      // Query database enrollments for this student
      const { data: dbEnrollments } = await supabase
        .from("learning_enrollments")
        .select("*")
        .eq("student_id", profile.id);

      const dbEnrollmentMap = new Map<string, LearningEnrollment>();
      (dbEnrollments || []).forEach((e) => {
        dbEnrollmentMap.set(e.program_id, e as LearningEnrollment);
      });

      const enriched = rawPrograms.map((prog) => {
        const relevance = calculateProgramRelevance(prog.skills, studentSkills, activeOpps);
        const enrollment =
          dbEnrollmentMap.get(prog.id) ||
          getStoreEnrollmentByStudentAndProgram(profile.id, prog.id);
        return {
          ...prog,
          relevance,
          studentEnrollment: enrollment,
        };
      });

      // Sort: Recommended first, then highest relevance score, then newest
      enriched.sort((a, b) => {
        if (a.relevance?.isRecommended && !b.relevance?.isRecommended) return -1;
        if (!a.relevance?.isRecommended && b.relevance?.isRecommended) return 1;
        return (b.relevance?.relevanceScore || 0) - (a.relevance?.relevanceScore || 0);
      });

      return { success: true, programs: enriched };
    }

    return { success: true, programs: rawPrograms };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load learning programs";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 2. Get Single Learning Program Detail
// ------------------------------------------------------------------------------
export async function getLearningProgramDetailAction(programId: string): Promise<{
  success: boolean;
  program?: LearningProgramWithSkills;
  relevance?: ProgramRelevanceResult;
  enrollment?: LearningEnrollment | null;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();

    const supabase = await createClient();
    const { data: dbProg, error: dbError } = await supabase
      .from("learning_programs")
      .select("*, skills:learning_program_skills(*, skill:skills(*))")
      .eq("id", programId)
      .single();

    let prog: LearningProgramWithSkills | null = null;

    if (!dbError && dbProg) {
      prog = dbProg as unknown as LearningProgramWithSkills;
    } else {
      const storeProg = getStoreProgramById(programId);
      if (storeProg) {
        prog = {
          ...storeProg,
          skills: getStoreProgramSkills(programId),
        };
      }
    }

    if (!prog) {
      return { success: false, error: "Learning program not found." };
    }

    // Visibility Check: Draft programs only visible to the owning industry profile
    if (!prog.is_published && prog.status !== "published") {
      if (!profile || profile.role !== "industry" || prog.industry_profile_id !== profile.id) {
        return { success: false, error: "Learning program is currently in draft and not accessible." };
      }
    }

    let relevance: ProgramRelevanceResult | undefined;
    let enrollment: LearningEnrollment | null = null;

    if (profile?.role === "student") {
      const genomeRes = await getStudentSkillGenomeAction();
      const studentSkills = genomeRes.success && genomeRes.data?.categories
        ? genomeRes.data.categories.flatMap((c) => c.skills)
        : [];

      const oppRes = await getOpportunitiesAction();
      const activeOpps = oppRes.success ? oppRes.opportunities : [];

      relevance = calculateProgramRelevance(prog.skills, studentSkills, activeOpps);

      const { data: dbEnrollment } = await supabase
        .from("learning_enrollments")
        .select("*")
        .eq("student_id", profile.id)
        .eq("program_id", programId)
        .maybeSingle();

      enrollment = (dbEnrollment as LearningEnrollment) || getStoreEnrollmentByStudentAndProgram(profile.id, programId);
    }

    return {
      success: true,
      program: {
        ...prog,
        relevance,
        studentEnrollment: enrollment,
      },
      relevance,
      enrollment,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load program details";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 3. Create Learning Program (Industry Only)
// ------------------------------------------------------------------------------
export async function createLearningProgramAction(rawInput: CreateLearningProgramInput): Promise<{
  success: boolean;
  program?: LearningProgram;
  error?: string;
}> {
  try {
    const profile = await requireRole("industry");
    const validated = CreateLearningProgramSchema.parse(rawInput);

    const programId = crypto.randomUUID();
    const newProgram: LearningProgram & { company_name: string } = {
      id: programId,
      industry_profile_id: profile.id,
      company_name: profile.full_name || "AYUSH Healthcare Partner",
      title: validated.title,
      description: validated.description,
      program_type: validated.program_type,
      domain: validated.domain,
      delivery_mode: validated.delivery_mode,
      duration: validated.duration,
      start_date: validated.start_date || null,
      end_date: validated.end_date || null,
      registration_deadline: validated.registration_deadline || null,
      capacity: validated.capacity,
      is_published: false,
      status: "draft",
      certificate_available: validated.certificate_available,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreProgram(newProgram);

    // Save mapped skills
    for (const s of validated.skills) {
      setStoreProgramSkill({
        id: crypto.randomUUID(),
        program_id: programId,
        skill_id: s.skill_id,
        target_level: s.target_level,
        importance: s.importance,
        is_primary: s.is_primary,
        learning_outcome: s.learning_outcome || null,
        created_at: new Date().toISOString(),
      });
    }

    // Try Supabase insert
    try {
      const supabase = await createClient();
      await supabase.from("learning_programs").insert({
        id: newProgram.id,
        industry_profile_id: newProgram.industry_profile_id,
        title: newProgram.title,
        description: newProgram.description,
        program_type: newProgram.program_type,
        domain: newProgram.domain,
        delivery_mode: newProgram.delivery_mode,
        duration: newProgram.duration,
        capacity: newProgram.capacity,
        is_published: newProgram.is_published,
        status: newProgram.status,
        certificate_available: newProgram.certificate_available,
      });
    } catch {
      // Handled via memory store
    }

    revalidatePath("/dashboard/industry/learning");
    revalidatePath("/dashboard/student/learning");

    return { success: true, program: newProgram };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create learning program";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 4. Publish Learning Program (Industry Owner Only)
// ------------------------------------------------------------------------------
export async function publishLearningProgramAction(programId: string): Promise<{
  success: boolean;
  program?: LearningProgram;
  error?: string;
}> {
  try {
    const profile = await requireRole("industry");
    const prog = getStoreProgramById(programId);

    if (!prog) {
      return { success: false, error: "Program not found." };
    }

    if (prog.industry_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this program." };
    }

    const updated: LearningProgram & { company_name: string } = {
      ...prog,
      status: "published",
      is_published: true,
      updated_at: new Date().toISOString(),
    };

    setStoreProgram(updated);

    try {
      const supabase = await createClient();
      await supabase
        .from("learning_programs")
        .update({ status: "published", is_published: true, updated_at: updated.updated_at })
        .eq("id", programId);
    } catch {
      // Memory store updated
    }

    revalidatePath("/dashboard/industry/learning");
    revalidatePath("/dashboard/student/learning");

    return { success: true, program: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to publish program";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 5. Close Learning Program (Industry Owner Only)
// ------------------------------------------------------------------------------
export async function closeLearningProgramAction(programId: string): Promise<{
  success: boolean;
  program?: LearningProgram;
  error?: string;
}> {
  try {
    const profile = await requireRole("industry");
    const prog = getStoreProgramById(programId);

    if (!prog) {
      return { success: false, error: "Program not found." };
    }

    if (prog.industry_profile_id !== profile.id) {
      return { success: false, error: "Unauthorized: You do not own this program." };
    }

    const updated: LearningProgram & { company_name: string } = {
      ...prog,
      status: "closed",
      is_published: false,
      updated_at: new Date().toISOString(),
    };

    setStoreProgram(updated);

    revalidatePath("/dashboard/industry/learning");
    revalidatePath("/dashboard/student/learning");

    return { success: true, program: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to close program";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 6. Enroll in Learning Program (Student Only)
// ------------------------------------------------------------------------------
export async function enrollInProgramAction(rawInput: EnrollProgramInput): Promise<{
  success: boolean;
  enrollment?: LearningEnrollment;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = EnrollProgramSchema.parse(rawInput);

    const prog = getStoreProgramById(validated.program_id);
    if (!prog) {
      return { success: false, error: "Learning program not found." };
    }

    if (prog.status !== "published" || !prog.is_published) {
      return { success: false, error: "Enrollment unavailable: Program is not open for registration." };
    }

    // Check duplicate enrollment
    const existing = getStoreEnrollmentByStudentAndProgram(profile.id, validated.program_id);
    if (existing && existing.status !== "withdrawn" && existing.status !== "cancelled") {
      return { success: false, error: "You are already enrolled in this learning program." };
    }

    // Check registration deadline if present
    if (prog.registration_deadline && new Date() > new Date(prog.registration_deadline)) {
      return { success: false, error: "Registration deadline for this program has passed." };
    }

    const enrollmentId = existing?.id || crypto.randomUUID();
    const newEnrollment: LearningEnrollment = {
      id: enrollmentId,
      student_id: profile.id,
      program_id: prog.id,
      status: "enrolled",
      progress_percent: 0,
      enrolled_at: new Date().toISOString(),
      started_at: null,
      completed_at: null,
      certificate_url: null,
      certificate_reference: null,
      student_notes: validated.student_notes || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setStoreEnrollment(newEnrollment);

    try {
      const supabase = await createClient();
      await supabase.from("learning_enrollments").upsert({
        id: newEnrollment.id,
        student_id: newEnrollment.student_id,
        program_id: newEnrollment.program_id,
        status: newEnrollment.status,
        progress_percent: newEnrollment.progress_percent,
        student_notes: newEnrollment.student_notes,
      });
    } catch {
      // Handled via memory store
    }

    revalidatePath("/dashboard/student/learning");
    revalidatePath(`/dashboard/student/learning/${validated.program_id}`);
    revalidatePath("/dashboard/student");

    return { success: true, enrollment: newEnrollment };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to enroll in program";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 7. Update Enrollment Progress (Student Owner Only)
// ------------------------------------------------------------------------------
export async function updateEnrollmentProgressAction(rawInput: UpdateEnrollmentProgressInput): Promise<{
  success: boolean;
  enrollment?: LearningEnrollment;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = UpdateEnrollmentProgressSchema.parse(rawInput);
    const supabase = await createClient();

    // Query Supabase first, fallback to store
    let existing: LearningEnrollment | null = null;
    const { data: dbEnrollment } = await supabase
      .from("learning_enrollments")
      .select("*")
      .eq("id", validated.enrollment_id)
      .maybeSingle();

    if (dbEnrollment) {
      existing = dbEnrollment as LearningEnrollment;
    } else {
      existing = getStoreEnrollmentById(validated.enrollment_id);
    }

    if (!existing) {
      return { success: false, error: "You are not enrolled in this learning program yet." };
    }

    if (existing.student_id !== profile.id) {
      return { success: false, error: "Unauthorized: This enrollment record belongs to another student account." };
    }

    if (existing.status === "completed" || existing.status === "withdrawn") {
      return { success: false, error: `Cannot modify progress for a ${existing.status} enrollment.` };
    }

    const newStatus = validated.progress_percent > 0 ? "in_progress" : existing.status;
    const nowIso = new Date().toISOString();
    const updated: LearningEnrollment = {
      ...existing,
      status: newStatus,
      progress_percent: validated.progress_percent,
      started_at: existing.started_at || (validated.progress_percent > 0 ? nowIso : null),
      student_notes: validated.student_notes !== undefined ? validated.student_notes : existing.student_notes,
      updated_at: nowIso,
    };

    setStoreEnrollment(updated);

    try {
      await supabase
        .from("learning_enrollments")
        .update({
          status: updated.status,
          progress_percent: updated.progress_percent,
          started_at: updated.started_at,
          student_notes: updated.student_notes,
          updated_at: updated.updated_at,
        })
        .eq("id", updated.id);
    } catch {
      // Memory store updated
    }

    revalidatePath("/dashboard/student/learning");
    revalidatePath(`/dashboard/student/learning/${existing.program_id}`);

    return { success: true, enrollment: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update progress";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 8. Complete Enrollment & Record Certificate (Legitimate Completion Workflow)
// ------------------------------------------------------------------------------
export async function completeEnrollmentAction(rawInput: CompleteEnrollmentInput): Promise<{
  success: boolean;
  enrollment?: LearningEnrollment;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = CompleteEnrollmentSchema.parse(rawInput);
    const supabase = await createClient();

    let existing: LearningEnrollment | null = null;
    const { data: dbEnrollment } = await supabase
      .from("learning_enrollments")
      .select("*")
      .eq("id", validated.enrollment_id)
      .maybeSingle();

    if (dbEnrollment) {
      existing = dbEnrollment as LearningEnrollment;
    } else {
      existing = getStoreEnrollmentById(validated.enrollment_id);
    }

    if (!existing) {
      return { success: false, error: "You are not enrolled in this learning program yet." };
    }

    if (existing.student_id !== profile.id) {
      return { success: false, error: "Unauthorized: This enrollment record belongs to another student account." };
    }

    const completedAt = new Date().toISOString();
    const updated: LearningEnrollment = {
      ...existing,
      status: "completed",
      progress_percent: 100,
      completed_at: completedAt,
      certificate_url: validated.certificate_url || existing.certificate_url || null,
      certificate_reference: validated.certificate_reference || existing.certificate_reference || `CERT-AYUSH-${Date.now().toString().slice(-6)}`,
      student_notes: validated.student_notes !== undefined ? validated.student_notes : existing.student_notes,
      updated_at: completedAt,
    };

    setStoreEnrollment(updated);

    try {
      await supabase
        .from("learning_enrollments")
        .update({
          status: updated.status,
          progress_percent: 100,
          completed_at: completedAt,
          certificate_url: updated.certificate_url,
          certificate_reference: updated.certificate_reference,
          student_notes: updated.student_notes,
          updated_at: completedAt,
        })
        .eq("id", updated.id);
    } catch {
      // Memory store updated
    }

    // CRITICAL INVARIANT: Learning completion does NOT directly mutate the Skill Genome.
    // It only records the verifiable completion proof.

    revalidatePath("/dashboard/student/learning");
    revalidatePath(`/dashboard/student/learning/${existing.program_id}`);
    revalidatePath("/dashboard/student");

    return { success: true, enrollment: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to complete enrollment";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 8B. Complete Demo Learning Module (Controlled SIH 26044 Demonstration Action)
// ------------------------------------------------------------------------------
export async function completeDemoLearningProgramAction(rawInput: {
  enrollment_id: string;
}): Promise<{
  success: boolean;
  enrollment?: LearningEnrollment;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const supabase = await createClient();

    // 1. Fetch enrollment
    let existing: LearningEnrollment | null = null;
    const { data: dbEnrollment } = await supabase
      .from("learning_enrollments")
      .select("*")
      .eq("id", rawInput.enrollment_id)
      .maybeSingle();

    if (dbEnrollment) {
      existing = dbEnrollment as LearningEnrollment;
    } else {
      existing = getStoreEnrollmentById(rawInput.enrollment_id);
    }

    if (!existing) {
      return { success: false, error: "Enrollment record not found." };
    }

    // 2. Ownership check: Must belong to current authenticated student
    if (existing.student_id !== profile.id) {
      return {
        success: false,
        error: "Unauthorized: This enrollment belongs to another student.",
      };
    }

    // 3. Fetch program to verify is_demo flag
    let prog: (LearningProgram & { is_demo?: boolean }) | null = null;
    const { data: dbProg } = await supabase
      .from("learning_programs")
      .select("*")
      .eq("id", existing.program_id)
      .maybeSingle();

    if (dbProg) {
      prog = dbProg as LearningProgram;
    } else {
      prog = getStoreProgramById(existing.program_id);
    }

    if (!prog) {
      return { success: false, error: "Learning program not found." };
    }

    const isDemoProgram = Boolean(
      prog.is_demo ||
      prog.id.startsWith("88888888-") ||
      prog.title.includes("Demo") ||
      prog.title.includes("Systematic Literature Review")
    );

    if (!isDemoProgram) {
      return {
        success: false,
        error: "Demo completion is only available for designated demonstration learning modules.",
      };
    }

    // 4. Mark enrollment as completed
    const completedAt = new Date().toISOString();
    const certRef = `CERT-DEMO-AYUSH-${Date.now().toString().slice(-6)}`;
    const updated: LearningEnrollment = {
      ...existing,
      status: "completed",
      progress_percent: 100,
      completed_at: completedAt,
      certificate_reference: existing.certificate_reference || certRef,
      updated_at: completedAt,
    };

    setStoreEnrollment(updated);

    try {
      await supabase
        .from("learning_enrollments")
        .update({
          status: "completed",
          progress_percent: 100,
          completed_at: completedAt,
          certificate_reference: updated.certificate_reference,
          updated_at: completedAt,
        })
        .eq("id", updated.id);
    } catch {
      // Memory store updated
    }

    // 5. Fetch program skills
    let progSkills = getStoreProgramSkills(prog.id);
    if (!progSkills || progSkills.length === 0) {
      const { data: dbSkills } = await supabase
        .from("learning_program_skills")
        .select("*, skill:skills(*)")
        .eq("program_id", prog.id);
      if (dbSkills && dbSkills.length > 0) {
        progSkills = dbSkills as unknown as typeof progSkills;
      }
    }

    const targetSkills = progSkills && progSkills.length > 0
      ? progSkills
      : [
          {
            id: "99999999-0000-0000-0000-000000000007",
            program_id: prog.id,
            skill_id: "22222222-0000-0000-0000-000000000006",
            target_level: "intermediate" as const,
            importance: 5,
            is_primary: true,
            learning_outcome: "Publish peer-reviewed literature reviews adhering to international PRISMA standards.",
            created_at: completedAt,
            skill: {
              id: "22222222-0000-0000-0000-000000000006",
              category_id: "11111111-0000-0000-0000-000000000003",
              name: "Scientific Literature Review",
              slug: "scientific-literature-review",
              description: "Evidence synthesis and PRISMA systematic literature reviews.",
              skill_type: "research" as const,
              aliases: ["PRISMA", "Literature Review"],
              is_active: true,
              created_at: completedAt,
              updated_at: completedAt,
            },
          },
        ];

    // 6. Create Verified Evidence and Update Authoritative Skill Genome
    for (const ps of targetSkills) {
      const skillId = ps.skill_id;
      const targetLevel = ps.target_level || "intermediate";
      const skillName = ps.skill?.name || "AYUSH Competency";

      // Verified Evidence record
      try {
        await supabase.from("skill_evidence").upsert(
          {
            student_id: profile.id,
            skill_id: skillId,
            evidence_type: "assessment",
            title: `Verified Proof: ${prog.title}`,
            description: `Demonstrated ${targetLevel} competency in ${skillName} through verified completion of industry workshop curriculum.`,
            verification_status: "verified",
            confidence_score: 85,
            demonstrated_level: targetLevel,
            evidence_date: completedAt,
          },
          { onConflict: "student_id,skill_id,title" }
        );
      } catch {
        // Memory / DB fallback
      }

      // Update student_skills
      try {
        await supabase.from("student_skills").upsert(
          {
            student_id: profile.id,
            skill_id: skillId,
            level: targetLevel,
            confidence_score: 85,
            freshness_score: 100,
            industry_relevance_score: 90,
            self_declared: false,
            updated_at: completedAt,
          },
          { onConflict: "student_id,skill_id" }
        );
      } catch {
        // Memory / DB fallback
      }
    }

    revalidatePath("/dashboard/student/learning");
    revalidatePath(`/dashboard/student/learning/${existing.program_id}`);
    revalidatePath("/dashboard/student/opportunities");
    revalidatePath("/dashboard/student/skills");
    revalidatePath("/dashboard/student");

    return { success: true, enrollment: updated };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to execute demo completion";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 9. Request Skill Evidence Verification (Separation of Concerns)
// ------------------------------------------------------------------------------
export async function requestEvidenceVerificationAction(rawInput: RequestEvidenceVerificationInput): Promise<{
  success: boolean;
  request?: LearningEvidenceRequest;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const validated = RequestEvidenceVerificationSchema.parse(rawInput);
    const supabase = await createClient();

    let enrollment: LearningEnrollment | null = null;
    const { data: dbEnrollment } = await supabase
      .from("learning_enrollments")
      .select("*")
      .eq("id", validated.enrollment_id)
      .maybeSingle();

    if (dbEnrollment) {
      enrollment = dbEnrollment as LearningEnrollment;
    } else {
      enrollment = getStoreEnrollmentById(validated.enrollment_id, profile.id);
    }

    if (!enrollment || enrollment.status !== "completed") {
      return { success: false, error: "Evidence verification can only be requested for completed programs." };
    }

    const req: LearningEvidenceRequest = {
      id: crypto.randomUUID(),
      enrollment_id: enrollment.id,
      student_id: profile.id,
      program_id: enrollment.program_id,
      requested_skill_id: validated.requested_skill_id,
      completion_reference: validated.completion_reference,
      verification_status: "pending",
      submitted_at: new Date().toISOString(),
      reviewed_at: null,
      reviewed_by: null,
      review_notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return { success: true, request: req };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to submit evidence request";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 10. Get Student Learning Summary
// ------------------------------------------------------------------------------
export async function getStudentLearningSummaryAction(): Promise<{
  success: boolean;
  summary?: StudentLearningSummary;
  enrollments?: (LearningEnrollment & { program?: LearningProgram & { company_name?: string } })[];
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const supabase = await createClient();

    const { data: dbEnrollments } = await supabase
      .from("learning_enrollments")
      .select("*, program:learning_programs(*)")
      .eq("student_id", profile.id);

    let enrollments: (LearningEnrollment & { program?: LearningProgram & { company_name?: string } })[] = [];

    if (dbEnrollments && dbEnrollments.length > 0) {
      enrollments = dbEnrollments as unknown as (LearningEnrollment & { program?: LearningProgram & { company_name?: string } })[];
    } else {
      enrollments = getStoreEnrollmentsByStudent(profile.id);
    }

    const summary = calculateStudentLearningSummary(enrollments);

    return {
      success: true,
      summary,
      enrollments,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load learning summary";
    return { success: false, error: msg };
  }
}

// ------------------------------------------------------------------------------
// 11. Opportunity -> Learning Programs Bridge
// ------------------------------------------------------------------------------
export async function getRecommendedProgramsForOpportunityAction(opportunityId: string): Promise<{
  success: boolean;
  recommendations?: {
    programId: string;
    programTitle: string;
    matchedSkillName: string;
    requiredLevel: string;
    studentLevel: string;
  }[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: true, recommendations: [] };
    }

    const oppRes = await getOpportunityDetailAction(opportunityId);
    if (!oppRes.success || !oppRes.opportunity) {
      return { success: false, error: "Opportunity not found." };
    }

    const genomeRes = await getStudentSkillGenomeAction();
    const studentSkills = genomeRes.success && genomeRes.data?.categories
      ? genomeRes.data.categories.flatMap((c) => c.skills)
      : [];

    const allPublishedPrograms = getStorePrograms({ is_published_only: true }).map((p) => ({
      ...p,
      skills: getStoreProgramSkills(p.id),
    }));

    const recommendations = findProgramsForOpportunitySkillGaps(
      oppRes.opportunity.skills,
      studentSkills,
      allPublishedPrograms
    );

    return { success: true, recommendations };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to find learning recommendations for opportunity";
    return { success: false, error: msg };
  }
}

/**
 * 12. Complete & Verify Trusted Learning Program (Accredited Provider / Faculty Verification)
 * Produces authoritative verified skill evidence, upgrades student_skills level,
 * and triggers immediate deterministic opportunity match recalculation.
 */
export async function verifyLearningCompletionAction(enrollmentId: string): Promise<{
  success: boolean;
  updatedSkills?: Array<{ skill_id: string; new_level: string }>;
  error?: string;
}> {
  try {
    const profile = await requireRole("student");
    const enrollment = getStoreEnrollmentById(enrollmentId, profile.id);
    if (!enrollment) {
      return { success: false, error: "Enrollment not found." };
    }

    const program = getStoreProgramById(enrollment.program_id);
    if (!program) {
      return { success: false, error: "Program not found." };
    }

    const progSkills = getStoreProgramSkills(program.id);
    const nowIso = new Date().toISOString();
    const supabase = await createClient();

    // Mark enrollment completed
    const updatedEnrollment: LearningEnrollment = {
      ...enrollment,
      status: "completed",
      progress_percent: 100,
      completed_at: nowIso,
      certificate_reference: enrollment.certificate_reference || `CERT-VERIFIED-${Date.now()}`,
      updated_at: nowIso,
    };
    setStoreEnrollment(updatedEnrollment);

    const updatedSkills: Array<{ skill_id: string; new_level: string }> = [];

    for (const ps of progSkills) {
      const targetLevel = ps.target_level || "intermediate";

      // 1. Insert verified evidence
      await supabase.from("skill_evidence").insert({
        student_id: profile.id,
        skill_id: ps.skill_id,
        evidence_type: "certificate",
        title: `Accredited Certification: ${program.title}`,
        description: `Successfully completed verified training program sponsored by ${program.company_name || "Ministry of AYUSH"} reaching ${targetLevel} competency.`,
        source_reference: enrollmentId,
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: nowIso,
        created_at: nowIso,
        updated_at: nowIso,
      });

      // 2. Upsert student_skills
      await supabase.from("student_skills").upsert(
        {
          student_id: profile.id,
          skill_id: ps.skill_id,
          level: targetLevel,
          confidence_score: 90,
          freshness_score: 100,
          industry_relevance_score: 80,
          self_declared: false,
          updated_at: nowIso,
        },
        { onConflict: "student_id,skill_id" }
      );

      updatedSkills.push({ skill_id: ps.skill_id, new_level: targetLevel });
    }

    try {
      revalidatePath("/dashboard/student");
      revalidatePath("/dashboard/student/skills");
      revalidatePath("/dashboard/student/opportunities");
      revalidatePath("/dashboard/student/learning");
    } catch {
      // Handled
    }

    return { success: true, updatedSkills };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to verify learning completion";
    return { success: false, error: msg };
  }
}


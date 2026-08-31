"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import {
  createOpportunitySchema,
  opportunityFilterSchema,
  updateOpportunitySchema,
  type CreateOpportunityInput,
  type OpportunityFilterInput,
  type UpdateOpportunityInput,
} from "@/lib/validation/opportunity";
import { evaluateEligibility } from "@/lib/matching/eligibility";
import { calculateOpportunityMatch } from "@/lib/matching/match";
import { generateMatchExplanation } from "@/lib/matching/explain";
import type {
  CandidateMatchView,
  MatchExplanation,
  OpportunityMatchResult,
  OpportunityWithSkills,
  Skill,
  SkillEvidence,
  StudentAcademicProfile,
  StudentEligibilityProfile,
  StudentSkillDetail,
} from "@/types/domain";

/**
 * Fetch published opportunities for student discovery with computed match scores & eligibility
 */
export async function getOpportunitiesAction(
  filterInput?: OpportunityFilterInput
): Promise<{
  success: boolean;
  opportunities?: (OpportunityWithSkills & {
    match: OpportunityMatchResult;
    explanation: MatchExplanation;
  })[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    const supabase = await createClient();

    // 1. Query published opportunities with skills and eligibility
    const { data: rawOpportunities, error: oppError } = await supabase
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
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (oppError) {
      return { success: false, error: oppError.message };
    }

    // 2. Fetch student skills, evidence, attempts, and authoritative academic profile
    let studentSkills: StudentSkillDetail[] = [];
    let studentEvidence: SkillEvidence[] = [];
    let assessmentAverage = 0;
    let academicProfile: StudentAcademicProfile | null = null;

    if (profile?.role === "student") {
      const studentId = profile.id;

      const [skillsRes, evidenceRes, attemptsRes, academicRes] = await Promise.all([
        supabase
          .from("student_skills")
          .select("*, skills (*)")
          .eq("student_id", studentId),
        supabase
          .from("skill_evidence")
          .select("*")
          .eq("student_id", studentId),
        supabase
          .from("assessment_attempts")
          .select("score, max_score, percentage")
          .eq("student_id", studentId)
          .eq("status", "submitted"),
        supabase
          .from("student_academic_profiles")
          .select("*")
          .eq("profile_id", studentId)
          .maybeSingle(),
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

    // Fetch industry profile names to avoid N+1
    const industryIds = Array.from(new Set(rawOpportunities.map((o) => o.industry_profile_id)));
    const { data: industryProfiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", industryIds);

    const industryMap = new Map<string, string>();
    (industryProfiles || []).forEach((p) => {
      industryMap.set(p.id, p.full_name);
    });

    // Construct authoritative student eligibility profile
    const studentEligibility: StudentEligibilityProfile = {
      student_id: profile?.id || "guest",
      degree: academicProfile?.degree || null,
      program: academicProfile?.program || null,
      cgpa: academicProfile?.cgpa !== undefined ? Number(academicProfile.cgpa) : null,
      graduation_year: academicProfile?.graduation_year ?? null,
      preferred_work_mode: null,
      location: null,
      is_verified: profile?.is_active ?? false,
      academic_verification_status: academicProfile?.verification_status || null,
    };

    // 3. Process opportunities with deterministic matching & eligibility
    const processed = rawOpportunities.map((raw) => {
      const oppWithSkills: OpportunityWithSkills = {
        id: raw.id,
        industry_profile_id: raw.industry_profile_id,
        company_name: industryMap.get(raw.industry_profile_id) || "AYUSH Enterprise",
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

      const eligibility = evaluateEligibility(studentEligibility, oppWithSkills.eligibility_rules);

      const match = calculateOpportunityMatch(
        oppWithSkills,
        studentSkills,
        studentEvidence,
        eligibility,
        assessmentAverage
      );

      const explanation = generateMatchExplanation(match, oppWithSkills);

      return {
        ...oppWithSkills,
        match,
        explanation,
      };
    });

    // 4. Apply Filters & Sorting
    let filtered = processed;
    if (filterInput) {
      const parsed = opportunityFilterSchema.parse(filterInput);
      if (parsed.query) {
        const q = parsed.query.toLowerCase();
        filtered = filtered.filter(
          (o) =>
            o.title.toLowerCase().includes(q) ||
            o.description.toLowerCase().includes(q) ||
            o.domain.toLowerCase().includes(q) ||
            o.company_name.toLowerCase().includes(q)
        );
      }
      if (parsed.type) {
        filtered = filtered.filter((o) => o.opportunity_type === parsed.type);
      }
      if (parsed.work_mode) {
        filtered = filtered.filter((o) => o.work_mode === parsed.work_mode);
      }
      if (parsed.sort_by === "deadline") {
        filtered.sort((a, b) => {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        });
      } else if (parsed.sort_by === "newest") {
        filtered.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      } else {
        filtered.sort((a, b) => b.match.matchScore - a.match.matchScore);
      }
    } else {
      // Default: Sort by match score descending
      filtered.sort((a, b) => b.match.matchScore - a.match.matchScore);
    }

    return { success: true, opportunities: filtered };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load opportunities",
    };
  }
}

/**
 * Fetch detailed single opportunity with full match breakdown & explanation
 */
export async function getOpportunityDetailAction(
  opportunityId: string
): Promise<{
  success: boolean;
  opportunity?: OpportunityWithSkills;
  match?: OpportunityMatchResult;
  explanation?: MatchExplanation;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    const supabase = await createClient();

    const { data: raw, error: oppError } = await supabase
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

    if (oppError || !raw) {
      return { success: false, error: oppError?.message || "Opportunity not found" };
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

    let studentSkills: StudentSkillDetail[] = [];
    let studentEvidence: SkillEvidence[] = [];
    let assessmentAverage = 0;
    let academicProfile: StudentAcademicProfile | null = null;

    if (profile?.role === "student") {
      const studentId = profile.id;

      const [skillsRes, evidenceRes, attemptsRes, academicRes] = await Promise.all([
        supabase
          .from("student_skills")
          .select("*, skills (*)")
          .eq("student_id", studentId),
        supabase
          .from("skill_evidence")
          .select("*")
          .eq("student_id", studentId),
        supabase
          .from("assessment_attempts")
          .select("score, max_score, percentage")
          .eq("student_id", studentId)
          .eq("status", "submitted"),
        supabase
          .from("student_academic_profiles")
          .select("*")
          .eq("profile_id", studentId)
          .maybeSingle(),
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

    const eligibility = evaluateEligibility(studentEligibility, oppWithSkills.eligibility_rules);

    const match = calculateOpportunityMatch(
      oppWithSkills,
      studentSkills,
      studentEvidence,
      eligibility,
      assessmentAverage
    );

    const explanation = generateMatchExplanation(match, oppWithSkills);

    return {
      success: true,
      opportunity: oppWithSkills,
      match,
      explanation,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load opportunity details",
    };
  }
}

/**
 * Fetch recruiter's own opportunities
 */
export async function getIndustryOpportunitiesAction(): Promise<{
  success: boolean;
  opportunities?: (OpportunityWithSkills & { candidate_count: number })[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry role required" };
    }

    const supabase = await createClient();

    const { data: rawOpportunities, error: oppError } = await supabase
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
      .eq("industry_profile_id", profile.id)
      .order("created_at", { ascending: false });

    if (oppError) {
      return { success: false, error: oppError.message };
    }

    // Count eligible registered students as potential candidate pool
    const { count: studentCount } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "student")
      .eq("is_active", true);

    const result = rawOpportunities.map((raw) => {
      const oppWithSkills: OpportunityWithSkills = {
        id: raw.id,
        industry_profile_id: raw.industry_profile_id,
        company_name: profile.full_name,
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

      return {
        ...oppWithSkills,
        candidate_count: studentCount || 0,
      };
    });

    return { success: true, opportunities: result };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load industry opportunities",
    };
  }
}

/**
 * Create a new Industry Opportunity with skills and eligibility rules
 */
export async function createOpportunityAction(
  input: CreateOpportunityInput
): Promise<{ success: boolean; opportunityId?: string; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry recruiter role required" };
    }

    const validated = createOpportunitySchema.parse(input);
    const supabase = await createClient();

    // 1. Insert Opportunity
    const { data: opp, error: oppErr } = await supabase
      .from("opportunities")
      .insert({
        industry_profile_id: profile.id,
        title: validated.title,
        description: validated.description,
        opportunity_type: validated.opportunity_type,
        domain: validated.domain,
        location: validated.location,
        work_mode: validated.work_mode,
        duration: validated.duration,
        stipend: validated.stipend || null,
        application_email: validated.application_email || null,
        application_url: validated.application_url || null,
        deadline: validated.deadline || null,
        status: "published",
        is_demo: false,
      })
      .select("id")
      .single();

    if (oppErr || !opp) {
      return { success: false, error: oppErr?.message || "Failed to create opportunity" };
    }

    // 2. Insert Opportunity Skills
    const skillInserts = validated.skills.map((s) => ({
      opportunity_id: opp.id,
      skill_id: s.skill_id,
      importance: s.importance,
      is_mandatory: s.is_mandatory,
      minimum_level: s.minimum_level,
    }));

    const { error: skillErr } = await supabase
      .from("opportunity_skills")
      .insert(skillInserts);

    if (skillErr) {
      return { success: false, error: `Created opportunity but failed to attach skills: ${skillErr.message}` };
    }

    // 3. Insert Eligibility Rules
    if (validated.eligibility) {
      const { error: eligErr } = await supabase
        .from("opportunity_eligibility_rules")
        .insert({
          opportunity_id: opp.id,
          minimum_cgpa: validated.eligibility.minimum_cgpa ?? null,
          allowed_degrees: validated.eligibility.allowed_degrees || [],
          graduation_year_min: validated.eligibility.graduation_year_min ?? null,
          graduation_year_max: validated.eligibility.graduation_year_max ?? null,
          allowed_work_modes: validated.eligibility.allowed_work_modes || [],
          location_requirement: validated.eligibility.location_requirement ?? null,
          requires_verified_profile: validated.eligibility.requires_verified_profile ?? true,
        });

      if (eligErr) {
        return { success: false, error: `Failed to create eligibility rules: ${eligErr.message}` };
      }
    }

    return { success: true, opportunityId: opp.id };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create opportunity",
    };
  }
}

/**
 * Update an existing Opportunity
 */
export async function updateOpportunityAction(
  opportunityId: string,
  input: UpdateOpportunityInput
): Promise<{ success: boolean; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry role required" };
    }

    const validated = updateOpportunitySchema.parse(input);
    const supabase = await createClient();

    // Verify ownership
    const { data: existing } = await supabase
      .from("opportunities")
      .select("id, industry_profile_id")
      .eq("id", opportunityId)
      .single();

    if (!existing || existing.industry_profile_id !== profile.id) {
      return { success: false, error: "Access Denied: You do not own this opportunity" };
    }

    const updatePayload: Record<string, unknown> = {};
    if (validated.title !== undefined) updatePayload.title = validated.title;
    if (validated.description !== undefined) updatePayload.description = validated.description;
    if (validated.opportunity_type !== undefined) updatePayload.opportunity_type = validated.opportunity_type;
    if (validated.domain !== undefined) updatePayload.domain = validated.domain;
    if (validated.location !== undefined) updatePayload.location = validated.location;
    if (validated.work_mode !== undefined) updatePayload.work_mode = validated.work_mode;
    if (validated.duration !== undefined) updatePayload.duration = validated.duration;
    if (validated.stipend !== undefined) updatePayload.stipend = validated.stipend;
    if (validated.application_email !== undefined) updatePayload.application_email = validated.application_email;
    if (validated.application_url !== undefined) updatePayload.application_url = validated.application_url;
    if (validated.deadline !== undefined) updatePayload.deadline = validated.deadline;

    if (Object.keys(updatePayload).length > 0) {
      const { error } = await supabase
        .from("opportunities")
        .update(updatePayload)
        .eq("id", opportunityId);

      if (error) return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update opportunity",
    };
  }
}

/**
 * Publish Opportunity
 */
export async function publishOpportunityAction(
  opportunityId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry role required" };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("opportunities")
      .update({ status: "published", updated_at: new Date().toISOString() })
      .eq("id", opportunityId)
      .eq("industry_profile_id", profile.id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to publish opportunity",
    };
  }
}

/**
 * Close Opportunity
 */
export async function closeOpportunityAction(
  opportunityId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry role required" };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("opportunities")
      .update({ status: "closed", updated_at: new Date().toISOString() })
      .eq("id", opportunityId)
      .eq("industry_profile_id", profile.id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to close opportunity",
    };
  }
}

/**
 * Privacy-Preserving Recruiter Candidate Discovery & Explainable Ranking
 * Strictly opportunity-scoped: Recruiter can only access candidate rankings for their own opportunity.
 * Projects safe summary fields and strictly omits personal contacts, phone numbers, and raw answers.
 */
export async function getOpportunityCandidatesAction(
  opportunityId: string
): Promise<{
  success: boolean;
  opportunity?: OpportunityWithSkills;
  candidates?: CandidateMatchView[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "industry") {
      return { success: false, error: "Access Denied: Industry recruiter role required" };
    }

    const supabase = await createClient();

    // 1. Fetch opportunity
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
      return { success: false, error: "Opportunity not found" };
    }

    // Verify ownership: Recruiter can only see candidates for their own opportunity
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
      eligibility_rules: (rawOpp.opportunity_eligibility_rules as unknown[])?.[0] as unknown as OpportunityWithSkills["eligibility_rules"] || null,
    };

    // 2. Fetch active students in batches
    const { data: studentProfiles } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "student")
      .eq("is_active", true);

    if (!studentProfiles || studentProfiles.length === 0) {
      return { success: true, opportunity: oppWithSkills, candidates: [] };
    }

    const studentIds = studentProfiles.map((p) => p.id);

    // 3. Fetch student skills, evidence, attempts, and authoritative academic profiles in bulk
    const [skillsRes, evidenceRes, attemptsRes, academicProfilesRes] = await Promise.all([
      supabase
        .from("student_skills")
        .select("*, skills (*)")
        .in("student_id", studentIds),
      supabase
        .from("skill_evidence")
        .select("*")
        .in("student_id", studentIds),
      supabase
        .from("assessment_attempts")
        .select("student_id, percentage")
        .in("student_id", studentIds)
        .eq("status", "submitted"),
      supabase
        .from("student_academic_profiles")
        .select("*")
        .in("profile_id", studentIds),
    ]);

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

    const attemptsByStudent = new Map<string, number[]>();
    (attemptsRes.data || []).forEach((row) => {
      const arr = attemptsByStudent.get(row.student_id) || [];
      arr.push(Number(row.percentage || 0));
      attemptsByStudent.set(row.student_id, arr);
    });

    const academicByStudent = new Map<string, StudentAcademicProfile>();
    (academicProfilesRes.data || []).forEach((row) => {
      academicByStudent.set(row.profile_id, row as unknown as StudentAcademicProfile);
    });

    // 4. Compute privacy-safe candidate projections with authoritative data
    const candidateProjections: CandidateMatchView[] = studentProfiles.map((student) => {
      const sSkills = skillsByStudent.get(student.id) || [];
      const sEvidence = evidenceByStudent.get(student.id) || [];
      const sAttempts = attemptsByStudent.get(student.id) || [];
      const sAcademic = academicByStudent.get(student.id);

      const sAssessmentAvg =
        sAttempts.length > 0
          ? Math.round(sAttempts.reduce((a, b) => a + b, 0) / sAttempts.length)
          : 0;

      const eligibilityProfile: StudentEligibilityProfile = {
        student_id: student.id,
        degree: sAcademic?.degree || null,
        program: sAcademic?.program || null,
        cgpa: sAcademic?.cgpa !== undefined ? Number(sAcademic.cgpa) : null,
        graduation_year: sAcademic?.graduation_year ?? null,
        preferred_work_mode: oppWithSkills.work_mode,
        location: oppWithSkills.location,
        is_verified: student.is_active,
        academic_verification_status: sAcademic?.verification_status || null,
      };

      const eligibility = evaluateEligibility(eligibilityProfile, oppWithSkills.eligibility_rules);

      const match = calculateOpportunityMatch(
        oppWithSkills,
        sSkills,
        sEvidence,
        eligibility,
        sAssessmentAvg
      );

      const explanation = generateMatchExplanation(match, oppWithSkills);

      return {
        student_id: student.id,
        display_name: student.full_name,
        institution_name: "All India Institute of Ayurveda",
        department: "Department of Panchakarma & Clinical Research",
        match_score: match.matchScore,
        match_coverage: match.matchCoverage,
        overall_match: match.matchScore,
        skill_match: match.skillMatch,
        verified_evidence_score: match.evidenceScore,
        satisfied_skills: match.satisfiedSkills.map((s) => `${s.skill.name} (${s.student_level})`),
        partial_skills: match.partialSkills.map((s) => `${s.skill.name} (Current: ${s.student_level}, Req: ${s.required_level})`),
        missing_skills: match.missingSkills.map((s) => s.skill.name),
        eligibility_passed: match.eligibility.eligible,
        mandatory_skills_met: match.mandatorySkillStatuses.every((s) => s.skill_met),
        application_readiness: match.applicationReady,
        why_ranked_summary: explanation.whyMatch,
        blocker_codes: match.blockerCodes,
      };
    });

    // 5. Deterministic Ranking Priority (Hardened Point 19):
    // 1. Eligibility passed (true first)
    // 2. Mandatory skills met (true first)
    // 3. Application readiness (true first)
    // 4. Overall match score / match_score (descending)
    // 5. Verified evidence score (descending)
    // 6. Stable deterministic tie-breaker: student_id (ascending)
    candidateProjections.sort((a, b) => {
      if (a.eligibility_passed !== b.eligibility_passed) {
        return a.eligibility_passed ? -1 : 1;
      }
      if (a.mandatory_skills_met !== b.mandatory_skills_met) {
        return a.mandatory_skills_met ? -1 : 1;
      }
      if (a.application_readiness !== b.application_readiness) {
        return a.application_readiness ? -1 : 1;
      }
      if (b.match_score !== a.match_score) {
        return b.match_score - a.match_score;
      }
      if (b.verified_evidence_score !== a.verified_evidence_score) {
        return b.verified_evidence_score - a.verified_evidence_score;
      }
      return a.student_id.localeCompare(b.student_id);
    });

    return {
      success: true,
      opportunity: oppWithSkills,
      candidates: candidateProjections,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load candidates",
    };
  }
}

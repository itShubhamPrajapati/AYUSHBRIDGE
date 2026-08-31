"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import {
  createInterviewSession,
  submitAnswerAndEvaluate,
} from "./interview-engine";
import type {
  Interview,
  InterviewAnswerSource,
  InterviewLanguage,
  InterviewMode,
  InterviewQuestion,
  InterviewReport,
} from "@/types/domain";
import type { GeneratedAnswerEvaluation, GeneratedInterviewReport } from "./schemas";

/**
 * Start a new AI Adaptive Interview Session
 */
export async function startInterviewAction(params: {
  careerRoleId: string;
  opportunityId?: string | null;
  mode?: InterviewMode;
  language?: InterviewLanguage;
}): Promise<{
  success: boolean;
  interview?: Interview;
  firstQuestion?: InterviewQuestion;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied: Student role required to take interviews" };
    }

    const { interview, firstQuestion } = await createInterviewSession({
      studentId: profile.id,
      careerRoleId: params.careerRoleId,
      opportunityId: params.opportunityId,
      mode: params.mode || "text",
      language: params.language || "en",
    });

    return { success: true, interview, firstQuestion };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to start interview session",
    };
  }
}

/**
 * Submit answer, evaluate, and fetch next adaptive question (or complete)
 */
export async function submitInterviewAnswerAction(params: {
  interviewId: string;
  questionId: string;
  answerText: string;
  answerSource?: InterviewAnswerSource;
  durationSeconds?: number;
}): Promise<{
  success: boolean;
  evaluation?: GeneratedAnswerEvaluation;
  isComplete?: boolean;
  nextQuestion?: InterviewQuestion;
  report?: GeneratedInterviewReport;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied: Student role required" };
    }

    const result = await submitAnswerAndEvaluate({
      interviewId: params.interviewId,
      questionId: params.questionId,
      studentId: profile.id,
      answerText: params.answerText,
      answerSource: params.answerSource || "text",
      durationSeconds: params.durationSeconds,
    });

    return {
      success: true,
      evaluation: result.evaluation,
      isComplete: result.isComplete,
      nextQuestion: result.nextQuestion,
      report: result.report,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to submit answer",
    };
  }
}

/**
 * Switch preferred interview language mid-session
 * Preserves all answered questions and existing progress
 */
export async function switchInterviewLanguageAction(params: {
  interviewId: string;
  newLanguage: InterviewLanguage;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied" };
    }

    const supabase = await createClient();
    const { error: updateErr } = await supabase
      .from("interviews")
      .update({
        interview_language: params.newLanguage,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.interviewId)
      .eq("student_id", profile.id);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to switch language",
    };
  }
}

import {
  retrieveInterviewSession,
  retrieveStudentInterviews,
} from "./interview-session-store";

/**
 * Get active interview session with questions and answers
 */
export async function getInterviewSessionAction(interviewId: string): Promise<{
  success: boolean;
  interview?: Interview;
  questions?: InterviewQuestion[];
  latestQuestion?: InterviewQuestion;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied" };
    }

    // Check server session store first
    const local = retrieveInterviewSession(interviewId, profile.id);
    if (local) {
      return {
        success: true,
        interview: local.interview,
        questions: local.questions,
        latestQuestion: local.questions[local.questions.length - 1],
      };
    }

    const supabase = await createClient();
    const { data: interview, error: intErr } = await supabase
      .from("interviews")
      .select("*, career_roles (*)")
      .eq("id", interviewId)
      .eq("student_id", profile.id)
      .single();

    if (intErr || !interview) {
      return { success: false, error: "Interview not found" };
    }

    const { data: questions } = await supabase
      .from("interview_questions")
      .select("*, skills (*), interview_evaluations (*), interview_answers (*)")
      .eq("interview_id", interviewId)
      .order("question_number", { ascending: true });

    const qList = (questions || []) as unknown as InterviewQuestion[];
    const latestQuestion = qList[qList.length - 1];

    return {
      success: true,
      interview: interview as unknown as Interview,
      questions: qList,
      latestQuestion,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load interview",
    };
  }
}

/**
 * Get completed interview report
 */
export async function getInterviewReportAction(interviewId: string): Promise<{
  success: boolean;
  interview?: Interview;
  report?: InterviewReport;
  questions?: InterviewQuestion[];
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return { success: false, error: "Access Denied" };
    }

    const local = retrieveInterviewSession(interviewId, profile.id);
    if (local && local.report) {
      return {
        success: true,
        interview: local.interview,
        report: local.report,
        questions: local.questions,
      };
    }

    const supabase = await createClient();
    const [intRes, repRes, qRes] = await Promise.all([
      supabase.from("interviews").select("*, career_roles (*)").eq("id", interviewId).single(),
      supabase.from("interview_reports").select("*").eq("interview_id", interviewId).single(),
      supabase.from("interview_questions").select("*, skills (*), interview_evaluations (*), interview_answers (*)").eq("interview_id", interviewId).order("question_number", { ascending: true }),
    ]);

    if (intRes.error || !intRes.data || repRes.error || !repRes.data) {
      return { success: false, error: "Interview report not found" };
    }

    return {
      success: true,
      interview: intRes.data as unknown as Interview,
      report: repRes.data as unknown as InterviewReport,
      questions: (qRes.data || []) as unknown as InterviewQuestion[],
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to fetch report",
    };
  }
}

/**
 * Get all interviews taken by current student
 */
export async function getStudentInterviewsAction(): Promise<{
  success: boolean;
  interviews?: Array<Interview & { career_role: { name: string; domain: string }; report?: InterviewReport | null }>;
  error?: string;
}> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role !== "student") {
      return { success: false, error: "Access Denied" };
    }

    const localSessions = retrieveStudentInterviews(profile.id).map((s) => ({
      ...s.interview,
      career_role: s.interview.career_role || { name: "Career Interview", domain: "AYUSH" },
      report: s.report,
    }));

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("interviews")
      .select("*, career_roles (name, domain), interview_reports (*)")
      .eq("student_id", profile.id)
      .order("created_at", { ascending: false });

    const dbInterviews = !error && data
      ? data.map((row) => ({
          ...row,
          career_role: row.career_roles as { name: string; domain: string },
          report: (row.interview_reports as unknown as InterviewReport[])?.[0] || null,
        }))
      : [];

    // Merge without duplicates
    const seen = new Set<string>();
    const merged: Array<Interview & { career_role: { name: string; domain: string }; report?: InterviewReport | null }> = [];

    for (const item of [...localSessions, ...dbInterviews]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item as unknown as Interview & { career_role: { name: string; domain: string }; report?: InterviewReport | null });
      }
    }

    return { success: true, interviews: merged };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to fetch interviews",
    };
  }
}

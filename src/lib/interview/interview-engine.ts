import { createClient } from "@/lib/supabase/server";
import { executeAIAnalysis } from "@/lib/ai/client";
import { AIError } from "@/lib/ai/errors";
import { InterviewError } from "./interview-errors";
import {
  generateInterviewBlueprint,
  determineNextQuestionTarget,
} from "./interview-policy";
import {
  buildQuestionPrompt,
  buildEvaluationPrompt,
  buildReportPrompt,
  type StudentPromptContext,
  type OpportunityPromptContext,
  type QuestionHistoryItem,
} from "./interview-prompts";
import {
  generatedInterviewQuestionSchema,
  generatedAnswerEvaluationSchema,
  generatedInterviewReportSchema,
  type GeneratedInterviewQuestion,
  type GeneratedAnswerEvaluation,
  type GeneratedInterviewReport,
  type InterviewBlueprint,
} from "./schemas";
import {
  calculateSkillGap,
} from "@/lib/assessment/skill-engine";
import type {
  CareerRole,
  Interview,
  InterviewAnswer,
  InterviewAnswerSource,
  InterviewEvaluation,
  InterviewLanguage,
  InterviewMode,
  InterviewQuestion,
  InterviewReport,
  OpportunityWithSkills,
  RoleSkill,
  Skill,
  StudentSkillDetail,
} from "@/types/domain";

import {
  storeInterviewSession,
  retrieveInterviewSession,
  appendQuestionToSession,
  appendAnswerToSession,
  appendEvaluationToSession,
  setSessionReport,
} from "./interview-session-store";

export interface StartInterviewParams {
  studentId: string;
  careerRoleId: string;
  opportunityId?: string | null;
  mode?: InterviewMode;
  language?: InterviewLanguage;
}

/**
 * Creates a new interview session with a deterministic blueprint and generates Question #1
 */
export async function createInterviewSession(
  params: StartInterviewParams
): Promise<{ interview: Interview; firstQuestion: InterviewQuestion }> {
  const supabase = await createClient();
  const { studentId, careerRoleId, opportunityId, mode = "text", language = "en" } = params;

  // 1. Fetch Career Role and Role Skills
  const { data: roleData, error: roleErr } = await supabase
    .from("career_roles")
    .select("*, role_skills (*, skills (*))")
    .eq("id", careerRoleId)
    .single();

  if (roleErr || !roleData) {
    throw new InterviewError("INTERVIEW_NOT_FOUND", "Target career role not found.");
  }

  const careerRole: CareerRole = {
    id: roleData.id,
    name: roleData.name,
    slug: roleData.slug,
    domain: roleData.domain,
    description: roleData.description,
    is_active: roleData.is_active,
    created_at: roleData.created_at,
    updated_at: roleData.updated_at,
  };

  const roleSkills: (RoleSkill & { skill: Skill })[] = ((roleData.role_skills as unknown[]) || []).map((rs: unknown) => {
    const item = rs as {
      id: string;
      role_id: string;
      skill_id: string;
      minimum_level: StudentSkillDetail["level"];
      importance: number;
      is_mandatory: boolean;
      created_at: string;
      skills: Skill;
    };
    return {
      id: item.id,
      role_id: item.role_id,
      skill_id: item.skill_id,
      minimum_level: item.minimum_level,
      importance: item.importance,
      is_mandatory: item.is_mandatory,
      created_at: item.created_at,
      skill: item.skills,
    };
  });

  // 2. Fetch Optional Opportunity
  let opportunity: OpportunityWithSkills | null = null;
  if (opportunityId) {
    const { data: oppData } = await supabase
      .from("opportunities")
      .select("*, opportunity_skills (*, skills (*))")
      .eq("id", opportunityId)
      .maybeSingle();

    if (oppData) {
      opportunity = oppData as unknown as OpportunityWithSkills;
    }
  }

  // 3. Fetch Student Skills & Academic Profile
  const [skillsRes, academicRes, profileRes] = await Promise.all([
    supabase.from("student_skills").select("*, skills (*), skill_evidence (*)").eq("student_id", studentId),
    supabase.from("academic_profiles").select("*").eq("student_id", studentId).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", studentId).maybeSingle(),
  ]);

  const studentSkills: StudentSkillDetail[] = (skillsRes.data || []).map((row) => ({
    ...row,
    skill: row.skills as unknown as StudentSkillDetail["skill"],
    evidence: (row.skill_evidence as unknown as StudentSkillDetail["evidence"]) || [],
  }));

  const skillGaps = calculateSkillGap(studentSkills, roleSkills);

  // 4. Generate Deterministic Blueprint
  const blueprint = generateInterviewBlueprint({
    careerRole,
    roleSkills,
    opportunity,
    studentSkills,
    skillGaps,
  });

  // 5. Insert Interview Record
  const newInterviewId = crypto.randomUUID();
  const now = new Date().toISOString();
  let interviewRecord: Interview;

  const { data: newInterview, error: insertErr } = await supabase
    .from("interviews")
    .insert({
      id: newInterviewId,
      student_id: studentId,
      career_role_id: careerRoleId,
      opportunity_id: opportunityId || null,
      mode,
      interview_language: language,
      status: "in_progress",
      current_question_index: 0,
      blueprint: blueprint as unknown as import("@/types/database.types").Json,
      started_at: now,
    })
    .select("*")
    .single();

  if (!insertErr && newInterview) {
    interviewRecord = newInterview as unknown as Interview;
  } else {
    interviewRecord = {
      id: newInterviewId,
      student_id: studentId,
      career_role_id: careerRoleId,
      opportunity_id: opportunityId || null,
      mode,
      interview_language: language,
      status: "in_progress",
      current_question_index: 0,
      blueprint: blueprint as unknown as import("@/types/database.types").Json,
      started_at: now,
      created_at: now,
      updated_at: now,
      completed_at: null,
    };
  }

  // Register in server session store for immediate resilience
  storeInterviewSession({
    interview: {
      ...interviewRecord,
      career_roles: careerRole,
      career_role: { name: careerRole.name, domain: careerRole.domain },
    },
    questions: [],
    answers: [],
    evaluations: [],
    report: null,
  });

  // Prepare Student Prompt Context
  const studentContext: StudentPromptContext = {
    studentName: profileRes.data?.full_name || "AYUSH Candidate",
    academicProfile: academicRes.data
      ? {
          degree: academicRes.data.degree_program || undefined,
          institution: academicRes.data.institution_name || undefined,
          graduationYear: academicRes.data.graduation_year || undefined,
          gpa: academicRes.data.gpa || undefined,
        }
      : undefined,
    verifiedSkills: studentSkills.map((s) => ({
      name: s.skill?.name || "Skill",
      level: s.level,
      confidence: s.confidence_score,
      evidenceCount: s.evidence?.length || 0,
    })),
  };

  // Prepare Opportunity Prompt Context
  const oppPromptContext: OpportunityPromptContext | null = opportunity
    ? {
        title: opportunity.title,
        organization: opportunity.company_name || "Industry Partner",
        type: opportunity.opportunity_type || "Clinical Internship",
        mandatorySkills: opportunity.skills?.filter((s) => s.is_mandatory).map((s) => s.skill?.name).filter(Boolean) as string[],
        description: opportunity.description || undefined,
      }
    : null;

  // 6. Generate Question #1
  const firstQuestion = await generateNextQuestion({
    interview: interviewRecord,
    blueprint,
    totalAnswered: 0,
    roleTitle: careerRole.name,
    roleDomain: careerRole.domain,
    roleDescription: careerRole.description || undefined,
    language,
    studentId,
    studentContext,
    opportunityContext: oppPromptContext,
  });

  return {
    interview: {
      ...interviewRecord,
      career_roles: careerRole,
      career_role: { name: careerRole.name, domain: careerRole.domain },
    } as unknown as Interview,
    firstQuestion,
  };
}

/**
 * Generates and persists the next adaptive question in the session
 */
export async function generateNextQuestion(params: {
  interview: Interview;
  blueprint: InterviewBlueprint;
  totalAnswered: number;
  roleTitle: string;
  roleDomain?: string;
  roleDescription?: string;
  language: InterviewLanguage;
  studentId: string;
  studentContext?: StudentPromptContext;
  opportunityContext?: OpportunityPromptContext | null;
  history?: QuestionHistoryItem[];
  lastEvaluation?: GeneratedAnswerEvaluation | null;
  lastQuestionCategory?: InterviewQuestion["category"];
  lastSkillId?: string;
  lastQuestionType?: InterviewQuestion["question_type"];
  lastDifficulty?: InterviewQuestion["difficulty"];
}): Promise<InterviewQuestion> {
  const {
    interview,
    blueprint,
    totalAnswered,
    roleTitle,
    roleDomain,
    roleDescription,
    language,
    studentId,
    studentContext,
    opportunityContext,
    history = [],
    lastEvaluation,
    lastQuestionCategory,
    lastSkillId,
    lastQuestionType,
    lastDifficulty,
  } = params;

  // 1. Determine next target from adaptive policy
  const decision = determineNextQuestionTarget({
    blueprint,
    totalAnswered,
    lastEvaluation,
    lastQuestionCategory,
    lastSkillId,
    lastQuestionType,
    lastDifficulty,
  });

  if (decision.action === "complete_interview") {
    throw new InterviewError(
      "INTERVIEW_QUESTION_LIMIT_REACHED",
      "All required competencies have been evaluated. Interview is ready to be completed."
    );
  }

  const skillId = decision.skillId!;
  const skillName = decision.skillName!;
  const category = decision.category!;
  const difficulty = decision.difficulty!;
  const questionType = decision.questionType!;
  const questionNumber = decision.questionNumber;

  // 2. Build Gemini prompt with full student, role, opportunity, and trajectory context
  const { systemPrompt, userPrompt } = buildQuestionPrompt({
    roleTitle,
    roleDomain,
    roleDescription,
    skillId,
    skillName,
    category,
    difficulty,
    questionType,
    questionNumber,
    language,
    studentContext,
    opportunityContext,
    history,
    previousAnswerSummary: lastEvaluation?.strengths?.[0] || lastEvaluation?.gaps?.[0],
    followUpReason: lastEvaluation?.follow_up_reason,
    detectedGap: lastEvaluation?.gaps?.[0],
  });

  // 3. Invoke Gemini AI with error mapping
  let generated: GeneratedInterviewQuestion;
  try {
    generated = await executeAIAnalysis<GeneratedInterviewQuestion>({
      feature: "career_advisor",
      systemPrompt,
      userPrompt,
      schema: generatedInterviewQuestionSchema,
      rawInputForHash: `${interview.id}:${questionNumber}:${language}:${skillId}:${difficulty}:${category}`,
      userId: studentId,
    });
  } catch (err: unknown) {
    if (err instanceof AIError) {
      throw new InterviewError("INTERVIEW_AI_UNAVAILABLE", err.userMessage, err.status);
    }
    throw new InterviewError("INTERVIEW_AI_UNAVAILABLE", "AI question generation failed. Please retry.");
  }

  // 4. Duplicate Question Guard: Compare generated question against existing questions in this session
  const supabase = await createClient();
  const { data: existingQuestions } = await supabase
    .from("interview_questions")
    .select("question_text")
    .eq("interview_id", interview.id);

  const existingTexts = new Set(
    (existingQuestions || []).map((q) => q.question_text.trim().toLowerCase())
  );

  // If question is an exact duplicate, append domain scenario context
  if (existingTexts.has(generated.question.trim().toLowerCase())) {
    generated.question = `In an advanced clinical trial scenario for ${roleTitle}: ${generated.question}`;
  }

  // 5. Persist generated question to DB & session store
  const newQId = crypto.randomUUID();
  let savedQuestionRecord: InterviewQuestion;

  const { data: savedQuestion } = await supabase
    .from("interview_questions")
    .insert({
      id: newQId,
      interview_id: interview.id,
      skill_id: skillId,
      question_number: questionNumber,
      category,
      difficulty,
      question_text: generated.question,
      question_type: questionType,
      purpose: generated.purpose,
    })
    .select("*")
    .single();

  if (savedQuestion) {
    savedQuestionRecord = savedQuestion as unknown as InterviewQuestion;
  } else {
    savedQuestionRecord = {
      id: newQId,
      interview_id: interview.id,
      skill_id: skillId,
      question_number: questionNumber,
      category,
      difficulty,
      question_text: generated.question,
      question_type: questionType,
      purpose: generated.purpose,
      created_at: new Date().toISOString(),
    };
  }

  appendQuestionToSession(interview.id, savedQuestionRecord);

  // 6. Update interview progress
  await supabase
    .from("interviews")
    .update({ current_question_index: questionNumber, updated_at: new Date().toISOString() })
    .eq("id", interview.id);

  return savedQuestionRecord;
}

/**
 * Submits student answer, evaluates answer via Gemini AI, and triggers next step
 */
export async function submitAnswerAndEvaluate(params: {
  interviewId: string;
  questionId: string;
  studentId: string;
  answerText: string;
  answerSource?: InterviewAnswerSource;
  durationSeconds?: number;
}): Promise<{
  evaluation: GeneratedAnswerEvaluation;
  isComplete: boolean;
  nextQuestion?: InterviewQuestion;
  report?: GeneratedInterviewReport;
}> {
  const { interviewId, questionId, studentId, answerText, answerSource = "text", durationSeconds } = params;

  if (!answerText || answerText.trim().length < 5) {
    throw new InterviewError("INTERVIEW_EMPTY_ANSWER", "Please provide a substantive answer (at least 5 characters).");
  }

  const supabase = await createClient();

  // 1. Fetch interview & question state (Supabase + Session Store fallback)
  let interview: (Interview & { career_roles?: CareerRole; career_role?: { name: string; domain: string } }) | null = null;
  const { data: dbInterview } = await supabase
    .from("interviews")
    .select("*, career_roles (*)")
    .eq("id", interviewId)
    .single();

  if (dbInterview) {
    interview = dbInterview as unknown as Interview & { career_roles?: CareerRole };
  } else {
    const local = retrieveInterviewSession(interviewId, studentId);
    if (local) interview = local.interview;
  }

  if (!interview) {
    throw new InterviewError("INTERVIEW_NOT_FOUND", "Interview session not found.");
  }

  if (interview.student_id !== studentId) {
    throw new InterviewError("INTERVIEW_UNAUTHORIZED", "Access denied: You do not own this interview.");
  }

  if (interview.status === "completed") {
    throw new InterviewError("INTERVIEW_ALREADY_COMPLETED", "This interview is already completed and immutable.");
  }

  let question: (InterviewQuestion & { skills?: Skill }) | null = null;
  const { data: dbQuestion } = await supabase
    .from("interview_questions")
    .select("*, skills (*)")
    .eq("id", questionId)
    .single();

  if (dbQuestion) {
    question = dbQuestion as unknown as InterviewQuestion & { skills?: Skill };
  } else {
    const local = retrieveInterviewSession(interviewId, studentId);
    const found = local?.questions.find((q) => q.id === questionId);
    if (found) question = found;
  }

  if (!question) {
    throw new InterviewError("INTERVIEW_NOT_FOUND", "Interview question not found.");
  }

  // 2. Persist answer
  const newAnsId = crypto.randomUUID();
  let answerRecord: InterviewAnswer;

  const { data: answer } = await supabase
    .from("interview_answers")
    .insert({
      id: newAnsId,
      interview_id: interviewId,
      question_id: questionId,
      answer_text: answerText.trim(),
      answer_source: answerSource,
      duration_seconds: durationSeconds || null,
    })
    .select("*")
    .single();

  if (answer) {
    answerRecord = answer as unknown as InterviewAnswer;
  } else {
    answerRecord = {
      id: newAnsId,
      interview_id: interviewId,
      question_id: questionId,
      answer_text: answerText.trim(),
      answer_source: answerSource,
      duration_seconds: durationSeconds || null,
      created_at: new Date().toISOString(),
    };
  }

  appendAnswerToSession(interviewId, answerRecord);

  // 3. Evaluate answer via Gemini AI
  const roleTitle = (interview.career_roles as unknown as CareerRole)?.name || "AYUSH Professional";
  const skillName = (question.skills as unknown as Skill)?.name || "Clinical Competency";

  const { systemPrompt, userPrompt } = buildEvaluationPrompt({
    roleTitle,
    skillName,
    category: question.category as InterviewQuestion["category"],
    difficulty: question.difficulty as InterviewQuestion["difficulty"],
    questionText: question.question_text,
    answerText: answerText.trim(),
    language: interview.interview_language as InterviewLanguage,
  });

  let evalResult: GeneratedAnswerEvaluation;
  try {
    evalResult = await executeAIAnalysis<GeneratedAnswerEvaluation>({
      feature: "career_advisor",
      systemPrompt,
      userPrompt,
      schema: generatedAnswerEvaluationSchema,
      rawInputForHash: `${interviewId}:${questionId}:${answerText.trim()}`,
      userId: studentId,
    });
  } catch (err: unknown) {
    if (err instanceof AIError) {
      throw new InterviewError("INTERVIEW_AI_UNAVAILABLE", err.userMessage, err.status);
    }
    throw new InterviewError("INTERVIEW_AI_UNAVAILABLE", "AI answer evaluation failed. Please retry.");
  }

  // 4. Persist evaluation record
  const newEvalId = crypto.randomUUID();
  const evalData = {
    id: newEvalId,
    answer_id: answerRecord.id,
    interview_id: interviewId,
    question_id: questionId,
    relevance: evalResult.relevance,
    correctness: evalResult.correctness,
    reasoning: evalResult.reasoning,
    clarity: evalResult.clarity,
    completeness: evalResult.completeness,
    skill_signal: evalResult.skill_signal,
    strengths: evalResult.strengths as unknown as import("@/types/database.types").Json,
    gaps: evalResult.gaps as unknown as import("@/types/database.types").Json,
    should_follow_up: evalResult.should_follow_up,
    follow_up_reason: evalResult.follow_up_reason || null,
    created_at: new Date().toISOString(),
  };

  await supabase.from("interview_evaluations").insert(evalData);
  appendEvaluationToSession(interviewId, evalData as unknown as InterviewEvaluation);

  // 5. Count total answers submitted so far
  let answeredCount = 1;
  const { count: totalAnswered } = await supabase
    .from("interview_answers")
    .select("*", { count: "exact", head: true })
    .eq("interview_id", interviewId);

  if (totalAnswered !== null && totalAnswered !== undefined) {
    answeredCount = totalAnswered;
  } else {
    const local = retrieveInterviewSession(interviewId, studentId);
    if (local) answeredCount = local.answers.length;
  }

  const blueprint = interview.blueprint as unknown as InterviewBlueprint;

  // 6. Check if interview should complete or proceed to next question
  const decision = determineNextQuestionTarget({
    blueprint,
    totalAnswered: answeredCount,
    lastEvaluation: evalResult,
    lastQuestionCategory: question.category as InterviewQuestion["category"],
    lastSkillId: question.skill_id,
    lastQuestionType: question.question_type as InterviewQuestion["question_type"],
    lastDifficulty: question.difficulty as InterviewQuestion["difficulty"],
  });

  if (decision.action === "complete_interview") {
    const report = await completeInterviewSession({
      interviewId,
      studentId,
      roleTitle,
    });

    return {
      evaluation: evalResult,
      isComplete: true,
      report,
    };
  }

  // Generate next question
  const nextQuestion = await generateNextQuestion({
    interview: interview as unknown as Interview,
    blueprint,
    totalAnswered: answeredCount,
    roleTitle,
    language: interview.interview_language as InterviewLanguage,
    studentId,
    lastEvaluation: evalResult,
    lastQuestionCategory: question.category as InterviewQuestion["category"],
    lastSkillId: question.skill_id,
    lastQuestionType: question.question_type as InterviewQuestion["question_type"],
    lastDifficulty: question.difficulty as InterviewQuestion["difficulty"],
  });

  return {
    evaluation: evalResult,
    isComplete: false,
    nextQuestion,
  };
}

/**
 * Finalizes interview, synthesizes report, creates advisory summary, and marks interview complete
 * Invariant: Strictly zero mutation to authoritative Skill Genome (student_skills, skill_evidence, assessment_attempts)
 */
export async function completeInterviewSession(params: {
  interviewId: string;
  studentId: string;
  roleTitle: string;
}): Promise<GeneratedInterviewReport> {
  const { interviewId, studentId, roleTitle } = params;
  const supabase = await createClient();

  // 1. Fetch all questions and evaluations for this session
  const { data: questions } = await supabase
    .from("interview_questions")
    .select("*, skills (*), interview_evaluations (*)")
    .eq("interview_id", interviewId)
    .order("question_number", { ascending: true });

  const rawList = questions || [];
  const evalSummaryList: Array<{
    questionText: string;
    skillName: string;
    category: string;
    difficulty: string;
    evaluation: GeneratedAnswerEvaluation;
  }> = [];

  for (const q of rawList) {
    const evaluation = (q.interview_evaluations as unknown as GeneratedAnswerEvaluation[])?.[0];
    if (evaluation) {
      evalSummaryList.push({
        questionText: q.question_text,
        skillName: (q.skills as unknown as Skill)?.name || "Skill",
        category: q.category,
        difficulty: q.difficulty,
        evaluation,
      });
    }
  }

  // 2. Synthesize final report via Gemini AI
  const { systemPrompt, userPrompt } = buildReportPrompt({
    roleTitle,
    evaluations: evalSummaryList,
  });

  let reportData: GeneratedInterviewReport;
  try {
    reportData = await executeAIAnalysis<GeneratedInterviewReport>({
      feature: "career_advisor",
      systemPrompt,
      userPrompt,
      schema: generatedInterviewReportSchema,
      rawInputForHash: `${interviewId}:final_report`,
      userId: studentId,
    });
  } catch {
    // Fallback composite average if LLM synthesis is temporarily unavailable
    const avgScore = evalSummaryList.length > 0
      ? Math.round(evalSummaryList.reduce((acc, e) => acc + e.evaluation.skill_signal, 0) / evalSummaryList.length)
      : 70;

    reportData = {
      overall_score: avgScore,
      technical_score: avgScore,
      communication_score: Math.min(100, avgScore + 5),
      reasoning_score: avgScore,
      role_fit_score: avgScore,
      strengths: ["Demonstrated active engagement throughout adaptive interview."],
      gaps: ["Continued domain practice recommended."],
      recommendations: ["Review clinical trial protocols and relevant literature."],
    };
  }

  // 3. Persist report record (strictly within interview_reports; zero Skill Genome mutation)
  const newRepId = crypto.randomUUID();
  const repData = {
    id: newRepId,
    interview_id: interviewId,
    overall_score: reportData.overall_score,
    technical_score: reportData.technical_score,
    communication_score: reportData.communication_score,
    reasoning_score: reportData.reasoning_score,
    role_fit_score: reportData.role_fit_score,
    strengths: reportData.strengths as unknown as import("@/types/database.types").Json,
    gaps: reportData.gaps as unknown as import("@/types/database.types").Json,
    recommendations: reportData.recommendations as unknown as import("@/types/database.types").Json,
    evidence_created: [] as unknown as import("@/types/database.types").Json,
    created_at: new Date().toISOString(),
  };

  await supabase.from("interview_reports").insert(repData);
  setSessionReport(interviewId, repData as unknown as InterviewReport);

  // 4. Mark interview completed (immutable)
  await supabase
    .from("interviews")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", interviewId);

  return reportData;
}


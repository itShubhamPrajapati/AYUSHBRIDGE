import type {
  Interview,
  InterviewQuestion,
  InterviewAnswer,
  InterviewEvaluation,
  InterviewReport,
  CareerRole,
} from "@/types/domain";

export interface InterviewSessionRecord {
  interview: Interview & { career_roles?: CareerRole; career_role?: { name: string; domain: string } };
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
  evaluations: InterviewEvaluation[];
  report: InterviewReport | null;
}

// Global server-side interview store to guarantee session persistence across refreshes and requests
const globalInterviewStore = new Map<string, InterviewSessionRecord>();

export function storeInterviewSession(record: InterviewSessionRecord) {
  globalInterviewStore.set(record.interview.id, record);
}

export function retrieveInterviewSession(
  interviewId: string,
  studentId?: string
): InterviewSessionRecord | null {
  const session = globalInterviewStore.get(interviewId);
  if (!session) return null;

  // Multi-tenant student isolation check
  if (studentId && session.interview.student_id !== studentId) {
    return null;
  }

  return session;
}

export function retrieveStudentInterviews(
  studentId: string
): InterviewSessionRecord[] {
  const results: InterviewSessionRecord[] = [];
  for (const session of globalInterviewStore.values()) {
    if (session.interview.student_id === studentId) {
      results.push(session);
    }
  }
  return results.sort(
    (a, b) => new Date(b.interview.created_at).getTime() - new Date(a.interview.created_at).getTime()
  );
}

export function appendQuestionToSession(
  interviewId: string,
  question: InterviewQuestion
) {
  const session = globalInterviewStore.get(interviewId);
  if (session) {
    const existingIndex = session.questions.findIndex((q) => q.id === question.id);
    if (existingIndex >= 0) {
      session.questions[existingIndex] = question;
    } else {
      session.questions.push(question);
    }
    session.interview.current_question_index = question.question_number;
    session.interview.updated_at = new Date().toISOString();
  }
}

export function appendAnswerToSession(
  interviewId: string,
  answer: InterviewAnswer
) {
  const session = globalInterviewStore.get(interviewId);
  if (session) {
    const existingIndex = session.answers.findIndex((a) => a.id === answer.id);
    if (existingIndex >= 0) {
      session.answers[existingIndex] = answer;
    } else {
      session.answers.push(answer);
    }
  }
}

export function appendEvaluationToSession(
  interviewId: string,
  evaluation: InterviewEvaluation
) {
  const session = globalInterviewStore.get(interviewId);
  if (session) {
    const existingIndex = session.evaluations.findIndex((e) => e.id === evaluation.id);
    if (existingIndex >= 0) {
      session.evaluations[existingIndex] = evaluation;
    } else {
      session.evaluations.push(evaluation);
    }
  }
}

export function setSessionReport(
  interviewId: string,
  report: InterviewReport
) {
  const session = globalInterviewStore.get(interviewId);
  if (session) {
    session.report = report;
    session.interview.status = "completed";
    session.interview.completed_at = new Date().toISOString();
  }
}

/**
 * Centralized Typed Error Model for AI Adaptive Interviews
 */

export type InterviewErrorCode =
  | "INTERVIEW_NOT_FOUND"
  | "INTERVIEW_ALREADY_COMPLETED"
  | "INTERVIEW_UNAUTHORIZED"
  | "INTERVIEW_INVALID_STATE"
  | "INTERVIEW_EMPTY_ANSWER"
  | "INTERVIEW_AI_UNAVAILABLE"
  | "INTERVIEW_QUESTION_LIMIT_REACHED";

export class InterviewError extends Error {
  public readonly code: InterviewErrorCode;
  public readonly status: number;
  public readonly userMessage: string;

  constructor(code: InterviewErrorCode, userMessage: string, status = 400, internalDetails?: string) {
    super(`[${code}]: ${userMessage}${internalDetails ? ` (${internalDetails})` : ""}`);
    this.name = "InterviewError";
    this.code = code;
    this.status = status;
    this.userMessage = userMessage;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, InterviewError);
    }
  }

  public toJSON() {
    return {
      success: false,
      error: this.code,
      message: this.userMessage,
    };
  }
}

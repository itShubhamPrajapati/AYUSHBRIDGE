/**
 * Centralized Typed Error Model for AI Operations
 * Never exposes raw internal/provider stack traces or API keys to the user.
 */

export type AIErrorCode =
  | "AI_CONFIG_MISSING"
  | "AI_UNAVAILABLE"
  | "AI_TIMEOUT"
  | "AI_RATE_LIMITED"
  | "AI_INVALID_RESPONSE"
  | "AI_INPUT_TOO_LARGE"
  | "AI_PROVIDER_ERROR";

export class AIError extends Error {
  public readonly code: AIErrorCode;
  public readonly status: number;
  public readonly userMessage: string;

  constructor(code: AIErrorCode, userMessage: string, status = 500, internalDetails?: string) {
    super(`[${code}]: ${userMessage}${internalDetails ? ` (${internalDetails})` : ""}`);
    this.name = "AIError";
    this.code = code;
    this.status = status;
    this.userMessage = userMessage;

    // Maintain clean stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AIError);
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

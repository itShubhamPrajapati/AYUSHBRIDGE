import "server-only";
import { GoogleGenAI } from "@google/genai";
import type { AIProvider, AIProviderResult, GenerateStructuredOptions, AIUsageMetadata } from "../provider";
import { AI_CONFIG, getGeminiApiKey, getGeminiModel, isAIEnabled } from "../config";
import { AIError } from "../errors";

/**
 * Google Gemini AI Provider Implementation
 * Uses the official Google Gen AI SDK (@google/genai).
 * Enforces structured JSON output, Zod schema validation, timeouts, exponential backoff, and model failover.
 */
export class GeminiProvider implements AIProvider {
  public readonly name = "gemini";

  public async generateStructured<T>(
    options: GenerateStructuredOptions<T>
  ): Promise<AIProviderResult<T>> {
    // 1. Guard check: AI Enabled
    if (!isAIEnabled()) {
      throw new AIError(
        "AI_UNAVAILABLE",
        "AI intelligence features are currently disabled in this environment.",
        503
      );
    }

    // 2. Guard check: API Key configured
    const apiKey = getGeminiApiKey();
    if (!apiKey || apiKey.trim() === "" || apiKey === "dummy_key") {
      throw new AIError(
        "AI_CONFIG_MISSING",
        "Gemini API key is not configured on the server.",
        500
      );
    }

    const featureConfig = AI_CONFIG.features[options.feature];
    const requestedModel = options.model || getGeminiModel();
    const timeoutMs = options.timeoutMs ?? featureConfig.timeoutMs;
    const temperature = options.temperature ?? featureConfig.temperature;
    const maxTokens = options.maxTokens ?? featureConfig.maxTokens;

    // 3. Check input length bound
    const totalInputChars = options.systemPrompt.length + options.userPrompt.length;
    if (totalInputChars > featureConfig.maxInputChars) {
      throw new AIError(
        "AI_INPUT_TOO_LARGE",
        `Input text exceeds maximum allowed size of ${featureConfig.maxInputChars} characters.`,
        400
      );
    }

    // Model failover list (e.g. if gemini-3.7-flash has 503 spikes or 429 quota, fallback to gemini-3.5-flash / gemini-3.6-flash)
    const modelsToTry = [requestedModel, "gemini-3.5-flash", "gemini-3.6-flash"].filter(
      (m, idx, arr) => arr.indexOf(m) === idx
    );

    let lastError: Error | null = null;
    const maxRetriesPerModel = 2;

    for (const currentModel of modelsToTry) {
      for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
        try {
          const result = await this.callGeminiAPI<T>({
            apiKey,
            model: currentModel,
            temperature,
            maxTokens,
            timeoutMs,
            systemPrompt: options.systemPrompt,
            userPrompt: options.userPrompt,
            schema: options.schema,
          });

          return result;
        } catch (err: unknown) {
          lastError = err instanceof Error ? err : new Error(String(err));

          // Non-retryable errors immediately throw
          if (err instanceof AIError) {
            if (err.code === "AI_CONFIG_MISSING" || err.code === "AI_INPUT_TOO_LARGE") {
              throw err;
            }
          }

          // Retry on current model
          if (attempt < maxRetriesPerModel) {
            if (err instanceof AIError && (err.code === "AI_RATE_LIMITED" || err.code === "AI_UNAVAILABLE" || err.code === "AI_TIMEOUT")) {
              const backoffMs = Math.min(800 * attempt + Math.random() * 200, 2500);
              await new Promise((resolve) => setTimeout(resolve, backoffMs));
            }
            continue;
          }
        }
      }

      // Only proceed to secondary fallback model if the error was model unavailability (503/404)
      if (lastError instanceof AIError && lastError.code !== "AI_UNAVAILABLE") {
        break;
      }
    }

    // If all attempts across all candidate models failed, wrap in appropriate AIError
    if (lastError instanceof AIError) {
      throw lastError;
    }

    throw new AIError(
      "AI_PROVIDER_ERROR",
      "Failed to obtain a valid structured response from the Gemini AI provider.",
      502,
      lastError?.message
    );
  }

  private async callGeminiAPI<T>(params: {
    apiKey: string;
    model: string;
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
    systemPrompt: string;
    userPrompt: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    schema: import("zod").ZodType<T, import("zod").ZodTypeDef, any>;
  }): Promise<AIProviderResult<T>> {
    const fullSystemPrompt = `${AI_CONFIG.systemSecurityPreamble}\n\n${params.systemPrompt}`;

    const ai = new GoogleGenAI({ apiKey: params.apiKey });

    let response: Awaited<ReturnType<typeof ai.models.generateContent>>;

    try {
      // Centralized timeout race
      const timeoutPromise = new Promise<never>((_, reject) => {
        const timer = setTimeout(() => {
          const timeoutErr = new Error("Gemini API request timed out");
          timeoutErr.name = "TimeoutError";
          reject(timeoutErr);
        }, params.timeoutMs);
        if (typeof timer.unref === "function") {
          timer.unref();
        }
      });

      const generatePromise = ai.models.generateContent({
        model: params.model,
        contents: params.userPrompt,
        config: {
          systemInstruction: fullSystemPrompt,
          temperature: params.temperature,
          maxOutputTokens: params.maxTokens,
          responseMimeType: "application/json",
        },
      });

      response = await Promise.race([generatePromise, timeoutPromise]);
    } catch (err: unknown) {
      if (err instanceof Error && (err.name === "TimeoutError" || err.message.includes("timed out"))) {
        throw new AIError(
          "AI_TIMEOUT",
          "Gemini AI request timed out. Please retry in a few moments.",
          504
        );
      }

      const errMsg = err instanceof Error ? err.message : String(err);
      
      // Map HTTP / API codes
      if (
        errMsg.includes("401") ||
        errMsg.includes("403") ||
        errMsg.includes("API_KEY_INVALID") ||
        errMsg.includes("UNAUTHENTICATED")
      ) {
        throw new AIError(
          "AI_CONFIG_MISSING",
          "Gemini API authentication failed. Verify server API credentials.",
          401,
          errMsg
        );
      }

      if (
        errMsg.includes("429") ||
        errMsg.includes("RESOURCE_EXHAUSTED") ||
        errMsg.toLowerCase().includes("quota") ||
        errMsg.toLowerCase().includes("rate limit")
      ) {
        const retryMatch = errMsg.match(/retry in\s+([0-9.]+)\s*s/i);
        const retrySeconds = retryMatch && retryMatch[1] ? Math.ceil(parseFloat(retryMatch[1])) : null;
        const msg = retrySeconds
          ? `Gemini API rate limit reached. Please wait ${retrySeconds} seconds before retrying.`
          : "Gemini API rate limit reached. Please wait a moment before retrying.";

        throw new AIError(
          "AI_RATE_LIMITED",
          msg,
          429,
          errMsg
        );
      }

      if (
        errMsg.includes("503") ||
        errMsg.includes("UNAVAILABLE") ||
        errMsg.includes("high demand") ||
        errMsg.includes("temporarily overloaded")
      ) {
        throw new AIError(
          "AI_UNAVAILABLE",
          "Gemini model is currently experiencing high demand. Retrying or switching to fallback model.",
          503,
          errMsg
        );
      }

      throw new AIError(
        "AI_PROVIDER_ERROR",
        "Gemini API returned an error.",
        502,
        errMsg
      );
    }

    const rawContent = response.text;
    if (!rawContent || rawContent.trim() === "") {
      throw new AIError(
        "AI_INVALID_RESPONSE",
        "Gemini returned an empty completion message.",
        502
      );
    }

    // Parse JSON
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawContent);
    } catch {
      throw new AIError(
        "AI_INVALID_RESPONSE",
        "Gemini response content could not be parsed as valid JSON.",
        502
      );
    }

    // Validate with Zod Schema
    const zodResult = params.schema.safeParse(parsedJson);
    if (!zodResult.success) {
      const issueSummary = zodResult.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ");
      throw new AIError(
        "AI_INVALID_RESPONSE",
        "AI output did not match the expected structural schema.",
        502,
        issueSummary
      );
    }

    // Extract usage safely if available
    const usageMeta = response.usageMetadata;
    const usage: AIUsageMetadata | undefined = usageMeta
      ? {
          prompt_tokens: usageMeta.promptTokenCount ?? undefined,
          completion_tokens: usageMeta.candidatesTokenCount ?? undefined,
          total_tokens: usageMeta.totalTokenCount ?? undefined,
        }
      : undefined;

    return {
      data: zodResult.data,
      usage,
    };
  }
}

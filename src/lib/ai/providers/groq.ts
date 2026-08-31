import type { AIProvider, AIProviderResult, GenerateStructuredOptions } from "../provider";
import { AI_CONFIG, getGroqApiKey, getGroqModel, isAIEnabled } from "../config";
import { AIError } from "../errors";

/**
 * Groq LPU AI Provider Implementation (Phase E - GROQ ONLY)
 * Interacts with Groq's OpenAI-compatible /openai/v1/chat/completions API.
 * Enforces structured JSON output, Zod schema validation, rate limit handling, and prompt isolation.
 */
export class GroqProvider implements AIProvider {
  public readonly name = "groq";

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
    const apiKey = getGroqApiKey();
    if (!apiKey || apiKey.trim() === "" || apiKey === "dummy_key") {
      throw new AIError(
        "AI_CONFIG_MISSING",
        "Groq API key is not configured on the server. Please set GROQ_API_KEY.",
        500
      );
    }

    const featureConfig = AI_CONFIG.features[options.feature] || {
      timeoutMs: 15000,
      temperature: 0.2,
      maxTokens: 1024,
      maxInputChars: 30000,
    };
    const model = options.model || getGroqModel();
    const timeoutMs = options.timeoutMs ?? featureConfig.timeoutMs;
    const temperature = options.temperature ?? featureConfig.temperature;
    const maxTokens = options.maxTokens ?? featureConfig.maxTokens;

    // Check input length bound
    const totalInputChars = options.systemPrompt.length + options.userPrompt.length;
    if (totalInputChars > featureConfig.maxInputChars) {
      throw new AIError(
        "AI_INPUT_TOO_LARGE",
        `Input text exceeds maximum allowed size of ${featureConfig.maxInputChars} characters.`,
        400
      );
    }

    // Execute with maximum 1 retry for transient or schema errors
    let lastError: Error | null = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await this.callGroqAPI<T>({
          apiKey,
          model,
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

        // Never retry if authentication failed or input was rejected
        if (err instanceof AIError) {
          if (err.code === "AI_CONFIG_MISSING" || err.code === "AI_INPUT_TOO_LARGE" || err.code === "AI_RATE_LIMITED") {
            throw err;
          }
        }

        // If this was the first attempt and it failed, continue to attempt 2
        if (attempt === 1) {
          continue;
        }
      }
    }

    // If both attempts failed, wrap in appropriate AIError
    if (lastError instanceof AIError) {
      throw lastError;
    }

    throw new AIError(
      "AI_PROVIDER_ERROR",
      "Failed to obtain a valid structured response from Groq AI provider.",
      502,
      lastError?.message
    );
  }

  private async callGroqAPI<T>(params: {
    apiKey: string;
    model: string;
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
    systemPrompt: string;
    userPrompt: string;
    schema: { parse: (val: unknown) => T };
  }): Promise<AIProviderResult<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), params.timeoutMs);

    try {
      let response: Response | null = null;

      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 2500));
        }

        response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${params.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: params.model,
            messages: [
              {
                role: "system",
                content: `${params.systemPrompt}\n\nIMPORTANT: You MUST respond ONLY with a single valid JSON object matching the requested schema. Do not include markdown codeblocks or extra text.`,
              },
              {
                role: "user",
                content: params.userPrompt,
              },
            ],
            response_format: { type: "json_object" },
            temperature: params.temperature,
            max_tokens: params.maxTokens,
          }),
          signal: controller.signal,
        });

        if (response.status !== 429) {
          break;
        }
      }

      if (!response) {
        throw new AIError("AI_PROVIDER_ERROR", "Failed to connect to Groq API.");
      }

      if (response.status === 429) {
        throw new AIError(
          "AI_RATE_LIMITED",
          "Groq API rate limit reached. Please wait a moment before trying again.",
          429
        );
      }

      if (response.status === 401 || response.status === 403) {
        throw new AIError(
          "AI_CONFIG_MISSING",
          "Groq API authentication failed. Verify GROQ_API_KEY.",
          500
        );
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new AIError(
          "AI_PROVIDER_ERROR",
          `Groq API returned HTTP ${response.status}: ${errorText}`,
          502
        );
      }

      const data = await response.json();
      const rawContent = data.choices?.[0]?.message?.content;

      if (!rawContent || typeof rawContent !== "string") {
        throw new AIError(
          "AI_INVALID_RESPONSE",
          "Groq API returned empty or missing completion content.",
          502
        );
      }

      // Parse JSON
      let parsedJson: unknown;
      try {
        const sanitized = rawContent
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/, "")
          .replace(/```\s*$/, "")
          .trim();
        parsedJson = JSON.parse(sanitized);
      } catch (parseErr) {
        throw new AIError(
          "AI_INVALID_RESPONSE",
          `Failed to parse Groq response as JSON: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}`,
          502,
          rawContent
        );
      }

      // Validate with Zod
      let validatedData: T;
      try {
        validatedData = params.schema.parse(parsedJson);
      } catch (validationErr) {
        throw new AIError(
          "AI_INVALID_RESPONSE",
          `Groq structured output failed schema validation: ${validationErr instanceof Error ? validationErr.message : String(validationErr)}`,
          502,
          rawContent
        );
      }

      const usage = {
        prompt_tokens: data.usage?.prompt_tokens || 0,
        completion_tokens: data.usage?.completion_tokens || 0,
        total_tokens: data.usage?.total_tokens || 0,
      };

      return {
        data: validatedData,
        usage,
      };
    } catch (err: unknown) {
      if (err instanceof AIError) {
        throw err;
      }
      if (err instanceof Error && err.name === "AbortError") {
        throw new AIError(
          "AI_TIMEOUT",
          `Groq API call timed out after ${params.timeoutMs}ms.`,
          504
        );
      }
      throw new AIError(
        "AI_PROVIDER_ERROR",
        `Groq connection failed: ${err instanceof Error ? err.message : String(err)}`,
        502
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }
}

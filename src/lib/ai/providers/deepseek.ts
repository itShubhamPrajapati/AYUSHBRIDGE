import type { AIProvider, AIProviderResult, GenerateStructuredOptions } from "../provider";
import { AI_CONFIG, getAIApiKey, getAIModel, isAIEnabled } from "../config";
import { AIError } from "../errors";

/**
 * DeepSeek AI Provider Implementation
 * Interacts with DeepSeek's OpenAI-compatible /chat/completions API.
 * Enforces structured JSON output, Zod schema validation, timeouts, and single-retry resilience.
 */
export class DeepSeekProvider implements AIProvider {
  public readonly name = "deepseek";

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
    const apiKey = getAIApiKey("deepseek");
    if (!apiKey || apiKey.trim() === "" || apiKey === "dummy_key") {
      throw new AIError(
        "AI_CONFIG_MISSING",
        "DeepSeek API key is not configured on the server.",
        500
      );
    }

    const featureConfig = AI_CONFIG.features[options.feature];
    const model = options.model || getAIModel("deepseek");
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
        const result = await this.callDeepSeekAPI<T>({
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
          if (err.code === "AI_CONFIG_MISSING" || err.code === "AI_INPUT_TOO_LARGE") {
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
      "Failed to obtain a valid structured response from the AI provider.",
      502,
      lastError?.message
    );
  }

  private async callDeepSeekAPI<T>(params: {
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
    const endpoint = `${AI_CONFIG.deepseek.baseUrl}/chat/completions`;
    const fullSystemPrompt = `${AI_CONFIG.systemSecurityPreamble}\n\n${params.systemPrompt}`;

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${params.apiKey}`,
        },
        body: JSON.stringify({
          model: params.model,
          messages: [
            { role: "system", content: fullSystemPrompt },
            { role: "user", content: params.userPrompt },
          ],
          response_format: { type: "json_object" },
          temperature: params.temperature,
          max_tokens: params.maxTokens,
          stream: false,
        }),
        signal: AbortSignal.timeout(params.timeoutMs),
      });
    } catch (fetchErr: unknown) {
      if (fetchErr instanceof Error && fetchErr.name === "TimeoutError") {
        throw new AIError(
          "AI_TIMEOUT",
          "AI analysis request timed out. Please retry in a few moments.",
          504
        );
      }
      throw new AIError(
        "AI_UNAVAILABLE",
        "Failed to establish network connection with DeepSeek API.",
        503,
        fetchErr instanceof Error ? fetchErr.message : undefined
      );
    }

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new AIError(
          "AI_CONFIG_MISSING",
          "DeepSeek API authentication failed. Verify server API credentials.",
          401
        );
      }
      if (response.status === 429) {
        throw new AIError(
          "AI_RATE_LIMITED",
          "DeepSeek API rate limit reached. Please wait a moment before retrying.",
          429
        );
      }

      let errorText = "";
      try {
        errorText = await response.text();
      } catch {
        // ignore
      }

      throw new AIError(
        "AI_PROVIDER_ERROR",
        `DeepSeek API returned error status ${response.status}.`,
        response.status,
        errorText.slice(0, 200)
      );
    }

    interface DeepSeekChatResponse {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
    }

    let payload: DeepSeekChatResponse;
    try {
      payload = (await response.json()) as DeepSeekChatResponse;
    } catch {
      throw new AIError(
        "AI_INVALID_RESPONSE",
        "DeepSeek returned a malformed non-JSON HTTP response body.",
        502
      );
    }

    const rawContent = payload.choices?.[0]?.message?.content;
    if (!rawContent || rawContent.trim() === "") {
      throw new AIError(
        "AI_INVALID_RESPONSE",
        "DeepSeek returned an empty completion message.",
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
        "DeepSeek response content could not be parsed as valid JSON.",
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

    return {
      data: zodResult.data,
      usage: payload.usage,
    };
  }
}

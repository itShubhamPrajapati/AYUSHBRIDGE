import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/authorization";
import { GroqProvider } from "./providers/groq";
import { DeepSeekProvider } from "./providers/deepseek";
import { GeminiProvider } from "./providers/gemini";
import type { AIProvider, GenerateStructuredOptions, AIUsageMetadata } from "./provider";
import { computeInputHash } from "./provider";
import {
  AI_CONFIG,
  getAIProviderType,
  getGroqModel,
  getDeepSeekModel,
  getGeminiModel,
  getGroqApiKey,
  getDeepSeekApiKey,
  getGeminiApiKey,
  isAIEnabled,
} from "./config";
import { AIError } from "./errors";

// Testing override singleton
let customProviderOverride: AIProvider | null = null;

/**
 * Allows injecting a mock provider implementation for testing
 */
export function setAIProvider(provider: AIProvider | null): void {
  customProviderOverride = provider;
}

/**
 * Returns the currently active provider instance based on environment or test override
 */
export function getAIProvider(): AIProvider {
  if (customProviderOverride) {
    return customProviderOverride;
  }
  const strategy = getAIProviderType();
  if (strategy === "gemini" || strategy === "auto") {
    return new GeminiProvider();
  }
  if (strategy === "groq") {
    return new GroqProvider();
  }
  return new DeepSeekProvider();
}

/**
 * Internal helper to report configured status for admin / debug
 */
export function getAIProvidersStatus() {
  const groqKey = getGroqApiKey();
  const deepseekKey = getDeepSeekApiKey();
  const geminiKey = getGeminiApiKey();

  return {
    strategy: getAIProviderType(),
    groq: {
      configured: Boolean(groqKey && groqKey.trim() !== "" && groqKey !== "dummy_key"),
      model: getGroqModel(),
    },
    deepseek: {
      configured: Boolean(deepseekKey && deepseekKey.trim() !== "" && deepseekKey !== "dummy_key"),
      model: getDeepSeekModel(),
    },
    gemini: {
      configured: Boolean(geminiKey && geminiKey.trim() !== "" && geminiKey !== "dummy_key"),
      model: getGeminiModel(),
    },
  };
}

export interface ExecuteAIAnalysisOptions<T> extends GenerateStructuredOptions<T> {
  rawInputForHash: string;
  userId?: string;
}

/**
 * Determines whether a primary provider error should trigger failover to Gemini
 */
function isEligibleForFallback(error: unknown): boolean {
  if (error instanceof AIError) {
    // Non-retryable user input validation errors MUST NOT fail over
    if (error.code === "AI_INPUT_TOO_LARGE") {
      return false;
    }
    // Failover for: 402, 401, 429, 503, timeouts, provider outages
    return true;
  }
  return true;
}

/**
 * Orchestrates AI structured generation with:
 * 1. Global AI Enabled check
 * 2. Per-user daily rate limiting
 * 3. Provider selection (deepseek, gemini, or auto fallback)
 * 4. Deterministic input-hash cache lookup per provider+model (zero redundant token spend)
 * 5. Bounded failover (Maximum 1 failover per request)
 * 6. Persistent audit logging in `ai_analysis_results`
 */
export async function executeAIAnalysis<T>(
  options: ExecuteAIAnalysisOptions<T>
): Promise<T> {
  // 1. Guard check: AI Enabled
  if (!isAIEnabled()) {
    throw new AIError(
      "AI_UNAVAILABLE",
      "AI features are currently disabled.",
      503
    );
  }

  // 2. Identify authenticated user
  const profile = await getCurrentProfile();
  const userId = options.userId || profile?.id;
  if (!userId) {
    throw new AIError(
      "AI_PROVIDER_ERROR",
      "Authentication required to perform AI analysis.",
      401
    );
  }

  const supabase = await createClient();
  const featureConfig = AI_CONFIG.features[options.feature];
  const promptVersion = featureConfig.promptVersion;

  // 3. Check Per-User Daily Rate Limit
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count: dailyUsageCount, error: countErr } = await supabase
    .from("ai_analysis_results")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("feature", options.feature)
    .gte("created_at", twentyFourHoursAgo);

  if (!countErr && dailyUsageCount !== null && dailyUsageCount >= featureConfig.dailyLimit) {
    throw new AIError(
      "AI_RATE_LIMITED",
      `Daily quota reached for ${options.feature.replace(/_/g, " ")} (${featureConfig.dailyLimit} requests/day). Quota resets every 24 hours.`,
      429
    );
  }

  // 4. Handle Mock Provider override (e.g. Unit tests)
  if (customProviderOverride) {
    return executeSingleProvider(supabase, customProviderOverride, options, userId, promptVersion);
  }

  const providerStrategy = getAIProviderType();

  // 5. Strategy: Groq
  if (providerStrategy === "groq") {
    const groq = new GroqProvider();
    return executeSingleProvider(supabase, groq, options, userId, promptVersion, options.model || getGroqModel());
  }

  // 6. Strategy: DeepSeek Only
  if (providerStrategy === "deepseek") {
    const deepseek = new DeepSeekProvider();
    return executeSingleProvider(supabase, deepseek, options, userId, promptVersion, options.model || getDeepSeekModel());
  }

  // 7. Strategy: Gemini Only
  if (providerStrategy === "gemini") {
    const gemini = new GeminiProvider();
    return executeSingleProvider(supabase, gemini, options, userId, promptVersion, options.model || getGeminiModel());
  }

  // 8. Strategy: Auto Multi-Provider (Gemini Primary -> DeepSeek Secondary Fallback)
  const primaryProvider = new GeminiProvider();
  const primaryModel = options.model?.startsWith("gemini") ? options.model : getGeminiModel();
  const primaryHash = computeInputHash(
    options.feature,
    primaryProvider.name,
    primaryModel,
    promptVersion,
    options.rawInputForHash
  );

  // Check cache for Primary provider
  const cachedPrimary = await checkCache<T>(supabase, options, primaryProvider.name, primaryModel, promptVersion, primaryHash);
  if (cachedPrimary) {
    return cachedPrimary;
  }

  // Attempt Primary Provider (Gemini)
  try {
    const primaryResult = await primaryProvider.generateStructured<T>({
      ...options,
      model: primaryModel,
    });

    await recordSuccess(supabase, {
      userId,
      feature: options.feature,
      provider: primaryProvider.name,
      model: primaryModel,
      promptVersion,
      inputHash: primaryHash,
      data: primaryResult.data,
      usage: primaryResult.usage,
    });

    return primaryResult.data;
  } catch (primaryErr: unknown) {
    // If error is not eligible for fallback (e.g. input validation error), fail immediately
    if (!isEligibleForFallback(primaryErr)) {
      const aiErr = primaryErr instanceof AIError
        ? primaryErr
        : new AIError("AI_PROVIDER_ERROR", "AI processing failed", 500, primaryErr instanceof Error ? primaryErr.message : undefined);

      await recordFailure(supabase, {
        userId,
        feature: options.feature,
        provider: primaryProvider.name,
        model: primaryModel,
        promptVersion,
        inputHash: primaryHash,
        errorCode: aiErr.code,
      });

      throw aiErr;
    }

    // Record primary attempt failure before failover
    const primaryAiErr = primaryErr instanceof AIError
      ? primaryErr
      : new AIError("AI_PROVIDER_ERROR", "Primary AI provider (Gemini) failed", 502, primaryErr instanceof Error ? primaryErr.message : undefined);

    await recordFailure(supabase, {
      userId,
      feature: options.feature,
      provider: primaryProvider.name,
      model: primaryModel,
      promptVersion,
      inputHash: primaryHash,
      errorCode: primaryAiErr.code,
    });

    // Execute Failover: Secondary Provider (DeepSeek)
    const fallbackProvider = new DeepSeekProvider();
    const fallbackModel = options.model?.startsWith("deepseek") ? options.model : getDeepSeekModel();
    const fallbackHash = computeInputHash(
      options.feature,
      fallbackProvider.name,
      fallbackModel,
      promptVersion,
      options.rawInputForHash
    );

    // Check cache for Fallback provider
    const cachedFallback = await checkCache<T>(supabase, options, fallbackProvider.name, fallbackModel, promptVersion, fallbackHash);
    if (cachedFallback) {
      return cachedFallback;
    }

    try {
      const fallbackResult = await fallbackProvider.generateStructured<T>({
        ...options,
        model: fallbackModel,
      });

      await recordSuccess(supabase, {
        userId,
        feature: options.feature,
        provider: fallbackProvider.name,
        model: fallbackModel,
        promptVersion,
        inputHash: fallbackHash,
        data: fallbackResult.data,
        usage: fallbackResult.usage,
      });

      return fallbackResult.data;
    } catch (fallbackErr: unknown) {
      const finalErr = fallbackErr instanceof AIError
        ? fallbackErr
        : new AIError("AI_PROVIDER_ERROR", "AI processing failed across all providers.", 502, fallbackErr instanceof Error ? fallbackErr.message : undefined);

      await recordFailure(supabase, {
        userId,
        feature: options.feature,
        provider: fallbackProvider.name,
        model: fallbackModel,
        promptVersion,
        inputHash: fallbackHash,
        errorCode: finalErr.code,
      });

      throw finalErr;
    }
  }
}

/**
 * Single provider execution helper with cache check and logging
 */
async function executeSingleProvider<T>(
  supabase: Awaited<ReturnType<typeof createClient>>,
  provider: AIProvider,
  options: ExecuteAIAnalysisOptions<T>,
  userId: string,
  promptVersion: string,
  modelName?: string
): Promise<T> {
  const model = modelName || options.model || provider.name;
  const inputHash = computeInputHash(
    options.feature,
    provider.name,
    model,
    promptVersion,
    options.rawInputForHash
  );

  const cached = await checkCache<T>(supabase, options, provider.name, model, promptVersion, inputHash);
  if (cached) {
    return cached;
  }

  try {
    const providerResult = await provider.generateStructured<T>({
      ...options,
      model,
    });

    await recordSuccess(supabase, {
      userId,
      feature: options.feature,
      provider: provider.name,
      model,
      promptVersion,
      inputHash,
      data: providerResult.data,
      usage: providerResult.usage,
    });

    return providerResult.data;
  } catch (err: unknown) {
    const aiErr = err instanceof AIError
      ? err
      : new AIError("AI_PROVIDER_ERROR", "AI processing failed", 500, err instanceof Error ? err.message : undefined);

    await recordFailure(supabase, {
      userId,
      feature: options.feature,
      provider: provider.name,
      model,
      promptVersion,
      inputHash,
      errorCode: aiErr.code,
    });

    throw aiErr;
  }
}

/**
 * Checks for a cached, validated response
 */
async function checkCache<T>(
  supabase: Awaited<ReturnType<typeof createClient>>,
  options: ExecuteAIAnalysisOptions<T>,
  providerName: string,
  model: string,
  promptVersion: string,
  inputHash: string
): Promise<T | null> {
  const { data: cachedRow } = await supabase
    .from("ai_analysis_results")
    .select("output_json, status")
    .eq("feature", options.feature)
    .eq("provider", providerName)
    .eq("model", model)
    .eq("prompt_version", promptVersion)
    .eq("input_hash", inputHash)
    .eq("status", "success")
    .maybeSingle();

  if (cachedRow?.output_json) {
    const validatedCache = options.schema.safeParse(cachedRow.output_json);
    if (validatedCache.success) {
      return validatedCache.data;
    }
  }

  return null;
}

async function recordSuccess<T>(
  supabase: Awaited<ReturnType<typeof createClient>>,
  params: {
    userId: string;
    feature: string;
    provider: string;
    model: string;
    promptVersion: string;
    inputHash: string;
    data: T;
    usage?: AIUsageMetadata;
  }
) {
  await supabase.from("ai_analysis_results").insert({
    user_id: params.userId,
    feature: params.feature,
    provider: params.provider,
    model: params.model,
    prompt_version: params.promptVersion,
    input_hash: params.inputHash,
    status: "success",
    output_json: params.data as unknown as import("@/types/database.types").Json,
    token_usage: params.usage as unknown as import("@/types/database.types").Json,
  });
}

async function recordFailure(
  supabase: Awaited<ReturnType<typeof createClient>>,
  params: {
    userId: string;
    feature: string;
    provider: string;
    model: string;
    promptVersion: string;
    inputHash: string;
    errorCode: string;
  }
) {
  await supabase.from("ai_analysis_results").insert({
    user_id: params.userId,
    feature: params.feature,
    provider: params.provider,
    model: params.model,
    prompt_version: params.promptVersion,
    input_hash: params.inputHash,
    status: "failed",
    error_code: params.errorCode,
  });
}


import { createHash } from "crypto";
import { z } from "zod";
import type { AIFeature } from "./config";

export interface GenerateStructuredOptions<T> {
  systemPrompt: string;
  userPrompt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  schema: z.ZodType<T, z.ZodTypeDef, any>;
  feature: AIFeature;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface AIUsageMetadata {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

export interface AIProviderResult<T> {
  data: T;
  usage?: AIUsageMetadata;
}

export interface AIProvider {
  readonly name: string;
  generateStructured<T>(options: GenerateStructuredOptions<T>): Promise<AIProviderResult<T>>;
}

/**
 * Computes a deterministic SHA-256 hash for input caching
 * Key combines feature, provider, model, prompt_version, and normalized payload
 */
export function computeInputHash(
  feature: string,
  provider: string,
  model: string,
  promptVersion: string,
  payload: string
): string {
  const normalized = payload.trim().replace(/\r\n/g, "\n");
  const content = `${feature}:${provider}:${model}:${promptVersion}:${normalized}`;
  return createHash("sha256").update(content).digest("hex");
}

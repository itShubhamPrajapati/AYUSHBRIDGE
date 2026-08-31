import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DeepSeekProvider } from "@/lib/ai/providers/deepseek";
import { getAIModel, AI_CONFIG } from "@/lib/ai/config";
import { z } from "zod";
import { computeInputHash } from "@/lib/ai/provider";

describe("AI Provider Abstraction & DeepSeek Integration", () => {
  const originalEnv = process.env;
  let provider: DeepSeekProvider;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.AI_PROVIDER = "deepseek";
    process.env.DEEPSEEK_API_KEY = "sk-test-mock-key";
    process.env.DEEPSEEK_MODEL = "deepseek-v4-flash";
    process.env.AI_ENABLED = "true";
    provider = new DeepSeekProvider();
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  const testSchema = z.object({
    recommendation: z.string(),
    confidence: z.number(),
  });

  describe("Model Configuration & Deprecation Invariants", () => {
    it("defaults to deepseek-v4-flash when DEEPSEEK_MODEL is absent", () => {
      delete process.env.DEEPSEEK_MODEL;
      expect(getAIModel("deepseek")).toBe("deepseek-v4-flash");
      expect(AI_CONFIG.deepseek.defaultModel).toBe("deepseek-v4-flash");
    });

    it("accepts valid active model deepseek-v4-flash", () => {
      process.env.DEEPSEEK_MODEL = "deepseek-v4-flash";
      expect(getAIModel("deepseek")).toBe("deepseek-v4-flash");
    });

    it("accepts valid active model deepseek-v4-pro", () => {
      process.env.DEEPSEEK_MODEL = "deepseek-v4-pro";
      expect(getAIModel("deepseek")).toBe("deepseek-v4-pro");
    });

    it("rejects deprecated legacy model deepseek-chat", () => {
      process.env.DEEPSEEK_MODEL = "deepseek-chat";
      expect(() => getAIModel("deepseek")).toThrowError(/is deprecated/);
    });

    it("rejects deprecated legacy model deepseek-reasoner", () => {
      process.env.DEEPSEEK_MODEL = "deepseek-reasoner";
      expect(() => getAIModel("deepseek")).toThrowError(/is deprecated/);
    });

    it("rejects unknown arbitrary models", () => {
      process.env.DEEPSEEK_MODEL = "unsupported-model-x";
      expect(() => getAIModel("deepseek")).toThrowError(/Unsupported DeepSeek model/);
    });
  });

  describe("Provider Error Handling & Responses", () => {
    it("throws AI_UNAVAILABLE when AI is globally disabled", async () => {
      process.env.AI_ENABLED = "false";

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_UNAVAILABLE/);
    });

    it("throws AI_CONFIG_MISSING when DEEPSEEK_API_KEY is not configured", async () => {
      delete process.env.DEEPSEEK_API_KEY;

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_CONFIG_MISSING/);
    });

    it("throws AI_INPUT_TOO_LARGE when prompt exceeds maxInputChars", async () => {
      const hugePrompt = "a".repeat(55000);

      await expect(
        provider.generateStructured({
          feature: "resume_analysis",
          systemPrompt: "Test system",
          userPrompt: hugePrompt,
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_INPUT_TOO_LARGE/);
    });

    it("parses valid JSON response and validates with Zod schema", async () => {
      const mockPayload = {
        choices: [
          {
            message: {
              content: JSON.stringify({
                recommendation: "Focus on GCP clinical trials",
                confidence: 95,
              }),
            },
          },
        ],
        usage: {
          prompt_tokens: 120,
          completion_tokens: 45,
          total_tokens: 165,
        },
      };

      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(JSON.stringify(mockPayload), { status: 200 })
      );

      const result = await provider.generateStructured({
        feature: "career_advisor",
        systemPrompt: "Test system",
        userPrompt: "Test user",
        schema: testSchema,
      });

      expect(result.data.recommendation).toBe("Focus on GCP clinical trials");
      expect(result.data.confidence).toBe(95);
      expect(result.usage?.total_tokens).toBe(165);
    });

    it("retries once on invalid JSON and succeeds if attempt 2 is valid", async () => {
      const invalidMock = {
        choices: [{ message: { content: "invalid json string" } }],
      };

      const validMock = {
        choices: [
          {
            message: {
              content: JSON.stringify({
                recommendation: "Second attempt success",
                confidence: 88,
              }),
            },
          },
        ],
      };

      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(new Response(JSON.stringify(invalidMock), { status: 200 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(validMock), { status: 200 }));

      const result = await provider.generateStructured({
        feature: "career_advisor",
        systemPrompt: "Test system",
        userPrompt: "Test user",
        schema: testSchema,
      });

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(result.data.recommendation).toBe("Second attempt success");
    });

    it("handles empty response content by retrying and throwing AI_INVALID_RESPONSE if persistent", async () => {
      const emptyMock = {
        choices: [{ message: { content: "" } }],
      };

      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(new Response(JSON.stringify(emptyMock), { status: 200 }));

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_INVALID_RESPONSE/);

      expect(fetchSpy).toHaveBeenCalledTimes(2); // Retried once
    });

    it("maps HTTP 429 to AI_RATE_LIMITED without retry", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response("Rate limit exceeded", { status: 429 })
      );

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_RATE_LIMITED/);

      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    it("maps HTTP 401 to AI_CONFIG_MISSING and does NOT retry", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response("Unauthorized", { status: 401 })
      );

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_CONFIG_MISSING/);

      expect(fetchSpy).toHaveBeenCalledTimes(1); // Never retry auth failure
    });

    it("maps HTTP 500 to AI_PROVIDER_ERROR", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response("Internal Server Error", { status: 500 })
      );

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_PROVIDER_ERROR/);
    });

    it("maps AbortSignal timeout to AI_TIMEOUT", async () => {
      const timeoutError = new Error("The operation was aborted");
      timeoutError.name = "TimeoutError";

      vi.spyOn(globalThis, "fetch").mockRejectedValue(timeoutError);

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "Test system",
          userPrompt: "Test user",
          schema: testSchema,
          timeoutMs: 50,
        })
      ).rejects.toThrowError(/AI_TIMEOUT/);
    });
  });

  describe("Caching Hash Calculation", () => {
    it("computes deterministic input hash for caching", () => {
      const hash1 = computeInputHash(
        "career_advisor",
        "deepseek",
        "deepseek-v4-flash",
        "v1",
        "Student input text"
      );
      const hash2 = computeInputHash(
        "career_advisor",
        "deepseek",
        "deepseek-v4-flash",
        "v1",
        "Student input text"
      );
      const hash3 = computeInputHash(
        "career_advisor",
        "deepseek",
        "deepseek-v4-flash",
        "v1",
        "Different student input text"
      );

      expect(hash1).toBe(hash2);
      expect(hash1).not.toBe(hash3);
      expect(hash1).toHaveLength(64); // SHA-256 hex
    });
  });
});

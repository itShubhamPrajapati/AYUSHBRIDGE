import { describe, it, expect, vi, beforeEach } from "vitest";
import { GeminiProvider } from "@/lib/ai/providers/gemini";
import {
  getGeminiModel,
  SUPPORTED_GEMINI_MODELS,
  DEPRECATED_GEMINI_MODELS,
  AI_CONFIG,
} from "@/lib/ai/config";
import { z } from "zod";

const testSchema = z.object({
  recommendation: z.string(),
  confidence: z.number().int().min(0).max(100),
});

// Mock @google/genai SDK
const mockGenerateContent = vi.fn();
vi.mock("@google/genai", () => {
  return {
    GoogleGenAI: vi.fn().mockImplementation(() => ({
      models: {
        generateContent: mockGenerateContent,
      },
    })),
  };
});

describe("Gemini AI Provider & Configuration", () => {
  const originalEnv = process.env;
  let provider: GeminiProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = {
      ...originalEnv,
      GEMINI_API_KEY: "AQ.mock_test_key_123456789",
      GEMINI_MODEL: "gemini-3.7-flash",
      AI_ENABLED: "true",
    };
    provider = new GeminiProvider();
  });

  describe("Model Configuration & Validation", () => {
    it("returns default gemini-3.5-flash when GEMINI_MODEL is absent", () => {
      delete process.env["GEMINI_MODEL"];
      expect(getGeminiModel()).toBe("gemini-3.5-flash");
    });

    it("accepts supported models in SUPPORTED_GEMINI_MODELS", () => {
      for (const model of SUPPORTED_GEMINI_MODELS) {
        process.env["GEMINI_MODEL"] = model;
        expect(getGeminiModel()).toBe(model);
      }
    });

    it("throws AI_CONFIG_MISSING for deprecated Gemini models", () => {
      for (const deprecated of DEPRECATED_GEMINI_MODELS) {
        process.env["GEMINI_MODEL"] = deprecated;
        expect(() => getGeminiModel()).toThrowError(/deprecated/);
      }
    });

    it("throws AI_CONFIG_MISSING for unsupported model names", () => {
      process.env["GEMINI_MODEL"] = "unsupported-custom-llm";
      expect(() => getGeminiModel()).toThrowError(/Unsupported Gemini model/);
    });
  });

  describe("Structured JSON Generation & Validation", () => {
    it("parses valid JSON response and validates against Zod schema", async () => {
      mockGenerateContent.mockResolvedValueOnce({
        text: JSON.stringify({
          recommendation: "Focus on NABH Ayush clinical accreditation",
          confidence: 90,
        }),
        usageMetadata: {
          promptTokenCount: 150,
          candidatesTokenCount: 40,
          totalTokenCount: 190,
        },
      });

      const result = await provider.generateStructured({
        feature: "career_advisor",
        systemPrompt: "You are an AYUSH career expert.",
        userPrompt: "Student with BAMS degree seeking guidance.",
        schema: testSchema,
      });

      expect(result.data.recommendation).toBe("Focus on NABH Ayush clinical accreditation");
      expect(result.data.confidence).toBe(90);
      expect(result.usage?.prompt_tokens).toBe(150);
      expect(result.usage?.completion_tokens).toBe(40);
      expect(result.usage?.total_tokens).toBe(190);
    });

    it("retries once on initial malformed JSON and succeeds on attempt 2", async () => {
      // First attempt: invalid non-JSON
      mockGenerateContent.mockResolvedValueOnce({
        text: "Invalid response with no JSON wrapper",
      });

      // Second attempt: valid JSON
      mockGenerateContent.mockResolvedValueOnce({
        text: JSON.stringify({
          recommendation: "Standardize herbal extraction protocols",
          confidence: 88,
        }),
      });

      const result = await provider.generateStructured({
        feature: "career_advisor",
        systemPrompt: "Expert system.",
        userPrompt: "Input text.",
        schema: testSchema,
      });

      expect(mockGenerateContent).toHaveBeenCalledTimes(2);
      expect(result.data.recommendation).toBe("Standardize herbal extraction protocols");
    });

    it("throws AI_INVALID_RESPONSE if both attempts fail schema validation", async () => {
      mockGenerateContent.mockResolvedValue({
        text: JSON.stringify({
          wrongKey: "Missing required recommendation key",
          confidence: "not-a-number",
        }),
      });

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "System",
          userPrompt: "Prompt",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_INVALID_RESPONSE/);

      expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    });
  });

  describe("Timeout and Error Code Mapping", () => {
    it("throws AI_CONFIG_MISSING when GEMINI_API_KEY is not configured", async () => {
      delete process.env["GEMINI_API_KEY"];

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "System",
          userPrompt: "Prompt",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_CONFIG_MISSING/);
    });

    it("throws AI_INPUT_TOO_LARGE without calling Gemini when prompt exceeds maxInputChars", async () => {
      const hugePrompt = "x".repeat(25000);

      await expect(
        provider.generateStructured({
          feature: "jd_analysis", // limit is 10000
          systemPrompt: "System",
          userPrompt: hugePrompt,
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_INPUT_TOO_LARGE/);

      expect(mockGenerateContent).not.toHaveBeenCalled();
    });

    it("maps 401/UNAUTHENTICATED errors to AI_CONFIG_MISSING", async () => {
      mockGenerateContent.mockRejectedValue(new Error("401 UNAUTHENTICATED: API key not valid"));

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "System",
          userPrompt: "Prompt",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_CONFIG_MISSING/);
    });

    it("maps 429/RESOURCE_EXHAUSTED errors to AI_RATE_LIMITED", async () => {
      mockGenerateContent.mockRejectedValue(new Error("429 RESOURCE_EXHAUSTED: Quota exceeded for model"));

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "System",
          userPrompt: "Prompt",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_RATE_LIMITED/);
    });

    it("maps timeout errors to AI_TIMEOUT", async () => {
      const timeoutErr = new Error("Gemini API request timed out");
      timeoutErr.name = "TimeoutError";
      mockGenerateContent.mockRejectedValue(timeoutErr);

      await expect(
        provider.generateStructured({
          feature: "career_advisor",
          systemPrompt: "System",
          userPrompt: "Prompt",
          schema: testSchema,
        })
      ).rejects.toThrowError(/AI_TIMEOUT/);
    });

    it("preserves system security preamble in system instructions", async () => {
      mockGenerateContent.mockResolvedValueOnce({
        text: JSON.stringify({ recommendation: "OK", confidence: 100 }),
      });

      await provider.generateStructured({
        feature: "career_advisor",
        systemPrompt: "Custom prompt",
        userPrompt: "User question",
        schema: testSchema,
      });

      expect(mockGenerateContent).toHaveBeenCalledWith(
        expect.objectContaining({
          config: expect.objectContaining({
            systemInstruction: expect.stringContaining(AI_CONFIG.systemSecurityPreamble),
          }),
        })
      );
    });
  });
});

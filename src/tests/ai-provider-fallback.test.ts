import { describe, it, expect, vi, beforeEach } from "vitest";
import { executeAIAnalysis } from "@/lib/ai/client";
import { DeepSeekProvider } from "@/lib/ai/providers/deepseek";
import { GeminiProvider } from "@/lib/ai/providers/gemini";
import { computeInputHash } from "@/lib/ai/provider";
import { AIError } from "@/lib/ai/errors";
import { z } from "zod";

const testSchema = z.object({
  advice: z.string(),
  score: z.number(),
});

// Mock Supabase server
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                eq: vi.fn().mockReturnValue({
                  eq: vi.fn().mockReturnValue({
                    maybeSingle: vi.fn().mockResolvedValue({ data: null }),
                  }),
                  maybeSingle: vi.fn().mockResolvedValue({ data: null }),
                }),
                maybeSingle: vi.fn().mockResolvedValue({ data: null }),
              }),
              maybeSingle: vi.fn().mockResolvedValue({ data: null }),
            }),
            gte: vi.fn().mockResolvedValue({ count: 0, error: null }),
          }),
        }),
      }),
      insert: vi.fn().mockResolvedValue({ error: null }),
    }),
  }),
}));

vi.mock("@/lib/auth/authorization", () => ({
  getCurrentProfile: vi.fn().mockResolvedValue({
    id: "user-1234",
    role: "student",
  }),
}));

describe("Multi-Provider Fallback & Orchestration Engine", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = {
      ...originalEnv,
      AI_PROVIDER: "auto",
      DEEPSEEK_API_KEY: "sk-deepseek-test-key",
      DEEPSEEK_MODEL: "deepseek-v4-flash",
      GEMINI_API_KEY: "AQ-gemini-test-key",
      GEMINI_MODEL: "gemini-3.7-flash",
      AI_ENABLED: "true",
    };
  });

  it("Case 1: Gemini success -> DeepSeek is NOT called", async () => {
    const geminiSpy = vi
      .spyOn(GeminiProvider.prototype, "generateStructured")
      .mockResolvedValueOnce({
        data: { advice: "Focus on Ayurveda research", score: 95 },
      });

    const deepseekSpy = vi.spyOn(DeepSeekProvider.prototype, "generateStructured");

    const result = await executeAIAnalysis({
      feature: "career_advisor",
      systemPrompt: "System",
      userPrompt: "User input",
      schema: testSchema,
      rawInputForHash: "unique_input_case_1",
    });

    expect(result.advice).toBe("Focus on Ayurveda research");
    expect(geminiSpy).toHaveBeenCalledTimes(1);
    expect(deepseekSpy).not.toHaveBeenCalled();
  });

  it("Case 2: Gemini fails with 503/429 -> DeepSeek is called once and succeeds", async () => {
    const geminiSpy = vi
      .spyOn(GeminiProvider.prototype, "generateStructured")
      .mockRejectedValueOnce(
        new AIError(
          "AI_PROVIDER_ERROR",
          "Gemini API returned error status 503: Unavailable.",
          503
        )
      );

    const deepseekSpy = vi
      .spyOn(DeepSeekProvider.prototype, "generateStructured")
      .mockResolvedValueOnce({
        data: { advice: "Fallback advice from DeepSeek", score: 90 },
      });

    const result = await executeAIAnalysis({
      feature: "career_advisor",
      systemPrompt: "System",
      userPrompt: "User input",
      schema: testSchema,
      rawInputForHash: "unique_input_case_2",
    });

    expect(result.advice).toBe("Fallback advice from DeepSeek");
    expect(geminiSpy).toHaveBeenCalledTimes(1);
    expect(deepseekSpy).toHaveBeenCalledTimes(1);
  });

  it("Case 3: Gemini timeout -> DeepSeek is called once and succeeds", async () => {
    const geminiSpy = vi
      .spyOn(GeminiProvider.prototype, "generateStructured")
      .mockRejectedValueOnce(
        new AIError("AI_TIMEOUT", "Gemini request timed out.", 504)
      );

    const deepseekSpy = vi
      .spyOn(DeepSeekProvider.prototype, "generateStructured")
      .mockResolvedValueOnce({
        data: { advice: "DeepSeek rescued timed out query", score: 85 },
      });

    const result = await executeAIAnalysis({
      feature: "career_advisor",
      systemPrompt: "System",
      userPrompt: "User input",
      schema: testSchema,
      rawInputForHash: "unique_input_case_3",
    });

    expect(result.advice).toBe("DeepSeek rescued timed out query");
    expect(geminiSpy).toHaveBeenCalledTimes(1);
    expect(deepseekSpy).toHaveBeenCalledTimes(1);
  });

  it("Case 4: Gemini 429 -> DeepSeek is called once", async () => {
    const geminiSpy = vi
      .spyOn(GeminiProvider.prototype, "generateStructured")
      .mockRejectedValueOnce(
        new AIError("AI_RATE_LIMITED", "Gemini rate limit reached", 429)
      );

    const deepseekSpy = vi
      .spyOn(DeepSeekProvider.prototype, "generateStructured")
      .mockResolvedValueOnce({
        data: { advice: "DeepSeek handled rate-limited request", score: 88 },
      });

    const result = await executeAIAnalysis({
      feature: "career_advisor",
      systemPrompt: "System",
      userPrompt: "User input",
      schema: testSchema,
      rawInputForHash: "unique_input_case_4",
    });

    expect(result.advice).toBe("DeepSeek handled rate-limited request");
    expect(geminiSpy).toHaveBeenCalledTimes(1);
    expect(deepseekSpy).toHaveBeenCalledTimes(1);
  });

  it("Case 5: Gemini AI_INPUT_TOO_LARGE fails immediately without calling DeepSeek", async () => {
    const geminiSpy = vi
      .spyOn(GeminiProvider.prototype, "generateStructured")
      .mockRejectedValueOnce(
        new AIError("AI_INPUT_TOO_LARGE", "Prompt too large", 400)
      );

    const deepseekSpy = vi.spyOn(DeepSeekProvider.prototype, "generateStructured");

    await expect(
      executeAIAnalysis({
        feature: "career_advisor",
        systemPrompt: "System",
        userPrompt: "User input",
        schema: testSchema,
        rawInputForHash: "huge_input",
      })
    ).rejects.toThrowError(/AI_INPUT_TOO_LARGE/);

    expect(geminiSpy).toHaveBeenCalledTimes(1);
    expect(deepseekSpy).not.toHaveBeenCalled();
  });

  it("Case 6: Both providers fail -> throws typed AIError (no fake responses)", async () => {
    vi.spyOn(GeminiProvider.prototype, "generateStructured").mockRejectedValueOnce(
      new AIError("AI_PROVIDER_ERROR", "Gemini 503 error", 503)
    );

    vi.spyOn(DeepSeekProvider.prototype, "generateStructured").mockRejectedValueOnce(
      new AIError("AI_PROVIDER_ERROR", "DeepSeek 503 error", 503)
    );

    await expect(
      executeAIAnalysis({
        feature: "career_advisor",
        systemPrompt: "System",
        userPrompt: "User input",
        schema: testSchema,
        rawInputForHash: "double_failure_case",
      })
    ).rejects.toThrowError(/AI_PROVIDER_ERROR/);
  });

  it("Case 7: Cache isolation ensures DeepSeek and Gemini cache keys never collide", () => {
    const payload = "Dr. Sharma Panchakarma specialist";
    const deepseekKey = computeInputHash("resume_analysis", "deepseek", "deepseek-v4-flash", "v1", payload);
    const geminiKey = computeInputHash("resume_analysis", "gemini", "gemini-3.7-flash", "v1", payload);

    expect(deepseekKey).not.toBe(geminiKey);
  });

  it("Case 8: Strict Cost Control - Providers are called sequentially, never concurrently", async () => {
    const executionOrder: string[] = [];

    vi.spyOn(GeminiProvider.prototype, "generateStructured").mockImplementation(async () => {
      executionOrder.push("gemini_start");
      await new Promise((r) => setTimeout(r, 10));
      executionOrder.push("gemini_fail");
      throw new AIError("AI_PROVIDER_ERROR", "503 Unavailable", 503);
    });

    vi.spyOn(DeepSeekProvider.prototype, "generateStructured").mockImplementation(async () => {
      executionOrder.push("deepseek_start");
      await new Promise((r) => setTimeout(r, 10));
      executionOrder.push("deepseek_success");
      return { data: { advice: "Sequential execution verified", score: 99 } };
    });

    await executeAIAnalysis({
      feature: "career_advisor",
      systemPrompt: "System",
      userPrompt: "User input",
      schema: testSchema,
      rawInputForHash: "sequential_check",
    });

    expect(executionOrder).toEqual([
      "gemini_start",
      "gemini_fail",
      "deepseek_start",
      "deepseek_success",
    ]);
  });
});

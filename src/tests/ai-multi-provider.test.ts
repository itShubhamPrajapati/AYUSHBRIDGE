import { describe, it, expect, vi, beforeEach } from "vitest";
import { getAIProvider, executeAIAnalysis, getAIProvidersStatus } from "@/lib/ai/client";
import { getAIProviderType } from "@/lib/ai/config";
import { DeepSeekProvider } from "@/lib/ai/providers/deepseek";
import { GeminiProvider } from "@/lib/ai/providers/gemini";
import { z } from "zod";

const testSchema = z.object({
  status: z.string(),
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

describe("AI Multi-Provider Architecture & Configuration", () => {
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

  describe("Provider Selection Modes", () => {
    it("returns 'deepseek' provider when AI_PROVIDER=deepseek", () => {
      process.env["AI_PROVIDER"] = "deepseek";
      expect(getAIProviderType()).toBe("deepseek");
      const provider = getAIProvider();
      expect(provider.name).toBe("deepseek");
    });

    it("returns 'gemini' provider when AI_PROVIDER=gemini", () => {
      process.env["AI_PROVIDER"] = "gemini";
      expect(getAIProviderType()).toBe("gemini");
      const provider = getAIProvider();
      expect(provider.name).toBe("gemini");
    });

    it("returns 'auto' strategy when AI_PROVIDER=auto", () => {
      process.env["AI_PROVIDER"] = "auto";
      expect(getAIProviderType()).toBe("auto");
    });

    it("throws AI_CONFIG_MISSING for unknown provider names", () => {
      process.env["AI_PROVIDER"] = "anthropic";
      expect(() => getAIProviderType()).toThrowError(/Invalid AI_PROVIDER/);
    });

    it("executes Gemini directly when AI_PROVIDER=gemini", async () => {
      process.env["AI_PROVIDER"] = "gemini";

      const deepseekSpy = vi.spyOn(DeepSeekProvider.prototype, "generateStructured");
      const geminiSpy = vi
        .spyOn(GeminiProvider.prototype, "generateStructured")
        .mockResolvedValueOnce({
          data: { status: "gemini-direct" },
        });

      const result = await executeAIAnalysis({
        feature: "match_explanation",
        systemPrompt: "System",
        userPrompt: "Prompt",
        schema: testSchema,
        rawInputForHash: "gemini_direct_input",
      });

      expect(result.status).toBe("gemini-direct");
      expect(geminiSpy).toHaveBeenCalledTimes(1);
      expect(deepseekSpy).not.toHaveBeenCalled();
    });

    it("executes DeepSeek directly when AI_PROVIDER=deepseek", async () => {
      process.env["AI_PROVIDER"] = "deepseek";

      const deepseekSpy = vi
        .spyOn(DeepSeekProvider.prototype, "generateStructured")
        .mockResolvedValueOnce({
          data: { status: "deepseek-direct" },
        });
      const geminiSpy = vi.spyOn(GeminiProvider.prototype, "generateStructured");

      const result = await executeAIAnalysis({
        feature: "match_explanation",
        systemPrompt: "System",
        userPrompt: "Prompt",
        schema: testSchema,
        rawInputForHash: "deepseek_direct_input",
      });

      expect(result.status).toBe("deepseek-direct");
      expect(deepseekSpy).toHaveBeenCalledTimes(1);
      expect(geminiSpy).not.toHaveBeenCalled();
    });
  });

  describe("Status Reporting & Secret Isolation", () => {
    it("reports configured status without exposing raw API keys", () => {
      const status = getAIProvidersStatus();

      expect(status.strategy).toBe("auto");
      expect(status.deepseek.configured).toBe(true);
      expect(status.deepseek.model).toBe("deepseek-v4-flash");
      expect(status.gemini.configured).toBe(true);
      expect(status.gemini.model).toBe("gemini-3.7-flash");

      // Verify no keys leaked
      const statusStr = JSON.stringify(status);
      expect(statusStr).not.toContain("sk-deepseek-test-key");
      expect(statusStr).not.toContain("AQ-gemini-test-key");
    });
  });
});

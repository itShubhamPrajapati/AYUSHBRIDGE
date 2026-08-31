import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  publicEnvSchema,
  serverEnvSchema,
  getPublicEnv,
  getServerEnv,
} from "@/lib/config/env";

describe("Environment Validation & Hardening", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("publicEnvSchema", () => {
    it("validates valid public environment with canonical publishable key", () => {
      const validConfig = {
        NEXT_PUBLIC_SUPABASE_URL: "https://xyzcompany.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "pk_test_12345",
      };

      const parsed = publicEnvSchema.safeParse(validConfig);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).toBe("pk_test_12345");
      }
    });

    it("validates valid public environment with legacy anon key fallback", () => {
      const validConfig = {
        NEXT_PUBLIC_SUPABASE_URL: "https://xyzcompany.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon_test_67890",
      };

      const parsed = publicEnvSchema.safeParse(validConfig);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe("anon_test_67890");
      }
    });

    it("fails public environment validation when no key is provided", () => {
      const invalidConfig = {
        NEXT_PUBLIC_SUPABASE_URL: "https://xyzcompany.supabase.co",
      };

      const parsed = publicEnvSchema.safeParse(invalidConfig);
      expect(parsed.success).toBe(false);
    });

    it("fails public environment validation when URL is malformed", () => {
      const invalidConfig = {
        NEXT_PUBLIC_SUPABASE_URL: "not-a-valid-url",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "pk_test_12345",
      };

      const parsed = publicEnvSchema.safeParse(invalidConfig);
      expect(parsed.success).toBe(false);
    });

    it("fails when keys are empty strings or whitespace only", () => {
      const emptyKeyConfig = {
        NEXT_PUBLIC_SUPABASE_URL: "https://xyzcompany.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "   ",
      };

      const parsed = publicEnvSchema.safeParse(emptyKeyConfig);
      expect(parsed.success).toBe(false);
    });
  });

  describe("getPublicEnv() function", () => {
    it("correctly retrieves canonical publishable key when set in process.env", () => {
      process.env["NEXT_PUBLIC_SUPABASE_URL"] = "https://example.supabase.co";
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] = "pk_live_real_key";
      delete process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];

      const config = getPublicEnv();
      expect(config.supabaseUrl).toBe("https://example.supabase.co");
      expect(config.supabaseKey).toBe("pk_live_real_key");
    });

    it("prefers canonical publishable key over legacy anon key if both exist", () => {
      process.env["NEXT_PUBLIC_SUPABASE_URL"] = "https://example.supabase.co";
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] = "pk_canonical_key";
      process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] = "anon_legacy_key";

      const config = getPublicEnv();
      expect(config.supabaseKey).toBe("pk_canonical_key");
    });

    it("falls back to legacy anon key when publishable key is not set", () => {
      process.env["NEXT_PUBLIC_SUPABASE_URL"] = "https://example.supabase.co";
      delete process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
      process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] = "anon_fallback_key";

      const config = getPublicEnv();
      expect(config.supabaseKey).toBe("anon_fallback_key");
    });

    it("does not require server-side secrets (isolation check)", () => {
      process.env["NEXT_PUBLIC_SUPABASE_URL"] = "https://example.supabase.co";
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] = "pk_test_key";
      delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
      delete process.env["DEEPSEEK_API_KEY"];

      expect(() => getPublicEnv()).not.toThrow();
    });

    it("throws a descriptive error without leaking secret values when missing", () => {
      delete process.env["NEXT_PUBLIC_SUPABASE_URL"];
      delete process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
      delete process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];

      expect(() => getPublicEnv()).toThrowError(
        /\[Public Environment Configuration Error\]/
      );
    });
  });

  describe("serverEnvSchema & getServerEnv()", () => {
    it("validates server environment correctly with Groq API configuration", () => {
      const validServerConfig = {
        SUPABASE_SERVICE_ROLE_KEY: "service_role_secret",
        AI_PROVIDER: "groq" as const,
        GROQ_API_KEY: "gsk_test_mock_groq_key",
        GROQ_MODEL: "openai/gpt-oss-120b",
        AI_ENABLED: "true" as const,
        NODE_ENV: "development" as const,
      };

      const parsed = serverEnvSchema.safeParse(validServerConfig);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.GROQ_MODEL).toBe("openai/gpt-oss-120b");
      }
    });

    it("validates server environment correctly with service role and deepseek-v4-flash default", () => {
      const validServerConfig = {
        SUPABASE_SERVICE_ROLE_KEY: "service_role_secret",
        DEEPSEEK_API_KEY: "sk-test-mock-deepseek-key",
        DEEPSEEK_MODEL: "deepseek-v4-flash",
        AI_ENABLED: "true" as const,
        NODE_ENV: "development" as const,
      };

      const parsed = serverEnvSchema.safeParse(validServerConfig);
      expect(parsed.success).toBe(true);
    });

    it("rejects deprecated deepseek-chat model in serverEnvSchema", () => {
      const deprecatedConfig = {
        SUPABASE_SERVICE_ROLE_KEY: "service_role_secret",
        DEEPSEEK_API_KEY: "sk-test-mock-deepseek-key",
        DEEPSEEK_MODEL: "deepseek-chat",
        AI_ENABLED: "true" as const,
        NODE_ENV: "development" as const,
      };

      const parsed = serverEnvSchema.safeParse(deprecatedConfig);
      expect(parsed.success).toBe(false);
    });

    it("retrieves server env safely in node runtime with deepseek-v4-flash default", () => {
      process.env["SUPABASE_SERVICE_ROLE_KEY"] = "secret_service_role";
      process.env["DEEPSEEK_API_KEY"] = "sk-test-mock-deepseek-key";
      process.env["DEEPSEEK_MODEL"] = "deepseek-v4-flash";
      process.env["AI_ENABLED"] = "true";
      (process.env as Record<string, string | undefined>)["NODE_ENV"] = "production";

      const serverEnv = getServerEnv();
      expect(serverEnv.NODE_ENV).toBe("production");
      expect(serverEnv.SUPABASE_SERVICE_ROLE_KEY).toBe("secret_service_role");
      expect(serverEnv.DEEPSEEK_API_KEY).toBe("sk-test-mock-deepseek-key");
      expect(serverEnv.DEEPSEEK_MODEL).toBe("deepseek-v4-flash");
      expect(serverEnv.AI_ENABLED).toBe("true");
    });

    it("throws security violation if accessed in client/browser context", () => {
      // Simulate browser window object
      (globalThis as unknown as { window: unknown }).window = {};

      try {
        expect(() => getServerEnv()).toThrowError(
          /\[Security Violation\]: Attempted to access server environment variables from the client bundle/
        );
      } finally {
        // Restore non-browser environment
        // @ts-expect-error clean up simulated window
        delete globalThis.window;
      }
    });
  });
});

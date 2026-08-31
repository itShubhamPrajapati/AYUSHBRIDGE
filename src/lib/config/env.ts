import { z } from "zod";

/**
 * Public client-side environment schema.
 * Safe to access in browser components.
 * Canonical public key is NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
 * NEXT_PUBLIC_SUPABASE_ANON_KEY is supported as an internal legacy fallback.
 * AI secrets (DEEPSEEK_API_KEY) MUST NEVER BE EXPOSED HERE.
 */
export const publicEnvSchema = z
  .object({
    NEXT_PUBLIC_SUPABASE_URL: z
      .string()
      .trim()
      .url("NEXT_PUBLIC_SUPABASE_URL must be a valid URL")
      .default("https://placeholder-project.supabase.co"),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
      .string()
      .trim()
      .min(1, "Supabase publishable key cannot be empty")
      .optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z
      .string()
      .trim()
      .min(1, "Supabase anon key cannot be empty")
      .optional(),
  })
  .refine(
    (data) =>
      Boolean(
        data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
          data.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ),
    {
      message:
        "Either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (canonical) or NEXT_PUBLIC_SUPABASE_ANON_KEY (legacy fallback) must be provided",
      path: ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    }
  );

/**
 * Server-only environment schema.
 * Must NEVER be executed or bundled on the client.
 */
export const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .trim()
    .min(
      1,
      "SUPABASE_SERVICE_ROLE_KEY is required for server administrative operations"
    )
    .optional(),
  AI_PROVIDER: z
    .enum(["groq", "deepseek", "gemini", "auto"])
    .default("groq"),
  GROQ_API_KEY: z
    .string()
    .trim()
    .min(1, "GROQ_API_KEY is required for server-side Groq AI evaluation")
    .optional(),
  GROQ_MODEL: z
    .string()
    .trim()
    .default("openai/gpt-oss-120b"),
  DEEPSEEK_API_KEY: z
    .string()
    .trim()
    .min(1, "DEEPSEEK_API_KEY is required for server-side AI evaluation")
    .optional(),
  DEEPSEEK_MODEL: z
    .string()
    .trim()
    .default("deepseek-v4-flash")
    .refine(
      (m) => !["deepseek-chat", "deepseek-reasoner"].includes(m),
      {
        message: "Configured model is deprecated. Please use 'deepseek-v4-flash' or 'deepseek-v4-pro'.",
      }
    ),
  GEMINI_API_KEY: z
    .string()
    .trim()
    .min(1, "GEMINI_API_KEY is required for server-side Gemini AI evaluation")
    .optional(),
  GEMINI_MODEL: z
    .string()
    .trim()
    .default("gemini-3.7-flash"),
  AI_ENABLED: z
    .enum(["true", "false"])
    .default("true"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Validates and retrieves public environment variables.
 * Safe for client-side and server-side usage.
 */
export function getPublicEnv(): {
  supabaseUrl: string;
  supabaseKey: string;
} {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env["NEXT_PUBLIC_SUPABASE_URL"],
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"],
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => issue.path.join(".") + ": " + issue.message)
      .join(", ");
    throw new Error(`[Public Environment Configuration Error]: ${issues}`);
  }

  // Canonical publishable key takes priority; fallback to legacy anon key
  const key =
    parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  return {
    supabaseUrl: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    supabaseKey: key,
  };
}

/**
 * Validates and retrieves server-only environment variables.
 * Only call this in server-side code (Route Handlers, Server Actions, Server Components).
 * Throws immediately if invoked in a browser environment.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error(
      "[Security Violation]: Attempted to access server environment variables from the client bundle."
    );
  }

  const parsed = serverEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env["SUPABASE_SERVICE_ROLE_KEY"],
    AI_PROVIDER: process.env["AI_PROVIDER"] || "auto",
    DEEPSEEK_API_KEY: process.env["DEEPSEEK_API_KEY"],
    DEEPSEEK_MODEL: process.env["DEEPSEEK_MODEL"] || "deepseek-v4-flash",
    GEMINI_API_KEY: process.env["GEMINI_API_KEY"],
    GEMINI_MODEL: process.env["GEMINI_MODEL"] || "gemini-3.7-flash",
    AI_ENABLED: process.env["AI_ENABLED"] || "true",
    NODE_ENV: process.env["NODE_ENV"] || "development",
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => issue.path.join(".") + ": " + issue.message)
      .join(", ");
    throw new Error(`[Server Environment Configuration Error]: ${issues}`);
  }

  return parsed.data;
}

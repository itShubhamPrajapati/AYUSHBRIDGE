import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/config/env";

/**
 * Creates a browser-side Supabase client.
 * Safe to use in Client Components and custom browser hooks.
 */
export function createClient() {
  const { supabaseUrl, supabaseKey } = getPublicEnv();

  return createBrowserClient(supabaseUrl, supabaseKey);
}

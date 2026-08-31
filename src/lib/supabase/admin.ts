import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getPublicEnv, getServerEnv } from "@/lib/config/env";

/**
 * Creates an administrative Supabase client using the Service Role Key.
 *
 * CRITICAL SECURITY INSTRUCTION:
 * - This file contains 'server-only' and MUST NEVER be imported into Client Components.
 * - Service Role privileges bypass Row Level Security (RLS).
 * - Only use this for internal administrative tasks and background sync jobs.
 */
export function createAdminClient() {
  const { supabaseUrl } = getPublicEnv();
  const { SUPABASE_SERVICE_ROLE_KEY } = getServerEnv();

  if (!SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "[Supabase Admin Error]: SUPABASE_SERVICE_ROLE_KEY is not defined in environment variables."
    );
  }

  return createSupabaseClient(supabaseUrl, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

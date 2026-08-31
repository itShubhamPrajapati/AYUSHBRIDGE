import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/types/database.types";
import type { Profile } from "@/types/domain";

/**
 * Returns the canonical dashboard home URL for a given role.
 */
export function getRoleHome(role: AppRole): string {
  switch (role) {
    case "student":
      return "/dashboard/student";
    case "industry":
      return "/dashboard/industry";
    case "faculty":
      return "/dashboard/faculty";
    case "institution":
      return "/dashboard/institution";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard/student";
  }
}

/**
 * Retrieves the currently authenticated Supabase user.
 */
export async function getCurrentUser() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

/**
 * Retrieves the authoritative user profile from the database.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return null;
    }

    const supabase = await createClient();
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!error && profile) {
      return profile as Profile;
    }

    // Auto-heal/provision profile if authenticated user row is missing from public.profiles
    const userMeta = user.user_metadata || {};
    const fallbackRole = (userMeta.role as AppRole) || "student";
    const fallbackName =
      (userMeta.full_name as string) ||
      (user.email ? user.email.split("@")[0] : "AYUSH Scholar");

    const { data: newProfile } = await supabase
      .from("profiles")
      .upsert(
        {
          auth_user_id: user.id,
          full_name: fallbackName,
          role: fallbackRole,
          is_active: true,
        },
        { onConflict: "auth_user_id" }
      )
      .select("*")
      .maybeSingle();

    if (newProfile) {
      return newProfile as Profile;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Enforces that a user is authenticated and has an active profile.
 * If not authenticated, redirects directly to /login.
 */
export async function requireAuthenticatedUser(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }
  return profile;
}

/**
 * Enforces that the authenticated user possesses one of the allowed roles.
 * If not authenticated -> redirects to /login.
 * If authenticated with a different role -> redirects to that role's authoritative home.
 */
export async function requireRole(allowedRoles: AppRole | AppRole[]): Promise<Profile> {
  const profile = await requireAuthenticatedUser();
  const allowed = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (!allowed.includes(profile.role)) {
    redirect(getRoleHome(profile.role));
  }

  return profile;
}

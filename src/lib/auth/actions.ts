"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema, onboardingSchema, profileUpdateSchema } from "@/lib/validation/auth";
import type { Profile } from "@/types/domain";

export interface ActionResult<T = unknown> {
  success: boolean;
  error?: string;
  data?: T;
}

/**
 * Sign in with email and password
 */
export async function signInAction(formData: FormData): Promise<ActionResult> {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = loginSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid credentials format",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

/**
 * Sign up a new user with initial role
 */
export async function signUpAction(formData: FormData): Promise<ActionResult> {
  const rawData = {
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    role: formData.get("role"),
    fullName: formData.get("fullName"),
  };

  const parsed = signupSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid registration data",
    };
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        role: parsed.data.role,
      },
    },
  });

  if (authError) {
    return {
      success: false,
      error: authError.message,
    };
  }

  if (authData.user) {
    // Ensure profile row exists
    await supabase.from("profiles").upsert(
      {
        auth_user_id: authData.user.id,
        full_name: parsed.data.fullName,
        role: parsed.data.role,
        is_active: true,
      },
      { onConflict: "auth_user_id" }
    );
  }

  revalidatePath("/", "layout");
  return { success: true };
}

/**
 * Sign out the current user
 */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

/**
 * Retrieves the currently authenticated user profile
 */
export async function getAuthProfile(): Promise<Profile | null> {
  const { getCurrentProfile } = await import("@/lib/auth/authorization");
  return getCurrentProfile();
}

/**
 * Completes user onboarding
 */
export async function completeOnboardingAction(formData: FormData): Promise<ActionResult> {
  const rawData = {
    fullName: formData.get("fullName"),
    phone: formData.get("phone") || undefined,
    bio: formData.get("bio") || undefined,
    institutionId: formData.get("institutionId") || undefined,
    departmentId: formData.get("departmentId") || undefined,
    organizationName: formData.get("organizationName") || undefined,
    designation: formData.get("designation") || undefined,
  };

  const parsed = onboardingSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid onboarding information",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: "User is not authenticated",
    };
  }

  const updatePayload: Record<string, unknown> = {
    full_name: parsed.data.fullName,
    phone: parsed.data.phone || null,
    bio: parsed.data.bio || null,
    updated_at: new Date().toISOString(),
  };

  if (parsed.data.institutionId && parsed.data.institutionId.length > 0) {
    updatePayload["institution_id"] = parsed.data.institutionId;
  }
  if (parsed.data.departmentId && parsed.data.departmentId.length > 0) {
    updatePayload["department_id"] = parsed.data.departmentId;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("auth_user_id", user.id);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

/**
 * Updates user profile details
 */
export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const rawData = {
    fullName: formData.get("fullName"),
    phone: formData.get("phone") || undefined,
    bio: formData.get("bio") || undefined,
    avatarUrl: formData.get("avatarUrl") || undefined,
  };

  const parsed = profileUpdateSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid profile data",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: "User is not authenticated",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      bio: parsed.data.bio || null,
      avatar_url: parsed.data.avatarUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq("auth_user_id", user.id);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/dashboard/profile");
  return { success: true };
}

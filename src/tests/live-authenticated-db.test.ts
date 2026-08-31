import { describe, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

describe("Live Authenticated Supabase User Query Diagnostics", () => {
  const supabase = createClient(url, publishableKey);

  it("authenticates a real test user and tests assessment and attempt queries", async () => {
    // 1. Attempt sign-in with test student credentials
    const testEmail = "ayush.student.test1@gmail.com";
    const testPassword = "SecureAyushPassword123!";

    let authRes = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    if (authRes.error) {
      console.log("Sign-in failed, attempting sign-up:", authRes.error.message);
      const signUpRes = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          data: {
            full_name: "Test Student Verification",
            role: "student",
          },
        },
      });
      console.log("Sign-up result:", JSON.stringify(signUpRes, null, 2));
      authRes = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      });
    }

    console.log("AUTH RES USER:", authRes.data?.user?.id);
    const session = authRes.data?.session;

    if (session) {
      // Authenticated client with access token
      const authClient = createClient(url, publishableKey, {
        global: {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        },
      });

      // Query assessments table
      const assessRes = await authClient
        .from("assessments")
        .select("id, title, is_active")
        .eq("is_active", true);

      console.log("AUTHENTICATED ASSESSMENTS QUERY RESULT:", JSON.stringify(assessRes, null, 2));

      // Query assessment_attempts table
      const attemptsRes = await authClient
        .from("assessment_attempts")
        .select("id, status, score");

      console.log("AUTHENTICATED ATTEMPTS QUERY RESULT:", JSON.stringify(attemptsRes, null, 2));

      // Query student_skills table
      const skillsRes = await authClient
        .from("student_skills")
        .select("id, level, confidence_score");

      console.log("AUTHENTICATED STUDENT SKILLS QUERY RESULT:", JSON.stringify(skillsRes, null, 2));

      // Query profiles table
      const profileRes = await authClient
        .from("profiles")
        .select("*")
        .eq("auth_user_id", session.user.id);

      console.log("AUTHENTICATED PROFILE QUERY RESULT:", JSON.stringify(profileRes, null, 2));
    }
  }, 25000);
});

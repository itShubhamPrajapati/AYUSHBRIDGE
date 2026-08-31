const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testStudent1Dashboard() {
  const email = "demo.student1@ayush-demo.in";
  const password = "Demo@12345";

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    console.error("Sign-in failed:", authError.message);
    return;
  }

  const user = authData.user;
  const session = authData.session;
  console.log("Logged in successfully as:", email);
  console.log("Auth User ID:", user.id);

  const authClient = createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  });

  // 1. Auto-heal/upsert profile
  let { data: profile } = await authClient
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!profile) {
    console.log("Profile not found by auth_user_id, auto-healing profile...");
    const userMeta = user.user_metadata || {};
    const { data: newProfile, error: upsertErr } = await authClient
      .from("profiles")
      .upsert(
        {
          auth_user_id: user.id,
          full_name: userMeta.full_name || "Aarav Sharma",
          role: userMeta.role || "student",
          bio: "Final year BAMS scholar specializing in Panchakarma therapy and clinical protocol execution.",
          is_active: true,
        },
        { onConflict: "auth_user_id" }
      )
      .select("*")
      .maybeSingle();

    if (upsertErr) {
      console.error("Profile upsert error:", upsertErr.message);
    } else {
      profile = newProfile;
      console.log("Profile auto-healed:", profile);
    }
  } else {
    console.log("Found profile:", profile);
  }

  // 2. Query student_skills
  const skillsRes = await authClient.from("student_skills").select("*");
  console.log("Student skills count for Student 1:", skillsRes.data?.length);

  // 3. Query opportunities
  const oppRes = await authClient.from("opportunities").select("id, title, status");
  console.log("Opportunities count:", oppRes.data?.length);
}

testStudent1Dashboard().catch(console.error);

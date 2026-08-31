const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testInterviewStart() {
  console.log("Testing Interview Start flow for demo.student1@ayush-demo.in...");

  // 1. Authenticate Student 1
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: "demo.student1@ayush-demo.in",
    password: "Demo@12345",
  });

  if (authError) {
    console.error("Sign-in failed:", authError.message);
    return;
  }

  console.log("Logged in as Student 1. User ID:", authData.user.id);

  const authClient = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
  });

  // 2. Query Profile
  const { data: profile } = await authClient
    .from("profiles")
    .select("id, role, full_name")
    .eq("auth_user_id", authData.user.id)
    .single();
  console.log("Student Profile:", profile);

  // 3. Query Career Roles
  const { data: careerRoles, error: rolesErr } = await authClient
    .from("career_roles")
    .select("*")
    .eq("is_active", true)
    .order("name");
  console.log("Career Roles loaded under authenticated session:", careerRoles?.length, "roles. Error:", rolesErr?.message || "None");

  // 4. Query Opportunities
  const { data: opportunities } = await authClient
    .from("opportunities")
    .select("id, title, status")
    .eq("status", "published");
  console.log("Published Opportunities loaded:", opportunities?.length);
}

testInterviewStart().catch(console.error);

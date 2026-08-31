const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testStudent1() {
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

  // Authenticated client
  const authClient = createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  });

  // Query Profile
  const profileRes = await authClient
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id);
  console.log("Profile query result:", JSON.stringify(profileRes, null, 2));

  // Query Student Skills
  const skillsRes = await authClient
    .from("student_skills")
    .select("*");
  console.log("Student skills query result:", JSON.stringify(skillsRes, null, 2));
}

testStudent1().catch(console.error);

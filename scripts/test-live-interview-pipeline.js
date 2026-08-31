const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testLiveInterviewPipeline() {
  console.log("==================================================");
  console.log("AYUSH SkillBridge — Live AI Interview Pipeline Verification");
  console.log("==================================================\n");

  // 1. Log in Student 1
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: "demo.student1@ayush-demo.in",
    password: "Demo@12345",
  });

  if (authError) {
    console.error("Sign-in failed:", authError.message);
    return;
  }

  const authClient = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
  });

  // 2. Fetch Career Roles
  const { data: roles } = await authClient
    .from("career_roles")
    .select("id, name, domain")
    .eq("is_active", true)
    .order("name");

  console.log("1. Career Roles Loaded (Count:", roles.length, "):");
  roles.forEach((r) => console.log(`   - [${r.id}] ${r.name} (${r.domain})`));

  // 3. Fetch Opportunities
  const { data: opps } = await authClient
    .from("opportunities")
    .select("id, title, company_name")
    .eq("status", "published");

  console.log("\n2. Published Opportunities Loaded (Count:", opps.length, "):");
  opps.forEach((o) => console.log(`   - [${o.id}] ${o.title} (${o.company_name})`));

  // 4. Query Interviews
  const { data: profile } = await authClient
    .from("profiles")
    .select("id, full_name")
    .eq("auth_user_id", authData.user.id)
    .single();

  const { data: pastInterviews } = await authClient
    .from("interviews")
    .select("id, status, created_at, career_roles(name)")
    .eq("student_id", profile.id);

  console.log("\n3. Past Interviews for Student 1 (Count:", pastInterviews?.length || 0, "):");
  pastInterviews?.forEach((i) => console.log(`   - [${i.id}] Status: ${i.status} (${i.career_roles?.name})`));

  console.log("\nPipeline state verified successfully!");
}

testLiveInterviewPipeline().catch(console.error);

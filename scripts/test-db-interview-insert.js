const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testInsert() {
  const { data: authData } = await supabase.auth.signInWithPassword({
    email: "demo.student1@ayush-demo.in",
    password: "Demo@12345",
  });

  const authClient = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
  });

  const { data: profile } = await authClient
    .from("profiles")
    .select("id")
    .eq("auth_user_id", authData.user.id)
    .single();

  console.log("Testing insert into interviews for profile:", profile.id);

  const res = await authClient.from("interviews").insert({
    student_id: profile.id,
    career_role_id: "33333333-0000-0000-0000-000000000001",
    mode: "text",
    interview_language: "en",
    status: "in_progress",
    current_question_index: 0,
    blueprint: {},
    started_at: new Date().toISOString(),
  }).select();

  console.log("Insert result:", res.error ? res.error.message : res.data);
}

testInsert().catch(console.error);

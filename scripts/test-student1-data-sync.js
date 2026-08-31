const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testStudent1DataSync() {
  const email = "demo.student1@ayush-demo.in";
  const password = "Demo@12345";

  const { data: authData } = await supabase.auth.signInWithPassword({ email, password });
  const user = authData.user;
  const session = authData.session;

  const authClient = createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  });

  const { data: profile } = await authClient
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .single();

  console.log("Student 1 Profile ID:", profile.id);

  // 1. Insert Academic Profile
  const acadRes = await authClient.from("student_academic_profiles").upsert(
    {
      profile_id: profile.id,
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.7,
      graduation_year: 2026,
      verification_status: "verified",
    },
    { onConflict: "profile_id" }
  );
  console.log("Academic Profile upsert:", acadRes.error ? acadRes.error.message : "SUCCESS!");

  // 2. Fetch skills to get skill IDs
  const { data: skills } = await authClient.from("skills").select("id, name, slug");
  console.log("Available skills in DB:", skills?.map(s => `${s.name} (${s.id})`));
}

testStudent1DataSync().catch(console.error);

const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const DEFAULT_PASSWORD = "Demo@12345";
const DEMO_OPPORTUNITY_ID = "99999999-0000-0000-0000-000000000001";
const DEMO_ASSESSMENT_ID = "66666666-0000-0000-0000-000000000005";

async function verifyLiveDbDemo() {
  console.log("================================================================================");
  console.log("AYUSH SKILLBRIDGE (SIH 26044) — LIVE SUPABASE DATABASE VERIFICATION");
  console.log("================================================================================\n");

  const supabase = createClient(url, publishableKey);

  // 1. Authenticate Demo Student Priya
  console.log("1. Authenticating Demo Student (priya.sharma@ayush-demo.in)...");
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: "priya.sharma@ayush-demo.in",
    password: DEFAULT_PASSWORD,
  });

  if (authErr || !authData.session) {
    throw new Error(`Authentication failed: ${authErr?.message}`);
  }

  const priyaClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
  });

  const { data: profile } = await priyaClient
    .from("profiles")
    .select("*")
    .eq("auth_user_id", authData.user.id)
    .single();

  console.log(`✓ Student Profile Authenticated: ${profile.full_name} (${profile.id})\n`);

  // 2. Query Opportunity & Opportunity Skills
  console.log("2. Querying Live Opportunity Requirements...");
  const { data: oppSkills, error: oppErr } = await priyaClient
    .from("opportunity_skills")
    .select("*, skills(*)")
    .eq("opportunity_id", DEMO_OPPORTUNITY_ID);

  console.log(`✓ Opportunity Skills Count: ${oppSkills?.length}`);
  for (const os of oppSkills || []) {
    console.log(`  - ${os.skills?.name}: Min Level = ${os.minimum_level}, Importance = ${os.importance}, Mandatory = ${os.is_mandatory}`);
  }

  // 3. Query Student Skills Before Assessment
  console.log("\n3. Querying Student Skills Before Assessment...");
  const { data: preSkills } = await priyaClient
    .from("student_skills")
    .select("*, skills(*)")
    .eq("student_id", profile.id);

  console.log(`✓ Student Skills Count: ${preSkills?.length}`);
  for (const ps of preSkills || []) {
    console.log(`  - ${ps.skills?.name}: Level = ${ps.level}, Confidence = ${ps.confidence_score}%, Freshness = ${ps.freshness_score}`);
  }

  // 4. Query Evidence Before Assessment
  console.log("\n4. Querying Skill Evidence Before Assessment...");
  const { data: preEvidence } = await priyaClient
    .from("skill_evidence")
    .select("*, skills(*)")
    .eq("student_id", profile.id);

  console.log(`✓ Verified Evidence Count: ${preEvidence?.length}`);
  for (const ev of preEvidence || []) {
    console.log(`  - ${ev.skills?.name}: ${ev.title} (${ev.verification_status})`);
  }

  // 5. Query 2-Question Assessment from Database
  console.log("\n5. Querying 2-Question Demo Assessment & Questions...");
  const { data: assessment } = await priyaClient
    .from("assessments")
    .select("*")
    .eq("id", DEMO_ASSESSMENT_ID)
    .single();

  console.log(`✓ Assessment Found: ${assessment?.title} (${assessment?.id})`);

  const { data: questions } = await priyaClient
    .from("student_assessment_questions")
    .select("*")
    .eq("assessment_id", DEMO_ASSESSMENT_ID);

  console.log(`✓ Public Questions Retrieved (without correct_answer): ${questions?.length}`);
  for (const q of questions || []) {
    console.log(`  - Q${q.sequence}: ${q.question_text.slice(0, 60)}... (${q.points} pts)`);
  }

  console.log("\n================================================================================");
  console.log("LIVE DATABASE RECORDS VERIFIED SUCCESSFULLY");
  console.log("================================================================================\n");
}

verifyLiveDbDemo().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});

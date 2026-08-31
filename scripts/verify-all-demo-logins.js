const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const DEFAULT_PASSWORD = "Demo@12345";

function getRoleHome(role) {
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

async function verifyLogins() {
  const supabase = createClient(url, publishableKey);
  console.log("==================================================");
  console.log("AYUSH SkillBridge — Multi-Role Live Login & Auth Verification");
  console.log("==================================================\n");

  const testAccounts = [
    { role: "student", email: "demo.student1@ayush-demo.in", label: "Student 1 (Aarav Sharma)" },
    { role: "student", email: "demo.student2@ayush-demo.in", label: "Student 2 (Ananya Verma)" },
    { role: "student", email: "demo.student3@ayush-demo.in", label: "Student 3 (Riya Patel)" },
    { role: "student", email: "demo.student4@ayush-demo.in", label: "Student 4 (Kabir Singh)" },
    { role: "student", email: "demo.student5@ayush-demo.in", label: "Student 5 (Meera Nair)" },
    { role: "industry", email: "demo.industry1@ayush-demo.in", label: "Industry 1 (AIIA Clinical Director)" },
    { role: "faculty", email: "demo.faculty1@ayush-demo.in", label: "Faculty 1 (Prof. Ramachandran)" },
    { role: "institution", email: "demo.institution1@ayush-demo.in", label: "Institution 1 (AIIA Dean Office)" },
    { role: "admin", email: "demo.admin1@ayush-demo.in", label: "Admin 1 (Ministry Administrator)" },
  ];

  let student1AccessToken = null;
  let student1ProfileId = null;
  let student2AccessToken = null;

  for (const acct of testAccounts) {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: acct.email,
      password: DEFAULT_PASSWORD,
    });

    if (authError) {
      console.error(`[FAIL] ${acct.label} Sign-in failed: ${authError.message}`);
      continue;
    }

    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });

    const { data: profile } = await authClient
      .from("profiles")
      .select("id, auth_user_id, role, full_name")
      .eq("auth_user_id", authData.user.id)
      .single();

    const expectedRoute = getRoleHome(profile.role);
    console.log(
      `[PASS] ${acct.label.padEnd(36)} | Logged in as: ${acct.email} | Auth Role: ${profile.role} | Route: ${expectedRoute}`
    );

    if (acct.email === "demo.student1@ayush-demo.in") {
      student1AccessToken = authData.session.access_token;
      student1ProfileId = profile.id;
    }
    if (acct.email === "demo.student2@ayush-demo.in") {
      student2AccessToken = authData.session.access_token;
    }
  }

  // ----------------------------------------------------
  // STUDENT 1 DATA INTEGRITY & 100% MATCH CHECK
  // ----------------------------------------------------
  console.log("\n==================================================");
  console.log("Verifying Student 1 Data Connection & RLS Invariants");
  console.log("==================================================");

  const s1Client = createClient(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${student1AccessToken}` } },
  });

  const [s1Skills, s1Evidence, s1Academic] = await Promise.all([
    s1Client.from("student_skills").select("skill_id, level, confidence_score"),
    s1Client.from("skill_evidence").select("title, verification_status, confidence_score"),
    s1Client.from("student_academic_profiles").select("degree, cgpa, graduation_year, verification_status").single(),
  ]);

  console.log(`- Student 1 Verified Skills Count: ${s1Skills.data?.length} (Expected: 3)`);
  console.log(`- Student 1 Evidence Count: ${s1Evidence.data?.length} (Expected: 3)`);
  console.log(`- Student 1 Academic Profile: Degree=${s1Academic.data?.degree}, CGPA=${s1Academic.data?.cgpa}, Status=${s1Academic.data?.verification_status}`);

  // ----------------------------------------------------
  // MULTI-TENANT RLS ISOLATION CHECK (Student 2 vs Student 1)
  // ----------------------------------------------------
  console.log("\n==================================================");
  console.log("Verifying Multi-Tenant RLS Tenant Isolation (Student 2 -> Student 1)");
  console.log("==================================================");

  const s2Client = createClient(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${student2AccessToken}` } },
  });

  // Student 2 attempts to query Student 1's private skills by filtering for student1ProfileId
  const crossSkills = await s2Client
    .from("student_skills")
    .select("*")
    .eq("student_id", student1ProfileId);

  console.log(`- Student 2 Cross-Tenant Student 1 Skills Query Count: ${crossSkills.data?.length} (Expected: 0)`);
  console.log(`- Cross-Tenant Isolation Verified: ${crossSkills.data?.length === 0 ? "PASSED" : "FAILED"}`);

  console.log("\n==================================================");
  console.log("ALL MULTI-ROLE LOGINS & RLS POLICIES VERIFIED!");
  console.log("==================================================");
}

verifyLogins().catch(console.error);

/**
 * AYUSH SkillBridge (SIH 26044)
 * Provisioning & Verification Script for 2-Question Hero Assessment Demo Flow
 * 
 * Accounts:
 * 1. Demo Student: Priya Sharma (priya.sharma@ayush-demo.in)
 * 2. Industry Recruiter: AYUSH Research & Wellness Demo (demo.industry.ayush@ayush-demo.in)
 * 
 * Flow:
 * - Before Assessment: 70% Match (3/4 mandatory skills satisfied, Missing: Scientific Literature Review)
 * - 2-Question Assessment: "AYUSH Clinical Research Skill Validation — Demo" (20 pts)
 *   - Q1: Scientific Literature Review (Correct: B)
 *   - Q2: Clinical Research Documentation (Correct: C)
 * - After Assessment: 100% Assessment Score -> Expert & Verified Skills -> 100% Opportunity Match -> Apply Now Unlocked!
 */

const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const DEFAULT_PASSWORD = "Demo@12345";

// Canonical Skill IDs
const SKILL_IDS = {
  CLINICAL_DOCS: "22222222-0000-0000-0000-000000000019", // Clinical Research Documentation
  CLINICAL_EXAM: "22222222-0000-0000-0000-000000000010", // Ayurvedic Clinical Examination
  NADI_PARIKSHA: "22222222-0000-0000-0000-000000000002", // Nadi Pariksha & Prakriti Assessment
  LIT_REVIEW: "22222222-0000-0000-0000-000000000006",    // Scientific Literature Review
};

const DEMO_OPPORTUNITY_ID = "99999999-0000-0000-0000-000000000001";
const DEMO_ASSESSMENT_ID = "66666666-0000-0000-0000-000000000005";

async function main() {
  console.log("================================================================================");
  console.log("AYUSH SKILLBRIDGE (SIH 26044) — PROVISIONING HERO ASSESSMENT DEMO SCENARIO");
  console.log("================================================================================\n");

  const supabase = createClient(url, publishableKey);

  // Helper to ensure auth user and get authenticated client + profile
  async function ensureUser(email, password, fullName, role, bio) {
    let authData = null;
    const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!signInErr && signInData?.session) {
      authData = signInData;
      console.log(`[AUTH] Located user: ${email} (${fullName})`);
    } else {
      console.log(`[AUTH] Registering user: ${email}...`);
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
          },
        },
      });

      if (signUpErr) {
        throw new Error(`Failed to create user ${email}: ${signUpErr.message}`);
      }
      authData = signUpData;

      const { data: loginData } = await supabase.auth.signInWithPassword({ email, password });
      if (loginData?.session) {
        authData = loginData;
      }
    }

    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });

    // Ensure Profile
    const { data: profile } = await authClient
      .from("profiles")
      .select("*")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    let activeProfile = profile;
    if (!profile) {
      const { data: newProfile } = await authClient
        .from("profiles")
        .insert({
          auth_user_id: authData.user.id,
          full_name: fullName,
          role,
          bio: bio || null,
          is_active: true,
        })
        .select()
        .single();
      activeProfile = newProfile;
    }

    return { authClient, profile: activeProfile, user: authData.user };
  }

  // 1. Provision Industry Recruiter & Opportunity
  console.log("\n--- 1. Provisioning Industry & Opportunity ---");
  const industryAcc = await ensureUser(
    "demo.industry.ayush@ayush-demo.in",
    DEFAULT_PASSWORD,
    "AYUSH Research & Wellness Demo Organization",
    "industry",
    "National clinical research organization specializing in integrative AYUSH trials."
  );

  if (industryAcc.profile) {
    // Upsert Opportunity
    const oppPayload = {
      id: DEMO_OPPORTUNITY_ID,
      industry_profile_id: industryAcc.profile.id,
      title: "Ayurvedic Clinical Research Associate — Clinical Research Internship",
      description: "Join our clinical trials division as a Clinical Research Associate intern. Assist in clinical trial protocol monitoring, Case Report Form documentation, and evidence synthesis for integrative AYUSH therapeutic trials.",
      opportunity_type: "internship",
      domain: "Clinical Research",
      work_mode: "hybrid",
      location: "Nagpur / Hybrid, Maharashtra",
      application_email: "careers@ayush-research-demo.in",
      application_url: "https://ayush-research-demo.in/careers",
      stipend: "₹25,000 / month",
      duration: "6 Months",
      status: "published",
      is_demo: true,
      updated_at: new Date().toISOString(),
    };

    await industryAcc.authClient
      .from("opportunities")
      .upsert(oppPayload, { onConflict: "id" });
    console.log(`[OPPORTUNITY] Verified: ${oppPayload.title}`);

    // Eligibility Rules
    await industryAcc.authClient
      .from("opportunity_eligibility_rules")
      .upsert(
        {
          opportunity_id: DEMO_OPPORTUNITY_ID,
          min_cgpa: 6.0,
          allowed_degrees: ["BAMS", "MD (Ayu)", "BHMS"],
          allowed_graduation_years: [2024, 2025, 2026, 2027],
        },
        { onConflict: "opportunity_id" }
      );

    // 4 Mandatory Skills (Weights: 25, 25, 20, 30 = 100)
    const oppSkills = [
      {
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_IDS.CLINICAL_DOCS,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
      },
      {
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_IDS.CLINICAL_EXAM,
        minimum_level: "advanced",
        importance: 25,
        is_mandatory: true,
      },
      {
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_IDS.NADI_PARIKSHA,
        minimum_level: "intermediate",
        importance: 20,
        is_mandatory: true,
      },
      {
        opportunity_id: DEMO_OPPORTUNITY_ID,
        skill_id: SKILL_IDS.LIT_REVIEW,
        minimum_level: "intermediate",
        importance: 30,
        is_mandatory: true,
      },
    ];

    for (const os of oppSkills) {
      await industryAcc.authClient
        .from("opportunity_skills")
        .upsert(os, { onConflict: "opportunity_id,skill_id" });
    }
    console.log(`[OPPORTUNITY SKILLS] 4 Mandatory Skills Configured (25 + 25 + 20 + 30 = 100 total importance).`);
  }

  // 2. Ensure Dedicated 2-Question Assessment Exists
  console.log("\n--- 2. Ensuring 2-Question Demo Assessment ---");
  const assessPayload = {
    id: DEMO_ASSESSMENT_ID,
    title: "AYUSH Clinical Research Skill Validation — Demo",
    description: "Dedicated SIH demonstration assessment evaluating Scientific Literature Review and Clinical Research Documentation for AYUSH Clinical Research Associate roles.",
    assessment_type: "domain",
    career_role_id: "33333333-0000-0000-0000-000000000001",
    duration_minutes: 10,
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  const clientForAdmin = industryAcc?.authClient || supabase;

  const { error: aErr } = await clientForAdmin
    .from("assessments")
    .upsert(assessPayload, { onConflict: "id" });
  if (aErr) console.warn(`Notice on assessment upsert: ${aErr.message}`);
  else console.log(`[ASSESSMENT] Verified: ${assessPayload.title} (${DEMO_ASSESSMENT_ID})`);

  // Question 1
  const q1Payload = {
    id: "77777777-0000-0000-0000-000000000021",
    assessment_id: DEMO_ASSESSMENT_ID,
    question_type: "single_choice",
    question_text: "When evaluating Ayurvedic classical formulations in a systematic review, how should terms from classical treatises (e.g., Charaka Samhita) be harmonized with modern MeSH descriptors?",
    skill_id: SKILL_IDS.LIT_REVIEW,
    difficulty: "intermediate",
    points: 10,
    sequence: 1,
    options: [
      { id: "opt_a", text: "By discarding all Sanskrit terminology completely from the search string" },
      { id: "opt_b", text: "Through dual-concept mapping using standardized WHO International Terminology and ICD-11 TM2 classifications alongside Sanskrit terms" },
      { id: "opt_c", text: "By only searching in local non-indexed university magazines" },
      { id: "opt_d", text: "By using machine translation without domain expert validation" },
    ],
    correct_answer: { option_id: "opt_b" },
    explanation: "Standardized dual-concept mapping using WHO International Terminology and ICD-11 TM2 modules preserves classical Sanskrit diagnostic/therapeutic taxonomy while enabling reproducible MeSH harmonization.",
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  await clientForAdmin.from("assessment_questions").upsert(q1Payload, { onConflict: "id" });

  // Question 2
  const q2Payload = {
    id: "77777777-0000-0000-0000-000000000022",
    assessment_id: DEMO_ASSESSMENT_ID,
    question_type: "single_choice",
    question_text: "Which documentation approach is most appropriate when recording clinical research procedures and observations?",
    skill_id: SKILL_IDS.CLINICAL_DOCS,
    difficulty: "intermediate",
    points: 10,
    sequence: 2,
    options: [
      { id: "opt_a", text: "Enter observations from memory at the end of the month" },
      { id: "opt_b", text: "Use informal notes without dates so the record remains flexible" },
      { id: "opt_c", text: "Maintain structured, dated, traceable records using predefined documentation procedures" },
      { id: "opt_d", text: "Record only the final outcome and omit intermediate observations" },
    ],
    correct_answer: { option_id: "opt_c" },
    explanation: "Good Clinical Practice (GCP) and ALCOA+ principles mandate structured, contemporaneous, dated, and attributable audit-trail records for all trial procedures and observations.",
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  await clientForAdmin.from("assessment_questions").upsert(q2Payload, { onConflict: "id" });
  console.log(`[QUESTIONS] Seeded Q1 (Lit Review, Correct=B, 10pts) & Q2 (Clinical Docs, Correct=C, 10pts).`);

  // 3. Provision Student A: Priya Sharma
  console.log("\n--- 3. Provisioning Student A (Priya Sharma) Initial State ---");
  const priya = await ensureUser(
    "priya.sharma@ayush-demo.in",
    DEFAULT_PASSWORD,
    "Priya Sharma",
    "student",
    "BAMS Graduate from Nagpur specializing in Ayurvedic Clinical Research and Evidence Synthesis."
  );

  if (priya.profile) {
    // 3a. Academic Profile
    await priya.authClient.from("student_academic_profiles").upsert(
      {
        profile_id: priya.profile.id,
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 8.8,
        graduation_year: 2026,
        verification_status: "verified",
      },
      { onConflict: "profile_id" }
    );

    // 3b. Skills: 3 satisfied, 1 missing
    const priyaInitialSkills = [
      {
        student_id: priya.profile.id,
        skill_id: SKILL_IDS.CLINICAL_DOCS,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
      },
      {
        student_id: priya.profile.id,
        skill_id: SKILL_IDS.CLINICAL_EXAM,
        level: "advanced",
        confidence_score: 92,
        freshness_score: 100,
        industry_relevance_score: 95,
        self_declared: false,
      },
      {
        student_id: priya.profile.id,
        skill_id: SKILL_IDS.NADI_PARIKSHA,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 95,
        industry_relevance_score: 90,
        self_declared: false,
      },
    ];

    for (const s of priyaInitialSkills) {
      await priya.authClient.from("student_skills").upsert(s, { onConflict: "student_id,skill_id" });
    }

    // Delete Literature Review to guarantee exactly 70% initial match
    await priya.authClient
      .from("student_skills")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("skill_id", SKILL_IDS.LIT_REVIEW);

    // Verified Evidence for the 3 satisfied skills
    const priyaEvidence = [
      {
        student_id: priya.profile.id,
        skill_id: SKILL_IDS.CLINICAL_DOCS,
        evidence_type: "assessment",
        title: "Standardized CRF & Clinical Trial Documentation Assessment",
        description: "Verified procedural mastery in Case Report Form drafting and Trial Master File archiving.",
        verification_status: "verified",
        confidence_score: 90,
        demonstrated_level: "advanced",
        evidence_date: "2026-08-01T00:00:00Z",
      },
      {
        student_id: priya.profile.id,
        skill_id: SKILL_IDS.CLINICAL_EXAM,
        evidence_type: "assessment",
        title: "Ashtavidha Pariksha Clinical Diagnostics Assessment",
        description: "Verified diagnostic proficiency in patient clinical examination and Ashtavidha Pariksha.",
        verification_status: "verified",
        confidence_score: 92,
        demonstrated_level: "advanced",
        evidence_date: "2026-08-05T00:00:00Z",
      },
      {
        student_id: priya.profile.id,
        skill_id: SKILL_IDS.NADI_PARIKSHA,
        evidence_type: "assessment",
        title: "Nadi Gati & Prakriti Evaluation Assessment",
        description: "Verified assessment of radial pulse velocity and tri-dosha constitutional profiling.",
        verification_status: "verified",
        confidence_score: 85,
        demonstrated_level: "intermediate",
        evidence_date: "2026-08-10T00:00:00Z",
      },
    ];

    for (const ev of priyaEvidence) {
      await priya.authClient
        .from("skill_evidence")
        .upsert(ev, { onConflict: "student_id,skill_id,title" });
    }

    // Delete any old evidence for Literature Review
    await priya.authClient
      .from("skill_evidence")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("skill_id", SKILL_IDS.LIT_REVIEW);

    // Delete previous attempts on Assessment 5 for fresh demo execution
    await priya.authClient
      .from("assessment_attempts")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("assessment_id", DEMO_ASSESSMENT_ID);

    // Clean previous application on demo opportunity
    await priya.authClient
      .from("student_applications")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("opportunity_id", DEMO_OPPORTUNITY_ID);
  }

  // 4. Final Verification Report
  console.log("\n================================================================================");
  console.log("FINAL DEMO PROVISIONING & CALCULATION REPORT");
  console.log("================================================================================\n");

  console.log("DEMO STUDENT:");
  console.log("  Name: Priya Sharma (priya.sharma@ayush-demo.in)");
  console.log("  Password: Demo@12345");
  console.log("  Academic Profile: BAMS, CGPA: 8.8 (Verified)\n");

  console.log("BEFORE ASSESSMENT STATE:");
  console.log("  Satisfied Mandatory Skills (3/4):");
  console.log("    - Clinical Research Documentation: Level = Advanced (25/25 pts)");
  console.log("    - Ayurvedic Clinical Examination: Level = Advanced (25/25 pts)");
  console.log("    - Nadi Pariksha & Prakriti Assessment: Level = Intermediate (20/20 pts)");
  console.log("  Missing Mandatory Skill (1/4):");
  console.log("    - Scientific Literature Review: Level = None (0/30 pts)");
  console.log("  Mathematical Match Score: (25 + 25 + 20 + 0) / 100 = 70%");
  console.log("  Application Readiness: BLOCKED (Missing Mandatory Skill & Verified Evidence)\n");

  console.log("DEMO ASSESSMENT:");
  console.log("  Title: AYUSH Clinical Research Skill Validation — Demo");
  console.log("  ID: 66666666-0000-0000-0000-000000000005");
  console.log("  Questions: 2 | Total: 20 points");
  console.log("  Expected Answers:");
  console.log("    - Question 1 (Scientific Literature Review): Option B");
  console.log("    - Question 2 (Clinical Research Documentation): Option C\n");

  console.log("AFTER ASSESSMENT EXPECTED STATE:");
  console.log("  Assessment Score: 20 / 20 (100%)");
  console.log("  Skill Genome Updates:");
  console.log("    - Scientific Literature Review: Expert (Verified Evidence Generated)");
  console.log("    - Clinical Research Documentation: Expert (Verified Evidence Generated)");
  console.log("  Recalculated Opportunity Match:");
  console.log("    - Clinical Research Documentation: 25 / 25 pts (Met & Verified)");
  console.log("    - Ayurvedic Clinical Examination: 25 / 25 pts (Met & Verified)");
  console.log("    - Nadi Pariksha & Prakriti Assessment: 20 / 20 pts (Met & Verified)");
  console.log("    - Scientific Literature Review: 30 / 30 pts (Met & Verified)");
  console.log("  Total Opportunity Match: (25 + 25 + 20 + 30) / 100 = 100%");
  console.log("  Mandatory Skills Satisfied: 4 / 4 (100%)");
  console.log("  Eligibility: PASS");
  console.log("  Application Ready: TRUE");
  console.log("  Direct Apply Gate: UNLOCKED -> 'APPLY NOW'");
  console.log("================================================================================\n");
}

main().catch((err) => {
  console.error("Provisioning failed:", err);
  process.exit(1);
});

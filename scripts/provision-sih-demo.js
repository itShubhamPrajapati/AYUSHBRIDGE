/**
 * AYUSH SkillBridge (SIH 26044)
 * Provisioning Script for Hero Presentation Demo Scenario
 * 
 * Accounts:
 * 1. Student A: Priya Sharma (priya.sharma@ayush-demo.in / demo.priya@ayush-demo.in)
 * 2. Student B: Rahul Verma (rahul.verma@ayush-demo.in / demo.rahul@ayush-demo.in)
 * 3. Industry: AYUSH Research & Wellness Demo Organization (demo.industry.ayush@ayush-demo.in)
 * 
 * Flow:
 * Initial State: Priya has 70% Match (3/4 mandatory skills satisfied, 1 gap: Systematic Literature Review)
 * Student B State: Rahul has 45% Match (2/4 mandatory skills satisfied)
 * Demo Opportunity: Ayurvedic Clinical Research Associate — Clinical Research Internship
 * Demo Learning Program: Systematic Literature Review for AYUSH Clinical Research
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
  LIT_REVIEW: "22222222-0000-0000-0000-000000000006",    // Scientific / Systematic Literature Review
  DIETETICS: "22222222-0000-0000-0000-000000000009",     // Ayurvedic Diet & Nutrition Planning
};

// Deterministic Opportunity & Program IDs
const DEMO_OPPORTUNITY_ID = "99999999-0000-0000-0000-000000000001";
const DEMO_PROGRAM_ID = "88888888-0000-0000-0000-000000000005";

async function provisionDemoScenario() {
  console.log("================================================================================");
  console.log("AYUSH SKILLBRIDGE (SIH 26044) — PROVISIONING DEMO SCENARIO");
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
      console.log(`[AUTH] Located existing user: ${email} (${fullName})`);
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

      // Sign in to get active session
      const { data: loginData } = await supabase.auth.signInWithPassword({ email, password });
      if (loginData?.session) {
        authData = loginData;
      }
    }

    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });

    // Ensure Profile
    const { data: profile, error: profileErr } = await authClient
      .from("profiles")
      .select("*")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();

    let activeProfile = profile;
    if (!profile) {
      const { data: newProfile, error: createErr } = await authClient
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

      if (createErr) {
        console.warn(`Profile upsert notice for ${email}: ${createErr.message}`);
      } else {
        activeProfile = newProfile;
      }
    } else {
      await authClient
        .from("profiles")
        .update({
          full_name: fullName,
          role,
          bio: bio || profile.bio,
          is_active: true,
        })
        .eq("id", profile.id);
    }

    return { authClient, profile: activeProfile, user: authData.user };
  }

  // ---------------------------------------------------------------------------
  // 1. PROVISION INDUSTRY RECRUITER & DEMO OPPORTUNITY
  // ---------------------------------------------------------------------------
  console.log("\n--- 1. Provisioning Industry Demo Account ---");
  const industryAcc = await ensureUser(
    "demo.industry.ayush@ayush-demo.in",
    DEFAULT_PASSWORD,
    "AYUSH Research & Wellness Demo Organization",
    "industry",
    "National clinical research and integrative medicine research organization."
  );

  console.log(`Industry Profile ID: ${industryAcc.profile?.id}`);

  // Create / Update Demo Opportunity
  if (industryAcc.profile) {
    const oppPayload = {
      id: DEMO_OPPORTUNITY_ID,
      industry_profile_id: industryAcc.profile.id,
      title: "Ayurvedic Clinical Research Associate — Clinical Research Internship",
      description: "Join our clinical trials division as a Clinical Research Associate intern. You will assist in clinical trial protocol monitoring, Case Report Form documentation, and evidence synthesis for integrative AYUSH therapeutic trials.",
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

    const { error: oppErr } = await industryAcc.authClient
      .from("opportunities")
      .upsert(oppPayload, { onConflict: "id" });

    if (oppErr) {
      console.warn(`Notice updating opportunity: ${oppErr.message}`);
    } else {
      console.log(`[OPPORTUNITY] Seeded: ${oppPayload.title} (${DEMO_OPPORTUNITY_ID})`);
    }

    // Seed Eligibility Rules
    const { error: eligErr } = await industryAcc.authClient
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

    if (!eligErr) {
      console.log(`[ELIGIBILITY RULES] Seeded: Min CGPA 6.0, Degrees: BAMS/MD/BHMS, Years: 2024-2027`);
    }

    // Seed 4 Mandatory Requirements on Opportunity (Importance: 25, 25, 20, 30 = Total 100)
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
    console.log(`[OPPORTUNITY SKILLS] Configured 4 mandatory skills (Weights: 25, 25, 20, 30).`);

    // Seed Demo Learning Program
    const progPayload = {
      id: DEMO_PROGRAM_ID,
      industry_profile_id: industryAcc.profile.id,
      title: "Systematic Literature Review for AYUSH Clinical Research",
      description: "Interactive industry training on PRISMA guidelines, classical Samhita literature collation, PubMed indexing, and evidence synthesis for clinical trials.",
      program_type: "workshop",
      domain: "Clinical Research",
      delivery_mode: "online",
      duration: "4 Weeks",
      start_date: "2026-09-01T10:00:00.000Z",
      end_date: "2026-09-30T18:00:00.000Z",
      registration_deadline: "2026-09-05T23:59:59.000Z",
      capacity: 50,
      is_published: true,
      status: "published",
      certificate_available: true,
      updated_at: new Date().toISOString(),
    };

    const { error: progErr } = await industryAcc.authClient
      .from("learning_programs")
      .upsert(progPayload, { onConflict: "id" });

    if (progErr) {
      console.warn(`Notice updating learning program: ${progErr.message}`);
    } else {
      console.log(`[LEARNING PROGRAM] Seeded: ${progPayload.title} (${DEMO_PROGRAM_ID})`);
    }

    // Seed Mapped Skill for Program
    await industryAcc.authClient.from("learning_program_skills").upsert(
      {
        id: "99999999-0000-0000-0000-000000000007",
        program_id: DEMO_PROGRAM_ID,
        skill_id: SKILL_IDS.LIT_REVIEW,
        target_level: "intermediate",
        importance: 5,
        is_primary: true,
        learning_outcome: "Publish peer-reviewed literature reviews adhering to international PRISMA standards.",
      },
      { onConflict: "id" }
    );
    console.log(`[LEARNING PROGRAM SKILL] Mapped gap skill: Systematic Literature Review (Level: Intermediate)`);
  }

  // ---------------------------------------------------------------------------
  // 2. PROVISION STUDENT A: PRIYA SHARMA (70% Initial Match)
  // ---------------------------------------------------------------------------
  console.log("\n--- 2. Provisioning Student A (Priya Sharma) ---");
  const priya = await ensureUser(
    "priya.sharma@ayush-demo.in",
    DEFAULT_PASSWORD,
    "Priya Sharma",
    "student",
    "BAMS Graduate from Nagpur specializing in Ayurvedic Clinical Research and Evidence Synthesis."
  );

  if (priya.profile) {
    // 1. Academic Profile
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
    console.log(`[PRIYA] Academic Profile Seeded: BAMS (2026), CGPA 8.8, Verified`);

    // 2. Authoritative Skills (Initial State: 3 satisfied, 1 missing)
    const priyaSkills = [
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

    for (const ps of priyaSkills) {
      await priya.authClient
        .from("student_skills")
        .upsert(ps, { onConflict: "student_id,skill_id" });
    }

    // Remove any previous literature review skill to reset initial state to exactly 70%
    await priya.authClient
      .from("student_skills")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("skill_id", SKILL_IDS.LIT_REVIEW);

    // 3. Verified Evidence for the 3 satisfied skills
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

    // Clean any previous evidence for literature review
    await priya.authClient
      .from("skill_evidence")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("skill_id", SKILL_IDS.LIT_REVIEW);

    // Clean previous enrollment in demo program so demo can run fresh
    await priya.authClient
      .from("learning_enrollments")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("program_id", DEMO_PROGRAM_ID);

    // Clean previous application on demo opportunity
    await priya.authClient
      .from("student_applications")
      .delete()
      .eq("student_id", priya.profile.id)
      .eq("opportunity_id", DEMO_OPPORTUNITY_ID);

    console.log(`[PRIYA] Initial State Seeded: (25 + 25 + 20 + 0) / 100 = 70% Match | 3/4 Mandatory Skills Met.`);
  }

  // ---------------------------------------------------------------------------
  // 3. PROVISION STUDENT B: RAHUL VERMA (45% Initial Match)
  // ---------------------------------------------------------------------------
  console.log("\n--- 3. Provisioning Student B (Rahul Verma) ---");
  const rahul = await ensureUser(
    "rahul.verma@ayush-demo.in",
    DEFAULT_PASSWORD,
    "Rahul Verma",
    "student",
    "BAMS Scholar focusing on clinical nutrition and patient diagnostics."
  );

  if (rahul.profile) {
    // 1. Academic Profile
    await rahul.authClient.from("student_academic_profiles").upsert(
      {
        profile_id: rahul.profile.id,
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 7.9,
        graduation_year: 2026,
        verification_status: "verified",
      },
      { onConflict: "profile_id" }
    );

    // 2. Rahul Skills (Has Clinical Exam & Nadi & Dietetics; Missing Clinical Docs & Literature Review)
    const rahulSkills = [
      {
        student_id: rahul.profile.id,
        skill_id: SKILL_IDS.CLINICAL_EXAM,
        level: "advanced",
        confidence_score: 88,
        freshness_score: 90,
        industry_relevance_score: 95,
        self_declared: false,
      },
      {
        student_id: rahul.profile.id,
        skill_id: SKILL_IDS.NADI_PARIKSHA,
        level: "intermediate",
        confidence_score: 80,
        freshness_score: 85,
        industry_relevance_score: 90,
        self_declared: false,
      },
      {
        student_id: rahul.profile.id,
        skill_id: SKILL_IDS.DIETETICS,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 95,
        industry_relevance_score: 88,
        self_declared: false,
      },
    ];

    for (const rs of rahulSkills) {
      await rahul.authClient
        .from("student_skills")
        .upsert(rs, { onConflict: "student_id,skill_id" });
    }

    console.log(`[RAHUL] Seeded: (25 + 20 + 0 + 0) / 100 = 45% Match | 2/4 Mandatory Skills Met.`);
  }

  console.log("\n================================================================================");
  console.log("DEMO PROVISIONING COMPLETE!");
  console.log("Student A: priya.sharma@ayush-demo.in (Password: Demo@12345)");
  console.log("Student B: rahul.verma@ayush-demo.in (Password: Demo@12345)");
  console.log("Industry:  demo.industry.ayush@ayush-demo.in (Password: Demo@12345)");
  console.log("================================================================================");
}

if (require.main === module) {
  provisionDemoScenario()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Error provisioning demo scenario:", err);
      process.exit(1);
    });
}

module.exports = { provisionDemoScenario };

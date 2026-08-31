const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const DEFAULT_PASSWORD = "Demo@12345";

// Canonical Skill IDs from taxonomy
const SKILLS = {
  PANCHAKARMA: "22222222-0000-0000-0000-000000000001",
  NADI: "22222222-0000-0000-0000-000000000002",
  HERBAL: "22222222-0000-0000-0000-000000000003",
  DIETETICS: "22222222-0000-0000-0000-000000000009",
};

async function syncStudentData() {
  const supabase = createClient(url, publishableKey);
  console.log("Synchronizing Scenario Data for Students 1-5...\n");

  // ----------------------------------------------------
  // STUDENT 1 (Aarav Sharma) — 100% Match / Direct Apply
  // ----------------------------------------------------
  {
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: "demo.student1@ayush-demo.in",
      password: DEFAULT_PASSWORD,
    });
    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });
    const { data: profile } = await authClient
      .from("profiles")
      .select("id")
      .eq("auth_user_id", authData.user.id)
      .single();

    // 1. Academic Profile
    await authClient.from("student_academic_profiles").upsert(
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

    // 2. Student Skills (Panchakarma Expert, Nadi Intermediate, Herbal Advanced)
    const skills1 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        level: "expert",
        confidence_score: 95,
        freshness_score: 90,
        industry_relevance_score: 95,
        self_declared: false,
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.NADI,
        level: "intermediate",
        confidence_score: 85,
        freshness_score: 95,
        industry_relevance_score: 90,
        self_declared: false,
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.HERBAL,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 100,
        industry_relevance_score: 92,
        self_declared: false,
      },
    ];
    for (const sk of skills1) {
      await authClient.from("student_skills").upsert(sk, { onConflict: "student_id,skill_id" });
    }

    // 3. Evidence
    const evidence1 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        evidence_type: "assessment",
        title: "Panchakarma Protocol Clinical Assessment",
        description: "Verified procedural mastery in Shirodhara and Vamana clinical administration.",
        verification_status: "verified",
        confidence_score: 95,
        evidence_date: "2026-03-30T00:00:00Z",
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.NADI,
        evidence_type: "assessment",
        title: "Nadi Pariksha Diagnostic Clinical Evaluation",
        description: "Standardized pulse diagnostics and Prakriti constitution profiling assessment.",
        verification_status: "verified",
        confidence_score: 85,
        evidence_date: "2026-06-15T00:00:00Z",
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.HERBAL,
        evidence_type: "assessment",
        title: "Herbal Drug Standardization & Pharmacognosy Test",
        description: "Chromatographic and macroscopic quality assessment of classical formulations.",
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: "2026-08-10T00:00:00Z",
      },
    ];
    for (const ev of evidence1) {
      await authClient.from("skill_evidence").upsert(ev);
    }
    console.log("[OK] Student 1: 100% Match & Verified Evidence Synced (Profile ID:", profile.id, ")");
  }

  // ----------------------------------------------------
  // STUDENT 2 (Ananya Verma) — Partial Match (65%)
  // ----------------------------------------------------
  {
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: "demo.student2@ayush-demo.in",
      password: DEFAULT_PASSWORD,
    });
    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });
    const { data: profile } = await authClient
      .from("profiles")
      .select("id")
      .eq("auth_user_id", authData.user.id)
      .single();

    await authClient.from("student_academic_profiles").upsert(
      {
        profile_id: profile.id,
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 8.1,
        graduation_year: 2026,
        verification_status: "verified",
      },
      { onConflict: "profile_id" }
    );

    const skills2 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        level: "expert",
        confidence_score: 88,
        freshness_score: 85,
        industry_relevance_score: 90,
        self_declared: false,
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.NADI,
        level: "beginner",
        confidence_score: 30,
        freshness_score: 70,
        industry_relevance_score: 50,
        self_declared: true,
      },
    ];
    for (const sk of skills2) {
      await authClient.from("student_skills").upsert(sk, { onConflict: "student_id,skill_id" });
    }

    const evidence2 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        evidence_type: "assessment",
        title: "Panchakarma Protocol Clinical Assessment",
        description: "Verified procedural mastery.",
        verification_status: "verified",
        confidence_score: 88,
        evidence_date: "2026-04-30T00:00:00Z",
      },
    ];
    for (const ev of evidence2) {
      await authClient.from("skill_evidence").upsert(ev);
    }
    console.log("[OK] Student 2: Partial Match Scenario Synced (Profile ID:", profile.id, ")");
  }

  // ----------------------------------------------------
  // STUDENT 3 (Riya Patel) — Mandatory Skill Failure
  // ----------------------------------------------------
  {
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: "demo.student3@ayush-demo.in",
      password: DEFAULT_PASSWORD,
    });
    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });
    const { data: profile } = await authClient
      .from("profiles")
      .select("id")
      .eq("auth_user_id", authData.user.id)
      .single();

    await authClient.from("student_academic_profiles").upsert(
      {
        profile_id: profile.id,
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 8.5,
        graduation_year: 2026,
        verification_status: "verified",
      },
      { onConflict: "profile_id" }
    );

    const skills3 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        level: "beginner", // Mandatory required is advanced
        confidence_score: 25,
        freshness_score: 40,
        industry_relevance_score: 40,
        self_declared: true,
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.NADI,
        level: "expert",
        confidence_score: 94,
        freshness_score: 90,
        industry_relevance_score: 95,
        self_declared: false,
      },
    ];
    for (const sk of skills3) {
      await authClient.from("student_skills").upsert(sk, { onConflict: "student_id,skill_id" });
    }

    const evidence3 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.NADI,
        evidence_type: "assessment",
        title: "Nadi Pariksha Clinical Evaluation",
        description: "Verified pulse diagnostic assessment.",
        verification_status: "verified",
        confidence_score: 94,
        evidence_date: "2026-05-30T00:00:00Z",
      },
    ];
    for (const ev of evidence3) {
      await authClient.from("skill_evidence").upsert(ev);
    }
    console.log("[OK] Student 3: Mandatory Skill Failure Scenario Synced (Profile ID:", profile.id, ")");
  }

  // ----------------------------------------------------
  // STUDENT 4 (Kabir Singh) — Academic Ineligibility (BHMS, CGPA 6.4)
  // ----------------------------------------------------
  {
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: "demo.student4@ayush-demo.in",
      password: DEFAULT_PASSWORD,
    });
    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });
    const { data: profile } = await authClient
      .from("profiles")
      .select("id")
      .eq("auth_user_id", authData.user.id)
      .single();

    await authClient.from("student_academic_profiles").upsert(
      {
        profile_id: profile.id,
        degree: "BHMS", // Degree mismatch + Low CGPA
        program: "Homoeopathic Medicine & Surgery",
        cgpa: 6.4,
        graduation_year: 2026,
        verification_status: "verified",
      },
      { onConflict: "profile_id" }
    );

    const skills4 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 90,
        industry_relevance_score: 90,
        self_declared: false,
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.NADI,
        level: "intermediate",
        confidence_score: 80,
        freshness_score: 85,
        industry_relevance_score: 85,
        self_declared: false,
      },
      {
        student_id: profile.id,
        skill_id: SKILLS.HERBAL,
        level: "advanced",
        confidence_score: 90,
        freshness_score: 95,
        industry_relevance_score: 90,
        self_declared: false,
      },
    ];
    for (const sk of skills4) {
      await authClient.from("student_skills").upsert(sk, { onConflict: "student_id,skill_id" });
    }

    const evidence4 = [
      {
        student_id: profile.id,
        skill_id: SKILLS.PANCHAKARMA,
        evidence_type: "assessment",
        title: "Panchakarma Protocol Assessment",
        description: "Verified completion.",
        verification_status: "verified",
        confidence_score: 90,
        evidence_date: "2026-06-30T00:00:00Z",
      },
    ];
    for (const ev of evidence4) {
      await authClient.from("skill_evidence").upsert(ev);
    }
    console.log("[OK] Student 4: Academic Ineligible Scenario Synced (Profile ID:", profile.id, ")");
  }

  // ----------------------------------------------------
  // STUDENT 5 (Meera Nair) — Empty Skill Genome (0 skills, 0 evidence)
  // ----------------------------------------------------
  {
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: "demo.student5@ayush-demo.in",
      password: DEFAULT_PASSWORD,
    });
    const authClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${authData.session.access_token}` } },
    });
    const { data: profile } = await authClient
      .from("profiles")
      .select("id")
      .eq("auth_user_id", authData.user.id)
      .single();

    await authClient.from("student_academic_profiles").upsert(
      {
        profile_id: profile.id,
        degree: "BAMS",
        program: "Ayurvedic Medicine & Surgery",
        cgpa: 7.8,
        graduation_year: 2027,
        verification_status: "verified",
      },
      { onConflict: "profile_id" }
    );
    console.log("[OK] Student 5: Clean Empty Genome Scenario Synced (Profile ID:", profile.id, ")");
  }

  console.log("\nAll 5 Student Scenarios successfully synced to Supabase DB!");
}

syncStudentData().catch(console.error);

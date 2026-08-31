const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const DEFAULT_PASSWORD = "Demo@12345";

// 25 Deterministic Demo Accounts Configuration
const DEMO_ACCOUNTS = [
  // 5 Students
  {
    email: "demo.student1@ayush-demo.in",
    role: "student",
    fullName: "Aarav Sharma",
    bio: "Final year BAMS scholar specializing in Panchakarma therapy and clinical protocol execution.",
    academic: {
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.7,
      graduation_year: 2026,
      verification_status: "verified",
    },
  },
  {
    email: "demo.student2@ayush-demo.in",
    role: "student",
    fullName: "Ananya Verma",
    bio: "BAMS clinical student with foundational training in Panchakarma detox protocols.",
    academic: {
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.1,
      graduation_year: 2026,
      verification_status: "verified",
    },
  },
  {
    email: "demo.student3@ayush-demo.in",
    role: "student",
    fullName: "Riya Patel",
    bio: "BAMS graduate focusing on constitutional Nadi Pariksha analysis.",
    academic: {
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 8.5,
      graduation_year: 2026,
      verification_status: "verified",
    },
  },
  {
    email: "demo.student4@ayush-demo.in",
    role: "student",
    fullName: "Kabir Singh",
    bio: "Homeopathic medical researcher with clinical trial experience.",
    academic: {
      degree: "BHMS",
      program: "Homoeopathic Medicine & Surgery",
      cgpa: 6.4,
      graduation_year: 2026,
      verification_status: "verified",
    },
  },
  {
    email: "demo.student5@ayush-demo.in",
    role: "student",
    fullName: "Meera Nair",
    bio: "First-year BAMS student exploring clinical training pathways.",
    academic: {
      degree: "BAMS",
      program: "Ayurvedic Medicine & Surgery",
      cgpa: 7.8,
      graduation_year: 2027,
      verification_status: "verified",
    },
  },

  // 5 Industry
  {
    email: "demo.industry1@ayush-demo.in",
    role: "industry",
    fullName: "Dr. Rajeshwar Hegde (AIIA Clinical Director)",
    bio: "Director of Clinical Trials & Research Partnerships at All India Institute of Ayurveda.",
  },
  {
    email: "demo.industry2@ayush-demo.in",
    role: "industry",
    fullName: "Dr. Sunita Deshmukh (Dabur Research)",
    bio: "Head of Phytochemistry & Herbal Drug Standardization at Dabur Research Foundation.",
  },
  {
    email: "demo.industry3@ayush-demo.in",
    role: "industry",
    fullName: "Acharya Balkrishna (Patanjali Research)",
    bio: "Lead Scientific Coordinator for Integrative Clinical Trials.",
  },
  {
    email: "demo.industry4@ayush-demo.in",
    role: "industry",
    fullName: "Dr. Aslam Siddiqui (Hamdard Laboratories)",
    bio: "Principal Investigator for Unani Formulations and Clinical Documentation.",
  },
  {
    email: "demo.industry5@ayush-demo.in",
    role: "industry",
    fullName: "Dr. K. Swaminathan (Santhigiri Healthcare)",
    bio: "Director of Traditional Siddha Pharmacology & Clinical Practice.",
  },

  // 5 Faculty
  {
    email: "demo.faculty1@ayush-demo.in",
    role: "faculty",
    fullName: "Prof. K. Ramachandran (Ayurveda Clinical)",
    bio: "Professor of Kayachikitsa & Panchakarma Therapy with 20+ years of clinical research.",
  },
  {
    email: "demo.faculty2@ayush-demo.in",
    role: "faculty",
    fullName: "Dr. Vandana Joshi (Herbal Pharmacology)",
    bio: "Associate Professor of Dravyaguna Vignana specializing in chromatographic analysis.",
  },
  {
    email: "demo.faculty3@ayush-demo.in",
    role: "faculty",
    fullName: "Dr. Ishwar Basavaraddi (Yoga Sciences)",
    bio: "Senior Academician in Yoga Therapy and Evidence-Based Wellness.",
  },
  {
    email: "demo.faculty4@ayush-demo.in",
    role: "faculty",
    fullName: "Prof. Abdul Mannan (Unani Medicine)",
    bio: "Professor of Ilmul Advia and Traditional Pharmacology at NIUM Bengaluru.",
  },
  {
    email: "demo.faculty5@ayush-demo.in",
    role: "faculty",
    fullName: "Dr. R. Meenakshi (Siddha Varma)",
    bio: "Associate Professor in Gunapadam and Maruthuvam Clinical Research at NIS Chennai.",
  },

  // 5 Institution
  {
    email: "demo.institution1@ayush-demo.in",
    role: "institution",
    fullName: "AIIA Academic Dean Office",
    bio: "Institutional coordinator for academic programs and skill accreditation at AIIA.",
  },
  {
    email: "demo.institution2@ayush-demo.in",
    role: "institution",
    fullName: "MDNIY Registrar Office",
    bio: "Yoga education governance and national certification administration.",
  },
  {
    email: "demo.institution3@ayush-demo.in",
    role: "institution",
    fullName: "NIUM Academic Cell",
    bio: "Postgraduate studies and hospital clinical training oversight at NIUM.",
  },
  {
    email: "demo.institution4@ayush-demo.in",
    role: "institution",
    fullName: "NIS Dean Secretariat",
    bio: "Siddha medical education and research clinical governance.",
  },
  {
    email: "demo.institution5@ayush-demo.in",
    role: "institution",
    fullName: "NIH Kolkata Academic Council",
    bio: "Homoeopathic medicine residency and academic placement coordinating desk.",
  },

  // 5 Admin
  {
    email: "demo.admin1@ayush-demo.in",
    role: "admin",
    fullName: "Ministry of AYUSH Central Administrator",
    bio: "Super administrator for national skill taxonomy and institution onboarding.",
  },
  {
    email: "demo.admin2@ayush-demo.in",
    role: "admin",
    fullName: "NCISM Skill Registry Officer",
    bio: "National Commission for Indian System of Medicine standards auditor.",
  },
  {
    email: "demo.admin3@ayush-demo.in",
    role: "admin",
    fullName: "Placement & Industry Bridge Manager",
    bio: "National placement coordinator for AYUSH industry-academia collaboration.",
  },
  {
    email: "demo.admin4@ayush-demo.in",
    role: "admin",
    fullName: "Assessment Quality Auditor",
    bio: "Independent psychometrician and clinical assessment benchmark auditor.",
  },
  {
    email: "demo.admin5@ayush-demo.in",
    role: "admin",
    fullName: "Security & Compliance Officer",
    bio: "Information security, privacy compliance, and RLS integrity supervisor.",
  },
];

async function provisionDemoAuth() {
  console.log("==================================================");
  console.log("AYUSH SkillBridge — Deterministic Demo Auth Provisioning");
  console.log("Endpoint:", url);
  console.log("Total Target Accounts: 25 (5 Students, 5 Industry, 5 Faculty, 5 Institution, 5 Admin)");
  console.log("==================================================\n");

  const supabase = createClient(url, publishableKey);
  const results = [];

  for (const account of DEMO_ACCOUNTS) {
    let action = "REUSED";
    let authUser = null;
    let authSession = null;

    // 1. Check existing Auth login
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: account.email,
      password: DEFAULT_PASSWORD,
    });

    if (signInError) {
      // 2. Create Auth user via server-side signUp
      action = "CREATED";
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: account.email,
        password: DEFAULT_PASSWORD,
        options: {
          data: {
            full_name: account.fullName,
            role: account.role,
          },
        },
      });

      if (signUpError) {
        console.error(`[FAIL] ${account.email} SignUp Error: ${signUpError.message}`);
        results.push({ email: account.email, status: "ERROR", error: signUpError.message });
        continue;
      }

      // Retry sign in to establish verified session
      const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({
        email: account.email,
        password: DEFAULT_PASSWORD,
      });

      if (retryError) {
        console.error(`[FAIL] ${account.email} Post-signup Sign-in Error: ${retryError.message}`);
        results.push({ email: account.email, status: "ERROR", error: retryError.message });
        continue;
      }

      authUser = retryData.user;
      authSession = retryData.session;
    } else {
      authUser = signInData.user;
      authSession = signInData.session;
    }

    // 3. Authenticate as the user to synchronize profile & academic profile
    const authClient = createClient(url, publishableKey, {
      global: {
        headers: {
          Authorization: `Bearer ${authSession.access_token}`,
        },
      },
    });

    // Check / Upsert profile
    let { data: profile } = await authClient
      .from("profiles")
      .select("id, auth_user_id, role, full_name")
      .eq("auth_user_id", authUser.id)
      .maybeSingle();

    if (!profile) {
      const { data: newProfile, error: profErr } = await authClient
        .from("profiles")
        .upsert(
          {
            auth_user_id: authUser.id,
            full_name: account.fullName,
            role: account.role,
            bio: account.bio,
            is_active: true,
          },
          { onConflict: "auth_user_id" }
        )
        .select("id, auth_user_id, role, full_name")
        .single();

      if (profErr) {
        console.error(`[FAIL] ${account.email} Profile Sync Error: ${profErr.message}`);
      } else {
        profile = newProfile;
      }
    }

    // Upsert Student Academic Profile if applicable
    if (account.academic && profile) {
      await authClient.from("student_academic_profiles").upsert(
        {
          profile_id: profile.id,
          degree: account.academic.degree,
          program: account.academic.program,
          cgpa: account.academic.cgpa,
          graduation_year: account.academic.graduation_year,
          verification_status: account.academic.verification_status,
        },
        { onConflict: "profile_id" }
      );
    }

    const profileId = profile?.id || "N/A";
    console.log(
      `[OK] ${account.email.padEnd(34)} | Auth User: ${authUser.id} | Profile: ${profileId} | Role: ${account.role.padEnd(11)} | Action: ${action}`
    );

    results.push({
      email: account.email,
      authUserId: authUser.id,
      profileId: profileId,
      role: account.role,
      action,
      status: "SUCCESS",
    });
  }

  const successCount = results.filter((r) => r.status === "SUCCESS").length;
  console.log("\n==================================================");
  console.log(`PROVISIONING SUMMARY: ${successCount}/25 demo users ready`);
  console.log("==================================================");

  return results;
}

provisionDemoAuth().catch(console.error);

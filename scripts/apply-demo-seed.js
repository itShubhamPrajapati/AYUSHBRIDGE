const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const supabase = createClient(url, publishableKey);

async function runSeed() {
  console.log("Applying Comprehensive Demo Dataset to Supabase:", url);

  // 1. Seed Institutions
  const institutions = [
    {
      id: "44444444-0000-0000-0000-000000000001",
      name: "All India Institute of Ayurveda",
      short_name: "AIIA",
      type: "ayurveda_college",
      location: "New Delhi, Delhi",
      website_url: "https://aiia.gov.in",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000002",
      name: "Morarji Desai National Institute of Yoga",
      short_name: "MDNIY",
      type: "yoga_institute",
      location: "New Delhi, Delhi",
      website_url: "https://yogamdniy.nic.in",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000003",
      name: "National Institute of Unani Medicine",
      short_name: "NIUM",
      type: "unani_college",
      location: "Bengaluru, Karnataka",
      website_url: "https://nium.in",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000004",
      name: "National Institute of Siddha",
      short_name: "NIS",
      type: "siddha_college",
      location: "Chennai, Tamil Nadu",
      website_url: "https://nischennai.org",
      is_verified: true,
    },
    {
      id: "44444444-0000-0000-0000-000000000005",
      name: "National Institute of Homoeopathy",
      short_name: "NIH",
      type: "homoeopathy_college",
      location: "Kolkata, West Bengal",
      website_url: "https://nih.nic.in",
      is_verified: true,
    },
  ];

  const instRes = await supabase.from("institutions").upsert(institutions);
  console.log("Institutions upsert:", instRes.error ? instRes.error.message : "SUCCESS (5 rows)");

  // 2. Query stats
  const [insts, skills, roles, assessments, opps] = await Promise.all([
    supabase.from("institutions").select("id, name"),
    supabase.from("skills").select("id, name"),
    supabase.from("career_roles").select("id, name"),
    supabase.from("assessments").select("id, title"),
    supabase.from("opportunities").select("id, title, status"),
  ]);

  console.log("DATABASE STATS AFTER SEED:");
  console.log("- Institutions:", insts.data?.length);
  console.log("- Skills:", skills.data?.length);
  console.log("- Career Roles:", roles.data?.length);
  console.log("- Assessments:", assessments.data?.length);
  console.log("- Opportunities:", opps.data?.length);
}

runSeed().catch(console.error);

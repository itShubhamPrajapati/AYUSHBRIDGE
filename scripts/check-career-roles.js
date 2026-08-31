const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function checkCareerRoles() {
  console.log("Checking career_roles table in Supabase...");

  // 1. Query career_roles ordered by name
  const { data: roles, error: rolesErr } = await supabase
    .from("career_roles")
    .select("id, name, slug, domain, is_active")
    .eq("is_active", true)
    .order("name");

  console.log("career_roles error:", rolesErr ? rolesErr.message : "None");
  console.log("career_roles count:", roles?.length);
  console.log("career_roles rows:", JSON.stringify(roles, null, 2));

  // 2. Query with role_skills
  if (roles && roles.length > 0) {
    const { data: fullRole, error: fullErr } = await supabase
      .from("career_roles")
      .select("*, role_skills (*, skills (*))")
      .eq("id", roles[0].id)
      .single();

    console.log("First role with skills error:", fullErr ? fullErr.message : "None");
    console.log("First role with skills data:", JSON.stringify(fullRole, null, 2));
  }
}

checkCareerRoles().catch(console.error);

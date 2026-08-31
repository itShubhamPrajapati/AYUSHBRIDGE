const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const supabase = createClient(url, publishableKey);

async function checkAppTable() {
  const res = await supabase.from("student_applications").select("id").limit(1);
  console.log("student_applications query response:", res);
  const appRes = await supabase.from("applications").select("id").limit(1);
  console.log("applications query response:", appRes);
}

checkAppTable().catch(console.error);

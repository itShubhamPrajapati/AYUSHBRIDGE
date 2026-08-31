const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "dummy_service_role_token_for_local_dev_only";

const adminClient = createClient(url, serviceKey);

async function testServiceKey() {
  console.log("Testing serviceKey...");
  const res = await adminClient.from("career_roles").select("id, name");
  console.log("Service key query result:", res.error ? res.error.message : res.data);
}

testServiceKey().catch(console.error);

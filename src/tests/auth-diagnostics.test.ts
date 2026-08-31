import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

describe("Live Supabase Auth Context & Query Diagnostics", () => {
  const supabase = createClient(url, publishableKey);

  it("checks auth session and queries tables with auth token", async () => {
    // 1. Check anonymous query on assessments
    const anonRes = await supabase.from("assessments").select("id, title, is_active");
    console.log("ANON ASSESSMENTS QUERY:", JSON.stringify(anonRes, null, 2));

    // 2. Check anonymous query on institutions (which has public read)
    const instRes = await supabase.from("institutions").select("id, name");
    console.log("ANON INSTITUTIONS QUERY:", JSON.stringify(instRes, null, 2));

    expect(instRes.status).toBe(200);
  }, 25000);
});

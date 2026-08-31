import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const key =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

describe("Live Supabase Database Audit", () => {
  const supabase = createClient(url, key);

  it("queries institutions table", async () => {
    const res = await supabase.from("institutions").select("id, name, type").limit(3);
    console.log("ACTUAL DB RESULT [institutions]:", JSON.stringify(res, null, 2));
    expect(res).toBeDefined();
  }, 25000);

  it("queries skills table", async () => {
    const res = await supabase.from("skills").select("id, name, skill_type").limit(3);
    console.log("ACTUAL DB RESULT [skills]:", JSON.stringify(res, null, 2));
    expect(res).toBeDefined();
  }, 25000);

  it("queries career_roles table", async () => {
    const res = await supabase.from("career_roles").select("id, name, domain").limit(3);
    console.log("ACTUAL DB RESULT [career_roles]:", JSON.stringify(res, null, 2));
    expect(res).toBeDefined();
  }, 25000);

  it("queries assessments table", async () => {
    const res = await supabase.from("assessments").select("id, title, is_active").limit(4);
    console.log("ACTUAL DB RESULT [assessments]:", JSON.stringify(res, null, 2));
    expect(res).toBeDefined();
  }, 25000);

  it("queries opportunities table", async () => {
    const res = await supabase.from("opportunities").select("id, title, opportunity_type, status").limit(3);
    console.log("ACTUAL DB RESULT [opportunities]:", JSON.stringify(res, null, 2));
    expect(res).toBeDefined();
  }, 25000);
});

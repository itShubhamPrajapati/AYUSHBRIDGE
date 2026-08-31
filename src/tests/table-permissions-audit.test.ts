import { describe, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

describe("Exhaustive Remote Table Permissions Check", () => {
  const supabase = createClient(url, key);

  const tables = [
    "institutions",
    "departments",
    "profiles",
    "skill_categories",
    "skills",
    "career_roles",
    "role_skills",
    "student_skills",
    "skill_evidence",
    "skill_snapshots",
    "assessments",
    "assessment_questions",
    "student_assessment_questions",
    "assessment_attempts",
    "assessment_answers",
    "opportunities",
    "opportunity_skills",
  ];

  it("checks permissions for all tables", async () => {
    await Promise.all(
      tables.map(async (table) => {
        const res = await supabase.from(table).select("*").limit(1);
        console.log(`TABLE [${table}]: status=${res.status}, error=${res.error ? res.error.message : "NONE"}`);
      })
    );
  }, 15000);
});

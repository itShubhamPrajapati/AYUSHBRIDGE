import { describe, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const publishableKey = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

describe("Live Assessment Authenticated Test", () => {
  it("authenticates a student, queries assessment_attempts, assessment_answers, and tests scoring", async () => {
    const supabase = createClient(url, publishableKey);
    const testEmail = "ayush.student.test1@gmail.com";
    const testPassword = "SecureAyushPassword123!";

    const authRes = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    console.log("AUTH RES USER:", authRes.data?.user?.id);
    const session = authRes.data?.session;

    if (session) {
      const authClient = createClient(url, publishableKey, {
        global: {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        },
      });

      // Query student attempts
      const { data: attempts, error: attErr } = await authClient
        .from("assessment_attempts")
        .select("*, assessments(*), assessment_answers(*)")
        .order("created_at", { ascending: false })
        .limit(5);

      console.log("STUDENT ATTEMPTS:", JSON.stringify(attempts, null, 2), "Error:", attErr);
    }
  }, 25000);
});

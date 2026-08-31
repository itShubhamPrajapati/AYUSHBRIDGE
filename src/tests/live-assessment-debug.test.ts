import { describe, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { CANONICAL_QUESTIONS } from "@/lib/assessment/canonical-data";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bxqjagfcostfbglwtmgw.supabase.co";
const key =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";

const supabase = createClient(url, key);

describe("Live Assessment Forensic Debugging", () => {
  it("inspects assessments, questions, attempts and answers", async () => {
    console.log("=== 1. FETCHING ASSESSMENTS ===");
    const { data: assessments, error: aErr } = await supabase
      .from("assessments")
      .select("id, title, is_active");
    console.log("Assessments:", JSON.stringify(assessments, null, 2), "Error:", aErr);

    console.log("\n=== 2. FETCHING QUESTIONS VIA STUDENT_ASSESSMENT_QUESTIONS VIEW ===");
    const { data: questions, error: qErr } = await supabase
      .from("student_assessment_questions")
      .select("id, assessment_id, question_text, options, points");
    console.log("Questions count:", questions?.length, "Error:", qErr);
    if (questions && questions.length > 0) {
      console.log("Sample question 1 from DB view:", JSON.stringify(questions[0], null, 2));
      console.log("Sample question 2 from DB view:", JSON.stringify(questions[1], null, 2));
    }

    console.log("\n=== 3. FETCHING RAW ASSESSMENT QUESTIONS ===");
    const { data: rawQuestions, error: rawErr } = await supabase
      .from("assessment_questions")
      .select("id, assessment_id, question_text, options, correct_answer, points");
    console.log("Raw questions query count:", rawQuestions?.length, "Error:", rawErr);
    if (rawQuestions && rawQuestions.length > 0) {
      console.log("Raw question 1:", JSON.stringify(rawQuestions[0], null, 2));
    }

    console.log("\n=== 4. CANONICAL QUESTIONS ===");
    console.log("Canonical question count:", CANONICAL_QUESTIONS.length);
    console.log("Canonical question 1:", JSON.stringify(CANONICAL_QUESTIONS[0], null, 2));

    console.log("\n=== 5. FETCHING RECENT ATTEMPTS ===");
    const { data: attempts, error: attErr } = await supabase
      .from("assessment_attempts")
      .select("id, assessment_id, student_id, status, score, max_score, percentage, submitted_at")
      .order("created_at", { ascending: false })
      .limit(5);
    console.log("Latest Attempts:", JSON.stringify(attempts, null, 2), "Error:", attErr);

    if (attempts && attempts.length > 0 && attempts[0]) {
      const latestAttemptId = attempts[0].id;
      console.log(`\n=== 6. FETCHING ANSWERS FOR ATTEMPT ${latestAttemptId} ===`);
      const { data: answers, error: ansErr } = await supabase
        .from("assessment_answers")
        .select("id, attempt_id, question_id, answer_value, is_correct, points_awarded")
        .eq("attempt_id", latestAttemptId);
      console.log("Answers:", JSON.stringify(answers, null, 2), "Error:", ansErr);
    }
  }, 25000);
});

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log("=== 1. FETCHING ASSESSMENTS ===");
  const { data: assessments, error: aErr } = await supabase
    .from("assessments")
    .select("id, title, is_active");
  console.log("Assessments:", assessments, "Error:", aErr);

  console.log("\n=== 2. FETCHING QUESTIONS VIA STUDENT_ASSESSMENT_QUESTIONS VIEW ===");
  const { data: questions, error: qErr } = await supabase
    .from("student_assessment_questions")
    .select("id, assessment_id, question_text, options");
  console.log("Questions count:", questions?.length, "Error:", qErr);
  if (questions && questions.length > 0) {
    console.log("Sample question 1:", JSON.stringify(questions[0], null, 2));
    console.log("Sample question 2:", JSON.stringify(questions[1], null, 2));
  }

  console.log("\n=== 3. FETCHING LATEST ATTEMPTS ===");
  const { data: attempts, error: attErr } = await supabase
    .from("assessment_attempts")
    .select("id, assessment_id, student_id, status, score, max_score, percentage, submitted_at")
    .order("created_at", { ascending: false })
    .limit(5);
  console.log("Latest Attempts:", JSON.stringify(attempts, null, 2), "Error:", attErr);

  if (attempts && attempts.length > 0) {
    const latestAttemptId = attempts[0].id;
    console.log(`\n=== 4. FETCHING ANSWERS FOR ATTEMPT ${latestAttemptId} ===`);
    const { data: answers, error: ansErr } = await supabase
      .from("assessment_answers")
      .select("id, attempt_id, question_id, answer_value, is_correct, points_awarded")
      .eq("attempt_id", latestAttemptId);
    console.log("Answers:", JSON.stringify(answers, null, 2), "Error:", ansErr);
  }
}

main().catch(console.error);

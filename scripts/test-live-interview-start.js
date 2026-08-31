const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testStart() {
  const { data: authData, error: loginErr } = await supabase.auth.signInWithPassword({
    email: "demo.student1@ayush-demo.in",
    password: "Demo@12345",
  });

  if (loginErr) {
    console.error("Login failed:", loginErr.message);
    return;
  }

  console.log("Logged in as:", authData.user.email, "User ID:", authData.user.id);

  // Call the live Groq API endpoint to test generation
  const groqApiKey = process.env.GROQ_API_KEY || "gsk_placeholder_test_key";
  const groqModel = "openai/gpt-oss-120b";

  console.log("Testing Groq API generation with key:", groqApiKey.slice(0, 10) + "...");
  const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${groqApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: groqModel,
      messages: [
        {
          role: "system",
          content: "You are an expert AYUSH interviewer. Return valid JSON only with fields 'question' and 'purpose'.",
        },
        {
          role: "user",
          content: "Generate a technical question for Clinical Research & Trials Intern on Panchakarma protocol administration.",
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500,
    }),
  });

  console.log("Groq API status:", groqRes.status);
  const groqData = await groqRes.json();
  console.log("Groq API response content:", groqData.choices?.[0]?.message?.content);
}

testStart().catch(console.error);

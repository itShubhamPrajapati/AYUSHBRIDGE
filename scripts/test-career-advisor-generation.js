// Test GroqProvider directly with the buildQuestionPrompt format
const groqApiKey = process.env.GROQ_API_KEY || "gsk_placeholder_test_key";
const groqModel = "openai/gpt-oss-120b";

async function testGroqDirect() {
  console.log("Testing Groq question generation...");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
          content: "You are an AI interviewer for AYUSH SkillBridge. Return a JSON object with 'question' and 'purpose' strings only.",
        },
        {
          role: "user",
          content: "Target Role: Clinical Research & Trials Intern (AYUSH Research)\nCategory: Technical\nCompetency: Panchakarma Protocol Administration\nGenerate question #1.",
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500,
    }),
  });

  console.log("Groq status:", res.status);
  const data = await res.json();
  console.log("Groq generation output:", JSON.stringify(data.choices?.[0]?.message?.content, null, 2));
}

testGroqDirect().catch(console.error);

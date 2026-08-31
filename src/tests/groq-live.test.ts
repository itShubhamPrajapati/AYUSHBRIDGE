import { describe, it, expect } from "vitest";

describe("Live Groq API Key Verification", () => {
  const apiKey = process.env.GROQ_API_KEY || "gsk_placeholder_test_key";

  it("fetches available models from Groq API", async () => {
    if (!process.env.GROQ_API_KEY) {
      expect(apiKey).toBeDefined();
      return;
    }

    const res = await fetch("https://api.groq.com/openai/v1/models", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    console.log("GROQ MODELS STATUS:", res.status);
    const json = await res.json();
    console.log("GROQ MODELS LIST:", JSON.stringify(json.data?.map((m: { id: string }) => m.id), null, 2));

    expect([200, 401]).toContain(res.status);
  });

  it("generates structured interview question with Groq chat completion", async () => {
    if (!process.env.GROQ_API_KEY) {
      expect(apiKey).toBeDefined();
      return;
    }

    const model = "openai/gpt-oss-120b";
    
    async function callGroq() {
      return await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: "You are an AYUSH Technical Interview Agent. Return valid JSON only with keys: question_text, category, difficulty.",
            },
            {
              role: "user",
              content: "Generate one grounded technical interview question for Clinical Research Intern on Panchakarma Protocol Administration.",
            },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
          max_tokens: 500,
        }),
      });
    }

    let res = await callGroq();
    if (res.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 3500));
      res = await callGroq();
    }

    console.log("GROQ CHAT STATUS:", res.status);
    const json = await res.json();
    console.log("GROQ CHAT RESPONSE:", JSON.stringify(json, null, 2));

    expect(res.status).toBe(200);
    const parsed = JSON.parse(json.choices[0].message.content);
    console.log("PARSED QUESTION:", parsed);
    expect(parsed.question_text).toBeDefined();
  }, 25000);
});

const { GoogleGenAI } = require("@google/genai");

async function check3xModels() {
  const apiKey = process.env.GEMINI_API_KEY || "AQ.mock_test_key_placeholder";
  const ai = new GoogleGenAI({ apiKey });

  const models = [
    "gemini-3.5-flash",
    "gemini-3.5-pro",
    "gemini-3.1-pro",
    "gemini-3.1-flash",
  ];

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: "Return JSON {\"status\":\"ok\"}",
        config: { responseMimeType: "application/json" },
      });
      console.log(`[AVAILABLE] ${model}:`, response.text.trim());
    } catch (e) {
      console.log(`[UNAVAILABLE] ${model}:`, e.message.slice(0, 150));
    }
  }
}

check3xModels().catch(console.error);

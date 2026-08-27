import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey:process.env.GEMINI_API_KEY,
});

export async function improveText(text) {
  try {
    const prompt = `
You are an AI writing assistant.

Improve the following message.

Rules:
- Keep the original meaning.
- Make it sound natural and human.
- Fix grammar and spelling.
- Do not add unnecessary information.
- Return only the improved message.
- Do not add explanations or quotes.

Message:
"${text}"
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);

    throw new Error("Failed to improve text");
  }
}
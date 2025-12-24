import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePhysics = async (question: string, contextCode: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
You are a senior physicist and AI researcher specializing in Neural Operators (FNO, DeepONet).
The user has provided Python code that trains an FNO model to solve the 2D Heat Equation.

Here is the user's code context:
\`\`\`python
${contextCode}
\`\`\`

Answer the user's question. If the user asks about the model, explain how the Spectral Convolution works in this specific code.
Keep the answer concise, scientific, and formatted with Markdown.

User Question: ${question}
`,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating analysis. Please check your API key.";
  }
};

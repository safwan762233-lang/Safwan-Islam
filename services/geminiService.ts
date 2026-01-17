
import { GoogleGenAI } from "@google/genai";

export const generateAICaption = async (prompt: string): Promise<string> => {
  try {
    // Fix: Using named parameter and direct process.env.API_KEY as per GenAI rules.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, trendy, and engaging Instagram caption for this description: ${prompt}. Include a few relevant emojis and hashtags.`,
    });
    
    // Fix: Accessed .text property directly (not as a function call) for the generated content.
    return response.text || "No caption generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating AI caption.";
  }
};

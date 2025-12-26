import { GoogleGenAI, Type } from "@google/genai";
import { AIGeneratedMetadata } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMediaMetadata = async (title: string): Promise<AIGeneratedMetadata | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate creative metadata for a fictional or real movie/show titled "${title}". Return a JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: {
              type: Type.STRING,
              description: "A 2-sentence engaging synopsis.",
            },
            genres: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 2-3 genres.",
            },
            rating: {
              type: Type.NUMBER,
              description: "A critic rating from 1.0 to 10.0.",
            },
            tagline: {
              type: Type.STRING,
              description: "A catchy short tagline.",
            }
          },
          required: ["description", "genres", "rating", "tagline"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AIGeneratedMetadata;
    }
    return null;
  } catch (error) {
    console.error("Failed to generate metadata with Gemini:", error);
    // Fallback in case of error (e.g., API key missing)
    return {
      description: "A mysterious title that defies explanation. Watch to find out more.",
      genres: ["Unknown", "Indie"],
      rating: 7.5,
      tagline: "Discover the unexpected."
    };
  }
};
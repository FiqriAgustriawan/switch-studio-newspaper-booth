import { GoogleGenAI, Type } from "@google/genai";
import { NewspaperData } from "../types";

// Helper to get the AI client with the current key
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not selected. Please select a key first.");
  }
  return new GoogleGenAI({ apiKey });
};

export const getKeySnippet = () => {
  const key = process.env.API_KEY;
  if (!key) return "None";
  if (key.length <= 4) return "****";
  return "..." + key.slice(-4);
};

export const generateNewspaperContent = async (
  mainImageBase64: string,
  secondImageBase64: string,
  tone: string = "vintage/retro"
): Promise<NewspaperData> => {
  const ai = getAiClient();

  try {
    const prompt = `Analyze these TWO images for a newspaper front page. 
    Image 1 is the MAIN cover photo. Image 2 is a SECONDARY photo (likely a detail or related scene).
    
    The newspaper style/tone is: ${tone}.
    
    Return a JSON object with:
    - headline: A short, punchy headline (max 8 words).
    - subheadline: A supporting tagline.
    - location: A city name relevant to the style (e.g., Bandung, Makassar, London).
    - date: A date appropriate for the style (e.g., "Monday, 12th July 1920").
    - article: A LONG, DETAILED news story (at least 150-200 words) connecting the two photos. It MUST be long enough to fill a newspaper column without whitespace.
    - mainCaption: A caption for the first main image.
    - secondCaption: A caption for the second smaller image.
    - volume: A string like "Vol.02, NO. 5".`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: mainImageBase64 } },
          { inlineData: { mimeType: 'image/jpeg', data: secondImageBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            subheadline: { type: Type.STRING },
            location: { type: Type.STRING },
            date: { type: Type.STRING },
            article: { type: Type.STRING },
            mainCaption: { type: Type.STRING },
            secondCaption: { type: Type.STRING },
            volume: { type: Type.STRING },
          },
          required: ["headline", "subheadline", "location", "date", "article", "mainCaption", "secondCaption", "volume"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from service");
    
    return JSON.parse(text) as NewspaperData;

  } catch (error: any) {
    console.error("Newspaper Generation Error:", error);
    throw error;
  }
};

export const checkApiKey = async (): Promise<boolean> => {
  if (process.env.API_KEY) return true;
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptSelectApiKey = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    return await (window as any).aistudio.openSelectKey();
  }
  return false;
};
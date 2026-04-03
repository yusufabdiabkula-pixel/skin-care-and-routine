import { GoogleGenAI, Type } from "@google/genai";
import { AssessmentData, SkincareRoutine } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeSkin(data: AssessmentData): Promise<SkincareRoutine> {
  const prompt = `
    Analyze the following skin assessment data and provide a personalized skincare routine.
    Skin Type: ${data.skinType}
    Primary Concerns: ${data.concerns.join(", ")}
    Environment: ${data.environment}
    Daily Water Intake: ${data.waterIntake}

    If an image is provided, also consider the visual information for the analysis.
    
    Provide the response in JSON format matching the SkincareRoutine interface.
    Include:
    - skinScore (0-100)
    - detectedIssues (array of strings)
    - morning (array of SkincareStep: { name, product, description })
    - evening (array of SkincareStep: { name, product, description })
    - ingredients (array of recommended ingredients)
    - products (array of 3-4 specific product recommendations: { name, brand, description })
    - healthTips (array of lifestyle tips)
  `;

  const contents: any[] = [{ text: prompt }];
  if (data.image) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: data.image.split(",")[1],
      },
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: contents },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skinScore: { type: Type.NUMBER },
          detectedIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
          morning: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                product: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "product", "description"],
            },
          },
          evening: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                product: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "product", "description"],
            },
          },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          products: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                brand: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "brand", "description"],
            },
          },
          healthTips: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["skinScore", "detectedIssues", "morning", "evening", "ingredients", "products", "healthTips"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

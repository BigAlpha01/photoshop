import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates or edits an image based on a source image and a text prompt.
 * Uses gemini-2.5-flash-image (Nano Banana) as requested.
 */
export const generateHeadshot = async (
  imageBase64: string, 
  prompt: string
): Promise<string> => {
  try {
    // Ensure the base64 string is clean (remove data:image/...;base64, prefix if present)
    const cleanBase64 = imageBase64.split(',')[1] || imageBase64;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/jpeg', // Assuming JPEG/PNG input, API handles standard types well
            },
          },
        ],
      },
      // Config for image generation aspect ratio if needed, though usually it mimics input or follows prompt
      // We rely on the model's default behavior for editing which preserves structure
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) {
      throw new Error("No content generated");
    }

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

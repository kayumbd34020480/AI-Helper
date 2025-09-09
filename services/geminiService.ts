import { GoogleGenAI, Type } from "@google/genai";
import { LanguageOption } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getLanguageInstruction = (language: LanguageOption): string => {
  switch (language) {
    case LanguageOption.English:
      return "Write like a native English speaker. Focus on clarity, natural keyword integration, and an engaging tone.";
    case LanguageOption.Bengali:
      return "Write in Bengali like a native speaker. Focus on a clear headline, structured paragraphs, and natural keyword use.";
    case LanguageOption.Mixed:
      return "Write in a natural mix of Bengali and English (Benglish), as used in modern conversation. Make it SEO-friendly for an audience searching with Benglish terms.";
    default:
      return "Write in English.";
  }
}

export const generateSeoArticle = async (
  text: string,
  language: LanguageOption,
  includeImage: boolean
): Promise<{ article: string; imageUrl: string | null }> => {
  if (!text.trim()) {
    throw new Error("Input text cannot be empty.");
  }
  
  try {
    const languageInstruction = getLanguageInstruction(language);
    
    // Define the schema for the JSON response
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        article: {
          type: Type.STRING,
          description: "The beautifully formatted, SEO-friendly article written in Markdown."
        },
        imagePrompt: {
          type: Type.STRING,
          description: "A short, descriptive prompt in English for an AI image generator, capturing the article's main theme."
        }
      },
      required: ['article', 'imagePrompt']
    };

    // One prompt to get both article and image prompt
    const articlePrompt = `
      Your task is to take the original text provided and perform two actions:
      1. Rewrite it as a highly SEO-friendly, human-written article.
      2. Create a compelling, short, and descriptive prompt in English for an AI image generator that visually represents the article's core theme.

      **Formatting Rules for the Article:**
      - Use Markdown for beautiful formatting (e.g., ## for headings, ** for bold, * for bullet points).
      - Incorporate relevant emojis to make the content engaging.
      - Structure the output with a captivating headline, clear subheadings, and well-organized paragraphs.
      
      **Language and Tone for the Article:**
      - ${languageInstruction}

      Return ONLY a single valid JSON object matching the specified schema.

      **Original Text to Process:**
      "${text}"
    `;

    // Step 1: Generate article and image prompt in one call
    const contentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: articlePrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const responseObject = JSON.parse(contentResponse.text);
    const { article, imagePrompt } = responseObject;

    let imageUrl: string | null = null;
    if (includeImage && imagePrompt) {
      try {
        // Step 2: Generate the image
        const imageResponse = await ai.models.generateImages({
          model: 'imagen-4.0-generate-001',
          prompt: imagePrompt,
          config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '16:9',
          },
        });

        if (imageResponse.generatedImages && imageResponse.generatedImages.length > 0) {
          const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
          imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        }
      } catch (imageError) {
        // If image generation fails (e.g., rate limit), log it but don't stop the process.
        // The user will still get their article. This is a graceful fallback.
        console.error("Could not generate image, but continuing with article:", imageError);
        // imageUrl remains null, and the function will proceed.
      }
    }
    
    return { article, imageUrl };
  } catch (error) {
    console.error("Error generating content:", error);
    if (error instanceof Error) {
        // Re-throw the original error to be handled by the UI
        throw error;
    }
    throw new Error("An unknown error occurred while generating the article.");
  }
};
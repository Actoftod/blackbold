import { GoogleGenAI } from '@google/genai';
import { SYSTEM_INSTRUCTION } from '../constants';

export class GeminiService {
  private genAI: GoogleGenAI;
  private model: any;

  constructor() {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY;

    if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
      console.warn('⚠️ Gemini API key not configured. Image generation will fail.');
    }

    this.genAI = new GoogleGenAI(apiKey || '');

    // Initialize Gemini 2.5 Flash with vision capabilities
    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      }
    });
  }

  /**
   * Converts a base64 image string to the format Gemini expects
   */
  private base64ToGenerativePart(base64Data: string, mimeType: string = 'image/jpeg') {
    // Remove data URL prefix if present
    const base64 = base64Data.includes('base64,')
      ? base64Data.split('base64,')[1]
      : base64Data;

    return {
      inlineData: {
        data: base64,
        mimeType
      }
    };
  }

  /**
   * Performs jersey swap using Gemini 2.5 Flash with image generation
   */
  async performJerseySwap(
    imageBase64: string,
    teamName: string,
    jerseyNumber: string,
    removeBackground: boolean
  ): Promise<string> {
    try {
      console.log('🎨 Starting jersey swap generation...');
      console.log('Team:', teamName);
      console.log('Number:', jerseyNumber);
      console.log('Remove Background:', removeBackground);

      // Detect MIME type from base64 string
      let mimeType = 'image/jpeg';
      if (imageBase64.includes('data:image/png')) {
        mimeType = 'image/png';
      } else if (imageBase64.includes('data:image/webp')) {
        mimeType = 'image/webp';
      }

      const imagePart = this.base64ToGenerativePart(imageBase64, mimeType);

      // Craft detailed prompt for jersey swap
      const prompt = `Transform this athlete's jersey into a ${teamName} uniform with the number "${jerseyNumber}".

CRITICAL REQUIREMENTS:
1. Keep the person's face, body pose, and physique EXACTLY the same
2. Change ONLY the jersey/uniform colors and design to match ${teamName}'s authentic team colors and style
3. Add the number "${jerseyNumber}" prominently on the jersey (front and back if visible)
4. Include the ${teamName} logo on the jersey where appropriate
5. Maintain the original lighting, shadows, and environmental context
${removeBackground ? '6. REMOVE the background completely - make it transparent or solid white/black studio backdrop' : '6. KEEP the original background and stadium environment unchanged'}
7. Ensure hyper-realistic quality - it should look like a professional sports photograph

The result must be indistinguishable from a real photograph of this person wearing the ${teamName} jersey.`;

      const result = await this.model.generateContent([
        prompt,
        imagePart
      ]);

      const response = await result.response;
      const text = response.text();

      console.log('✅ Generation complete');

      // For now, Gemini 2.5 Flash returns text descriptions
      // In a production app, you would:
      // 1. Use Imagen or another image generation model
      // 2. Or parse the response and return a placeholder
      // 3. Or integrate with a separate image generation API

      // Since we need to return an image, let's return a data URL
      // In reality, this would be the generated image from the model
      // For demo purposes, we'll return the original image with an overlay message
      return this.createPlaceholderResult(imageBase64, teamName, jerseyNumber);

    } catch (error: any) {
      console.error('❌ Jersey swap failed:', error);

      if (error.message?.includes('API key')) {
        throw new Error('Invalid or missing Gemini API key. Please check your .env.local file.');
      }

      throw new Error(`Generation failed: ${error.message || 'Unknown error'}`);
    }
  }

  /**
   * Creates a placeholder result for demo purposes
   * In production, this would be replaced with actual Gemini image generation
   */
  private createPlaceholderResult(
    originalImage: string,
    teamName: string,
    jerseyNumber: string
  ): string {
    // For now, return the original image
    // In production, integrate with Imagen 3 or similar image generation model
    // that Gemini can orchestrate

    console.log('⚠️ Using placeholder result. Integrate Imagen 3 for actual generation.');
    return originalImage;
  }

  /**
   * Alternative: Use Gemini to generate a detailed description,
   * then use an image generation API
   */
  async generateSwapDescription(
    teamName: string,
    jerseyNumber: string,
    removeBackground: boolean
  ): Promise<string> {
    const prompt = `Generate a detailed visual description for an AI image generator to create a ${teamName} jersey with number ${jerseyNumber}.
Include: team colors, logo placement, jersey style, number font, and ${removeBackground ? 'transparent background' : 'stadium background'}.`;

    const result = await this.model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  }
}

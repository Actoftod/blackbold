import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'imagen-3.0-generate-002';

export class GeminiService {
  private client: GoogleGenAI | null;
  private apiKey?: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY ?? import.meta.env.GEMINI_API_KEY;
    this.client = this.apiKey ? new GoogleGenAI({ apiKey: this.apiKey }) : null;
  }

  async performJerseySwap(
    imageDataUrl: string,
    teamName: string,
    jerseyNumber: string,
    removeBackground: boolean
  ): Promise<string> {
    if (!this.client) {
      console.warn('Gemini API key missing; returning original image.');
      return imageDataUrl;
    }

    const prompt = this.buildPrompt(teamName, jerseyNumber, removeBackground);
    const response = await this.client.models.generateImages({
      model: DEFAULT_MODEL,
      prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
        enhancePrompt: true,
      },
    });

    const generatedImage = response.generatedImages?.[0]?.image;
    if (!generatedImage?.imageBytes) {
      console.warn('Gemini response did not include an image; returning original image.');
      return imageDataUrl;
    }

    const mimeType = generatedImage.mimeType ?? 'image/png';
    return `data:${mimeType};base64,${generatedImage.imageBytes}`;
  }

  private buildPrompt(teamName: string, jerseyNumber: string, removeBackground: boolean) {
    const backgroundInstruction = removeBackground
      ? 'with a transparent background'
      : 'with a cinematic stadium background';

    return [
      'Create a photorealistic portrait of a professional athlete.',
      `They are wearing a ${teamName} jersey with the number ${jerseyNumber}.`,
      'Lighting is crisp and high-contrast with premium sports photography styling.',
      `Center-framed, sharp focus, ${backgroundInstruction}.`,
    ].join(' ');
  }
}

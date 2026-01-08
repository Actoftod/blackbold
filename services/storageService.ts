import { ASSET_PATHS } from '../constants';

type AssetCategory = keyof typeof ASSET_PATHS;

export class StorageService {
  private uploadQueue: Map<string, string>;
  private isProduction: boolean;

  constructor() {
    this.uploadQueue = new Map();
    this.isProduction = import.meta.env.PROD || false;
  }

  /**
   * Uploads an asset to Google Cloud Storage (or stores locally in dev)
   * @param base64Data - The base64 encoded image data
   * @param category - The asset category (UPLOADS, SWAPS, etc.)
   * @param fileName - The desired file name
   * @returns The public URL of the uploaded asset
   */
  async uploadAsset(
    base64Data: string,
    category: AssetCategory,
    fileName: string
  ): Promise<string> {
    try {
      console.log(`📤 Uploading ${fileName} to ${category}...`);

      if (!this.isProduction) {
        // In development, store in memory and return the base64 data URL
        const key = `${category}/${fileName}`;
        this.uploadQueue.set(key, base64Data);
        console.log(`✅ Stored locally: ${key}`);
        return base64Data;
      }

      // In production, upload to Google Cloud Storage
      return await this.uploadToGCS(base64Data, category, fileName);

    } catch (error) {
      console.error('❌ Upload failed:', error);
      // Fallback to returning the base64 data
      return base64Data;
    }
  }

  /**
   * Uploads to Google Cloud Storage
   * This is a placeholder for actual GCS integration
   */
  private async uploadToGCS(
    base64Data: string,
    category: AssetCategory,
    fileName: string
  ): Promise<string> {
    // In a real implementation, this would:
    // 1. Convert base64 to Blob
    // 2. Use Google Cloud Storage API to upload
    // 3. Set appropriate permissions (public-read)
    // 4. Return the public URL

    // For now, return a constructed URL
    const bucketUrl = ASSET_PATHS[category];
    const publicUrl = `${bucketUrl}/${fileName}`;

    console.log(`🚀 Would upload to GCS: ${publicUrl}`);

    // Since we don't have actual GCS credentials in this demo,
    // return the base64 data URL
    return base64Data;
  }

  /**
   * Retrieves an asset from storage
   * @param category - The asset category
   * @param fileName - The file name
   * @returns The asset URL or base64 data
   */
  async getAsset(category: AssetCategory, fileName: string): Promise<string | null> {
    const key = `${category}/${fileName}`;

    // Check local storage first
    if (this.uploadQueue.has(key)) {
      return this.uploadQueue.get(key) || null;
    }

    // Otherwise, construct the public URL
    const publicUrl = `${ASSET_PATHS[category]}/${fileName}`;
    return publicUrl;
  }

  /**
   * Deletes an asset from storage
   * @param category - The asset category
   * @param fileName - The file name
   */
  async deleteAsset(category: AssetCategory, fileName: string): Promise<boolean> {
    const key = `${category}/${fileName}`;

    if (this.uploadQueue.has(key)) {
      this.uploadQueue.delete(key);
      console.log(`🗑️ Deleted local asset: ${key}`);
      return true;
    }

    // In production, would call GCS delete API
    console.log(`🗑️ Would delete from GCS: ${key}`);
    return true;
  }

  /**
   * Lists all assets in a category
   * @param category - The asset category
   * @returns Array of file names
   */
  async listAssets(category: AssetCategory): Promise<string[]> {
    const prefix = `${category}/`;
    const files: string[] = [];

    this.uploadQueue.forEach((_, key) => {
      if (key.startsWith(prefix)) {
        files.push(key.replace(prefix, ''));
      }
    });

    return files;
  }

  /**
   * Clears all local storage (dev only)
   */
  clearLocalStorage(): void {
    this.uploadQueue.clear();
    console.log('🧹 Cleared local storage');
  }

  /**
   * Converts a File or Blob to base64
   * @param file - The file to convert
   * @returns Promise resolving to base64 string
   */
  static async fileToBase64(file: File | Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Converts base64 to Blob
   * @param base64 - The base64 string
   * @param mimeType - The MIME type
   * @returns Blob
   */
  static base64ToBlob(base64: string, mimeType: string = 'image/jpeg'): Blob {
    // Remove data URL prefix if present
    const base64Data = base64.includes('base64,')
      ? base64.split('base64,')[1]
      : base64;

    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  }

  /**
   * Downloads a base64 image as a file
   * @param base64 - The base64 image data
   * @param fileName - The desired file name
   */
  static downloadImage(base64: string, fileName: string): void {
    const link = document.createElement('a');
    link.href = base64;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

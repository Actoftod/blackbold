const STORAGE_PREFIX = 'jerseyswap:asset:';

export class StorageService {
  async uploadAsset(dataUrl: string, bucket: string, filename: string): Promise<string> {
    const storageKey = `${STORAGE_PREFIX}${bucket}:${filename}`;

    if (typeof window === 'undefined') {
      return storageKey;
    }

    try {
      window.localStorage.setItem(storageKey, dataUrl);
    } catch (error) {
      console.warn('Unable to persist asset locally.', error);
    }

    return storageKey;
  }
}

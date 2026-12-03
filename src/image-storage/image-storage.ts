export interface ImageFile {
  buffer: Buffer;
  mimeType: string;
}

export interface StoredImage {
  url: string;
}

/**
 * Keeps images somewhere they can be served from. Callers depend on this
 * class only, so they never learn which service stores the files.
 */
export abstract class ImageStorage {
  /**
   * Stores the image under `key`, replacing any image already there, and
   * returns its public URL.
   */
  abstract upload(file: ImageFile, key: string): Promise<StoredImage>;
}

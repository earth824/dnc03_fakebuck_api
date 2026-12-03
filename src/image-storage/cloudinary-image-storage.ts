import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { AppConfigService } from '../config/app-config.service.js';
import { ImageUploadFailedError } from './image-storage.errors.js';
import {
  ImageStorage,
  type ImageFile,
  type StoredImage,
} from './image-storage.js';

@Injectable()
export class CloudinaryImageStorage extends ImageStorage {
  constructor(private readonly config: AppConfigService) {
    super();
  }

  upload(file: ImageFile, key: string): Promise<StoredImage> {
    const { cloudName, apiKey, apiSecret } = this.config.cloudinary;

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          // Passed per call rather than through cloudinary.config(), which
          // would set them on a module-wide object.
          cloud_name: cloudName,
          api_key: apiKey,
          api_secret: apiSecret,
          public_id: key,
          resource_type: 'image',
          overwrite: true,
          // Clears the CDN copies of the image being replaced.
          invalidate: true,
        },
        (error, result) => {
          if (error || !result) {
            reject(new ImageUploadFailedError({ cause: error }));
            return;
          }
          resolve({ url: result.secure_url });
        },
      );
      stream.end(file.buffer);
    });
  }
}

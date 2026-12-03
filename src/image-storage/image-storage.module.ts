import { Module } from '@nestjs/common';
import { AppConfigModule } from '../config/app-config.module.js';
import { CloudinaryImageStorage } from './cloudinary-image-storage.js';
import { ImageStorage } from './image-storage.js';

@Module({
  imports: [AppConfigModule],
  providers: [{ provide: ImageStorage, useClass: CloudinaryImageStorage }],
  exports: [ImageStorage],
})
export class ImageStorageModule {}

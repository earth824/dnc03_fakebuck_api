import { DomainError } from '../common/error/domain.error.js';

export class ImageUploadFailedError extends DomainError {
  readonly code = 'IMAGE_UPLOAD_FAILED';

  constructor(options?: ErrorOptions) {
    super('Image upload failed', options);
  }
}

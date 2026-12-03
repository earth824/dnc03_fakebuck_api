import {
  FileTypeValidator,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { validationExceptionFactory } from '../pipe/validation-exception.factory.js';

const IMAGE_FIELD = 'image';
const IMAGE_MAX_SIZE_BYTES = 5 * 1024 * 1024;

/**
 * Reads one file from the `image` field into memory. multer stops reading
 * past the size limit and answers 413, so an oversized file never reaches
 * the handler.
 */
export const ImageFileInterceptor = FileInterceptor(IMAGE_FIELD, {
  limits: { fileSize: IMAGE_MAX_SIZE_BYTES },
});

/**
 * Requires the file and checks its type from its content (magic bytes), not
 * from the name or the type the client declared. Errors use the shape of
 * every other validation error, so clients map them per field.
 *
 * Written as its own pipe rather than ParseFilePipe, whose missing-file error
 * is only a message string we would have to match to reword.
 */
@Injectable()
export class ParseImageFilePipe implements PipeTransform<
  Express.Multer.File | undefined,
  Promise<Express.Multer.File>
> {
  private readonly typeValidator = new FileTypeValidator({
    fileType: /^image\/(jpeg|png|webp)$/,
  });

  async transform(
    file: Express.Multer.File | undefined,
  ): Promise<Express.Multer.File> {
    if (!file) {
      throw imageValidationError('Image is required');
    }
    if (!(await this.typeValidator.isValid(file))) {
      throw imageValidationError('Image must be a JPEG, PNG or WebP file');
    }
    return file;
  }
}

function imageValidationError(message: string) {
  return validationExceptionFactory([{ message, path: [IMAGE_FIELD] }]);
}

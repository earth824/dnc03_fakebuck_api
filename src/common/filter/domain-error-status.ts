import { HttpStatus } from '@nestjs/common';
import type { DomainErrorCode } from '../error/domain.error.js';

export const domainErrorStatus: Record<DomainErrorCode, HttpStatus> = {
  EMAIL_ALREADY_EXISTS: HttpStatus.CONFLICT,
  // The fault is in the storage service, not in the request.
  IMAGE_UPLOAD_FAILED: HttpStatus.BAD_GATEWAY,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
  UNAUTHENTICATED: HttpStatus.UNAUTHORIZED,
  USER_NOT_FOUND: HttpStatus.NOT_FOUND,
};

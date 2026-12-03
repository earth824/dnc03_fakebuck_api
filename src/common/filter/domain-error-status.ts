import { HttpStatus } from '@nestjs/common';
import type { DomainErrorCode } from '../error/domain.error.js';

export const domainErrorStatus: Record<DomainErrorCode, HttpStatus> = {
  EMAIL_ALREADY_EXISTS: HttpStatus.CONFLICT,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
  UNAUTHENTICATED: HttpStatus.UNAUTHORIZED,
  USER_NOT_FOUND: HttpStatus.NOT_FOUND,
};

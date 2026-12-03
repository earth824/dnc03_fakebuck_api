export type DomainErrorCode =
  | 'EMAIL_ALREADY_EXISTS'
  | 'IMAGE_UPLOAD_FAILED'
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHENTICATED'
  | 'USER_NOT_FOUND';

export abstract class DomainError extends Error {
  abstract readonly code: DomainErrorCode;

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

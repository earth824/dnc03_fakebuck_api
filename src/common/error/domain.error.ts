export type DomainErrorCode =
  | 'ALREADY_FRIENDS'
  | 'CANNOT_FRIEND_SELF'
  | 'EMAIL_ALREADY_EXISTS'
  | 'FRIEND_REQUEST_ALREADY_EXISTS'
  | 'FRIEND_REQUEST_NOT_FOUND'
  | 'FRIENDSHIP_NOT_FOUND'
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

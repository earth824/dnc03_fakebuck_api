import { DomainError } from '../common/error/domain.error.js';

export class EmailAlreadyExistsError extends DomainError {
  readonly code = 'EMAIL_ALREADY_EXISTS';

  constructor(options?: ErrorOptions) {
    super('Email already exists', options);
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = 'USER_NOT_FOUND';

  constructor(options?: ErrorOptions) {
    super('User not found', options);
  }
}

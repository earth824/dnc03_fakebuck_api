import { DomainError } from '../common/error/domain.error.js';

export class CannotFriendSelfError extends DomainError {
  readonly code = 'CANNOT_FRIEND_SELF';

  constructor(options?: ErrorOptions) {
    super('Cannot be friends with yourself', options);
  }
}

// A PENDING request exists between the two users, sent by either of them.
export class FriendRequestAlreadyExistsError extends DomainError {
  readonly code = 'FRIEND_REQUEST_ALREADY_EXISTS';

  constructor(options?: ErrorOptions) {
    super('Friend request already exists', options);
  }
}

export class AlreadyFriendsError extends DomainError {
  readonly code = 'ALREADY_FRIENDS';

  constructor(options?: ErrorOptions) {
    super('Already friends', options);
  }
}

// No PENDING request in the direction the action needs.
export class FriendRequestNotFoundError extends DomainError {
  readonly code = 'FRIEND_REQUEST_NOT_FOUND';

  constructor(options?: ErrorOptions) {
    super('Friend request not found', options);
  }
}

// The two users are not friends (an ACCEPTED row).
export class FriendshipNotFoundError extends DomainError {
  readonly code = 'FRIENDSHIP_NOT_FOUND';

  constructor(options?: ErrorOptions) {
    super('Friendship not found', options);
  }
}

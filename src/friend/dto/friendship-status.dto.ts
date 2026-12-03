import type { RelationshipStatus } from '../friend.types.js';

// The relationship with another user, as seen by the signed-in user.
export interface FriendshipStatusDto {
  userId: string;
  status: RelationshipStatus;
}

export function toFriendshipStatusDto(
  userId: string,
  status: RelationshipStatus,
): FriendshipStatusDto {
  return { userId, status };
}

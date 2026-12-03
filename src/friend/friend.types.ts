import type { UserSummary } from '../user/user.types.js';

// As stored: one row per pair of users.
export type FriendshipStatus = 'PENDING' | 'ACCEPTED';

export interface Friendship {
  id: string;
  userLowId: string;
  userHighId: string;
  // Always userLowId or userHighId.
  requesterId: string;
  status: FriendshipStatus;
  createdAt: Date;
  acceptedAt: Date | null;
}

// The relationship as seen by the signed-in user, which the stored row does
// not say on its own: a PENDING row is outgoing for the requester and
// incoming for the other user.
export type RelationshipStatus =
  'NONE' | 'OUTGOING_REQUEST' | 'INCOMING_REQUEST' | 'FRIENDS';

// A PENDING request in a list; `user` is the other side of it.
export interface FriendRequestItem {
  user: UserSummary;
  requestedAt: Date;
}

// A friend in a list.
export interface FriendItem {
  user: UserSummary;
  friendsSince: Date;
}

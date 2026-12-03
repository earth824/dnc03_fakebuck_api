export interface FriendPair {
  userLowId: string;
  userHighId: string;
}

// Sorts two user ids into the order the friendships table stores them, so
// A->B and B->A give the same pair.
//
// Both ids must be lowercase: the params schema lowercases the one from the
// URL, and ids read from the database already are. Lowercase UUID strings sort
// the same way as Postgres sorts uuid values, which the
// friendships_user_order_check constraint relies on.
export function toPair(a: string, b: string): FriendPair {
  return a < b
    ? { userLowId: a, userHighId: b }
    : { userLowId: b, userHighId: a };
}

import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { toPair } from './friend-pair.js';
import {
  AlreadyFriendsError,
  CannotFriendSelfError,
  FriendRequestAlreadyExistsError,
  FriendRequestNotFoundError,
  FriendshipNotFoundError,
} from './friend.errors.js';
import { FriendRepository } from './friend.repository.js';
import type {
  FriendItem,
  FriendRequestItem,
  Friendship,
  RelationshipStatus,
} from './friend.types.js';

@Injectable()
export class FriendService {
  constructor(
    private readonly userService: UserService,
    private readonly friendRepository: FriendRepository,
  ) {}

  /**
   * Sends a friend request from `requesterId` to `userId`. Both ids must be
   * lowercase, so that sending to yourself is caught in any letter case.
   *
   * Checks in the order the doc gives: yourself, the other user exists, then
   * an existing request or friendship between the two.
   */
  async sendRequest(requesterId: string, userId: string): Promise<void> {
    await this.checkOtherUser(requesterId, userId);

    const pair = toPair(requesterId, userId);
    const created = await this.friendRepository.createRequest(
      pair,
      requesterId,
    );

    if (created) {
      return;
    }

    // The pair already has a row. Read it to tell which 409 it is. If it was
    // deleted in between (a reject or cancel), it was a request a moment ago.
    const existing = await this.friendRepository.findByPair(pair);

    if (existing?.status === 'ACCEPTED') {
      throw new AlreadyFriendsError();
    }
    throw new FriendRequestAlreadyExistsError();
  }

  /** The relationship between `meId` and `userId`, as `meId` sees it. */
  async getStatus(meId: string, userId: string): Promise<RelationshipStatus> {
    await this.checkOtherUser(meId, userId);

    const friendship = await this.friendRepository.findByPair(
      toPair(meId, userId),
    );

    return toRelationshipStatus(friendship, meId);
  }

  /**
   * Cancels the PENDING request `meId` sent to `userId`. An unknown user is
   * not told apart: there is simply no request (FRIEND_REQUEST_NOT_FOUND).
   */
  async cancelRequest(meId: string, userId: string): Promise<void> {
    checkNotSelf(meId, userId);

    const deleted = await this.friendRepository.deletePendingRequest(
      toPair(meId, userId),
      meId,
    );

    if (!deleted) {
      throw new FriendRequestNotFoundError();
    }
  }

  /** Accepts the PENDING request `userId` sent to `meId`. */
  async acceptRequest(meId: string, userId: string): Promise<void> {
    checkNotSelf(meId, userId);

    // The other user must be the requester: the sender cannot accept their
    // own request.
    const accepted = await this.friendRepository.acceptRequest(
      toPair(meId, userId),
      userId,
    );

    if (!accepted) {
      throw new FriendRequestNotFoundError();
    }
  }

  /** Ends the friendship between `meId` and `userId`, for both of them. */
  async unfriend(meId: string, userId: string): Promise<void> {
    checkNotSelf(meId, userId);

    const deleted = await this.friendRepository.deleteFriendship(
      toPair(meId, userId),
    );

    if (!deleted) {
      throw new FriendshipNotFoundError();
    }
  }

  /** Rejects the PENDING request `userId` sent to `meId` by deleting it. */
  async rejectRequest(meId: string, userId: string): Promise<void> {
    checkNotSelf(meId, userId);

    // Same delete as cancel, with the other user as the requester.
    const deleted = await this.friendRepository.deletePendingRequest(
      toPair(meId, userId),
      userId,
    );

    if (!deleted) {
      throw new FriendRequestNotFoundError();
    }
  }

  /** Requests other users sent to `meId` that wait for an answer. */
  listIncomingRequests(meId: string): Promise<FriendRequestItem[]> {
    return this.friendRepository.findIncomingRequests(meId);
  }

  /** Requests `meId` sent that wait for the other user's answer. */
  listOutgoingRequests(meId: string): Promise<FriendRequestItem[]> {
    return this.friendRepository.findOutgoingRequests(meId);
  }

  /**
   * Friends of any user, the same list whoever asks. `userId` may be the
   * signed-in user's own id; an unknown user is USER_NOT_FOUND.
   */
  async listFriends(userId: string): Promise<FriendItem[]> {
    await this.userService.getById(userId);

    return this.friendRepository.findFriends(userId);
  }

  // The first checks of send and status: not yourself, and the other user
  // exists (USER_NOT_FOUND).
  private async checkOtherUser(meId: string, userId: string): Promise<void> {
    checkNotSelf(meId, userId);

    await this.userService.getById(userId);
  }
}

function checkNotSelf(meId: string, userId: string): void {
  if (meId === userId) {
    throw new CannotFriendSelfError();
  }
}

function toRelationshipStatus(
  friendship: Friendship | null,
  meId: string,
): RelationshipStatus {
  if (!friendship) {
    return 'NONE';
  }
  if (friendship.status === 'ACCEPTED') {
    return 'FRIENDS';
  }
  return friendship.requesterId === meId
    ? 'OUTGOING_REQUEST'
    : 'INCOMING_REQUEST';
}

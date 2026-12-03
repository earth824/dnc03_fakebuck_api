import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { toPair } from './friend-pair.js';
import {
  AlreadyFriendsError,
  CannotFriendSelfError,
  FriendRequestAlreadyExistsError,
} from './friend.errors.js';
import { FriendRepository } from './friend.repository.js';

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
    if (requesterId === userId) {
      throw new CannotFriendSelfError();
    }

    await this.userService.getById(userId);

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
}

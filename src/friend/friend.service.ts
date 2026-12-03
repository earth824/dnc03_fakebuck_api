import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { CannotFriendSelfError } from './friend.errors.js';

@Injectable()
export class FriendService {
  constructor(private readonly userService: UserService) {}

  /**
   * Sends a friend request from `requesterId` to `userId`. Both ids must be
   * lowercase, so that sending to yourself is caught in any letter case.
   *
   * Checks in the order the doc gives: yourself, then the other user exists.
   */
  async sendRequest(requesterId: string, userId: string): Promise<void> {
    if (requesterId === userId) {
      throw new CannotFriendSelfError();
    }

    await this.userService.getById(userId);
  }
}

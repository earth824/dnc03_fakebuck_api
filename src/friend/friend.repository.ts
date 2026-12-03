import { Injectable } from '@nestjs/common';
import { isUniqueConstraintError } from '../persistence/prisma-error.js';
import { PrismaService } from '../persistence/prisma.service.js';
import type { FriendPair } from './friend-pair.js';
import type { Friendship } from './friend.types.js';

const friendshipSelect = {
  id: true,
  userLowId: true,
  userHighId: true,
  requesterId: true,
  status: true,
  createdAt: true,
  acceptedAt: true,
} as const;

@Injectable()
export class FriendRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByPair(pair: FriendPair): Promise<Friendship | null> {
    return this.prisma.friendship.findUnique({
      where: { userLowId_userHighId: pair },
      select: friendshipSelect,
    });
  }

  /**
   * Creates a PENDING request for the pair, or returns null when the pair
   * already has a row (in either direction and any status). The unique
   * constraint decides, so two users sending at the same time get one row.
   */
  async createRequest(
    pair: FriendPair,
    requesterId: string,
  ): Promise<Friendship | null> {
    try {
      return await this.prisma.friendship.create({
        data: { ...pair, requesterId },
        select: friendshipSelect,
      });
    } catch (error) {
      // (userLowId, userHighId) is the only unique column pair besides the id.
      if (isUniqueConstraintError(error)) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Turns the pair's PENDING request sent by `requesterId` into a friendship,
   * in one statement so the row cannot be cancelled in between. Returns false
   * when there was no such row.
   */
  async acceptRequest(pair: FriendPair, requesterId: string): Promise<boolean> {
    const { count } = await this.prisma.friendship.updateMany({
      where: { ...pair, requesterId, status: 'PENDING' },
      data: { status: 'ACCEPTED', acceptedAt: new Date() },
    });

    return count > 0;
  }

  /**
   * Deletes the pair's PENDING request sent by `requesterId`, in one
   * statement so the row cannot be accepted in between. Returns false when
   * there was no such row.
   */
  async deletePendingRequest(
    pair: FriendPair,
    requesterId: string,
  ): Promise<boolean> {
    const { count } = await this.prisma.friendship.deleteMany({
      where: { ...pair, requesterId, status: 'PENDING' },
    });

    return count > 0;
  }

  /**
   * Deletes the pair's friendship (an ACCEPTED row), leaving a PENDING
   * request alone. Returns false when the two were not friends.
   */
  async deleteFriendship(pair: FriendPair): Promise<boolean> {
    const { count } = await this.prisma.friendship.deleteMany({
      where: { ...pair, status: 'ACCEPTED' },
    });

    return count > 0;
  }
}

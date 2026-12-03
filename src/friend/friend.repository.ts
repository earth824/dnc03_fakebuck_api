import { Injectable } from '@nestjs/common';
import { isUniqueConstraintError } from '../persistence/prisma-error.js';
import { PrismaService } from '../persistence/prisma.service.js';
import type { FriendPair } from './friend-pair.js';
import type { UserSummary } from '../user/user.types.js';
import type {
  FriendItem,
  FriendRequestItem,
  Friendship,
} from './friend.types.js';

const friendshipSelect = {
  id: true,
  userLowId: true,
  userHighId: true,
  requesterId: true,
  status: true,
  createdAt: true,
  acceptedAt: true,
} as const;

const userSummarySelect = {
  id: true,
  displayName: true,
  profileImageUrl: true,
} as const;

// Both users of the row, to pick the one on the other side.
const pairUsersSelect = {
  userLowId: true,
  userLow: { select: userSummarySelect },
  userHigh: { select: userSummarySelect },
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

  /** PENDING requests other users sent to `userId`, newest first. */
  findIncomingRequests(userId: string): Promise<FriendRequestItem[]> {
    return this.findRequests(userId, 'incoming');
  }

  /** PENDING requests `userId` sent, newest first. */
  findOutgoingRequests(userId: string): Promise<FriendRequestItem[]> {
    return this.findRequests(userId, 'outgoing');
  }

  /** Friends of `userId` (ACCEPTED rows), most recent friendship first. */
  async findFriends(userId: string): Promise<FriendItem[]> {
    const rows = await this.prisma.friendship.findMany({
      where: {
        OR: [{ userLowId: userId }, { userHighId: userId }],
        status: 'ACCEPTED',
      },
      select: { ...pairUsersSelect, createdAt: true, acceptedAt: true },
      orderBy: [{ acceptedAt: 'desc' }, { id: 'desc' }],
    });

    return rows.map((row) => ({
      user: otherUser(row, userId),
      // acceptRequest always sets acceptedAt with ACCEPTED; the column is
      // nullable only because PENDING rows have none.
      friendsSince: row.acceptedAt ?? row.createdAt,
    }));
  }

  private async findRequests(
    userId: string,
    direction: 'incoming' | 'outgoing',
  ): Promise<FriendRequestItem[]> {
    const rows = await this.prisma.friendship.findMany({
      where: {
        // Finds the user's rows through the pair's indexes; requesterId has
        // none, so it only narrows them.
        OR: [{ userLowId: userId }, { userHighId: userId }],
        status: 'PENDING',
        requesterId: direction === 'outgoing' ? userId : { not: userId },
      },
      select: { ...pairUsersSelect, createdAt: true },
      // id (uuid v7) breaks ties between rows created in the same instant.
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return rows.map((row) => ({
      user: otherUser(row, userId),
      requestedAt: row.createdAt,
    }));
  }
}

function otherUser(
  row: { userLowId: string; userLow: UserSummary; userHigh: UserSummary },
  userId: string,
): UserSummary {
  return row.userLowId === userId ? row.userHigh : row.userLow;
}

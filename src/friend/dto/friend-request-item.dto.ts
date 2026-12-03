import {
  toUserSummaryDto,
  type UserSummaryDto,
} from '../../user/dto/user-summary.dto.js';
import type { FriendRequestItem } from '../friend.types.js';

export interface FriendRequestItemDto {
  // The other side of the request.
  user: UserSummaryDto;
  requestedAt: Date;
}

export function toFriendRequestItemDto(
  item: FriendRequestItem,
): FriendRequestItemDto {
  return {
    user: toUserSummaryDto(item.user),
    requestedAt: item.requestedAt,
  };
}

import {
  toUserSummaryDto,
  type UserSummaryDto,
} from '../../user/dto/user-summary.dto.js';
import type { FriendItem } from '../friend.types.js';

export interface FriendItemDto {
  user: UserSummaryDto;
  friendsSince: Date;
}

export function toFriendItemDto(item: FriendItem): FriendItemDto {
  return {
    user: toUserSummaryDto(item.user),
    friendsSince: item.friendsSince,
  };
}

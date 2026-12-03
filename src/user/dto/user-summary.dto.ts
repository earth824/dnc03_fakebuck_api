import type { UserSummary } from '../user.types.js';

// A user as shown in a list: no email, bio or cover.
export interface UserSummaryDto {
  id: string;
  displayName: string | null;
  profileImageUrl: string | null;
}

// Copies each field by name, like toUserProfileDto.
export function toUserSummaryDto(user: UserSummary): UserSummaryDto {
  return {
    id: user.id,
    displayName: user.displayName,
    profileImageUrl: user.profileImageUrl,
  };
}

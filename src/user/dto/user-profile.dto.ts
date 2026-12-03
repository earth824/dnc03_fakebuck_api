import type { User } from '../user.types.js';

// What anyone signed in may see about a user: no email.
export interface UserProfileDto {
  id: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
}

// Copies each field by name, so a field added to User later stays private
// until it is added here.
export function toUserProfileDto(user: User): UserProfileDto {
  return {
    id: user.id,
    displayName: user.displayName,
    bio: user.bio,
    profileImageUrl: user.profileImageUrl,
    coverImageUrl: user.coverImageUrl,
    createdAt: user.createdAt,
  };
}

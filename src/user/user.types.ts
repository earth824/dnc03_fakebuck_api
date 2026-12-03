export interface User {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCredentials extends User {
  passwordHash: string;
}

export interface CreateUserData {
  email: string;
  passwordHash: string;
}

// A field left out keeps its current value.
export interface UpdateUserImagesData {
  profileImageUrl?: string;
  coverImageUrl?: string;
}

import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import {
  ImageStorage,
  type ImageFile,
} from '../image-storage/image-storage.js';
import { UserNotFoundError } from './user.errors.js';
import { UserRepository } from './user.repository.js';
import type { User, UserCredentials } from './user.types.js';

export interface CreateUserInput {
  email: string;
  password: string;
}

@Injectable()
export class UserService {
  constructor(
    private readonly hashService: HashService,
    private readonly userRepository: UserRepository,
    private readonly imageStorage: ImageStorage,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const passwordHash = await this.hashService.hash(input.password);

    return this.userRepository.create({ email: input.email, passwordHash });
  }

  findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  async getById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundError();
    }

    return user;
  }

  /**
   * Replaces the user's profile image. The key is fixed per user, so the new
   * file overwrites the old one and nothing is left to delete.
   */
  async updateProfileImage(userId: string, file: ImageFile): Promise<User> {
    const image = await this.imageStorage.upload(
      file,
      `fakebuck/users/${userId}/profile`,
    );

    return this.userRepository.updateImages(userId, {
      profileImageUrl: image.url,
    });
  }

  /** Replaces the user's cover image, the same way as the profile image. */
  async updateCoverImage(userId: string, file: ImageFile): Promise<User> {
    const image = await this.imageStorage.upload(
      file,
      `fakebuck/users/${userId}/cover`,
    );

    return this.userRepository.updateImages(userId, {
      coverImageUrl: image.url,
    });
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.userRepository.findCredentialsByEmail(email);
  }
}

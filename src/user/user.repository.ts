import { Injectable } from '@nestjs/common';
import { isUniqueConstraintError } from '../persistence/prisma-error.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyExistsError } from './user.errors.js';
import type {
  CreateUserData,
  UpdateUserImagesData,
  User,
  UserCredentials,
} from './user.types.js';

// Listed explicitly so passwordHash is never selected by default.
const userSelect = {
  id: true,
  email: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<User> {
    try {
      return await this.prisma.user.create({
        data: { email: data.email, passwordHash: data.passwordHash },
        select: userSelect,
      });
    } catch (error) {
      // Email is the only unique column here besides the generated id.
      if (isUniqueConstraintError(error)) {
        throw new EmailAlreadyExistsError({ cause: error });
      }
      throw error;
    }
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
  }

  updateImages(id: string, data: UpdateUserImagesData): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        profileImageUrl: data.profileImageUrl,
        coverImageUrl: data.coverImageUrl,
      },
      select: userSelect,
    });
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: { ...userSelect, passwordHash: true },
    });
  }
}

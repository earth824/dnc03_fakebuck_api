import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service.js';

@Injectable()
export class FriendRepository {
  constructor(private readonly prisma: PrismaService) {}
}

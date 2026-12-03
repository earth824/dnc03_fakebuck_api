import { Module } from '@nestjs/common';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { UserModule } from '../user/user.module.js';
import { FriendController } from './friend.controller.js';
import { FriendRepository } from './friend.repository.js';
import { FriendService } from './friend.service.js';

@Module({
  // UserModule: UserService.getById checks that the other user exists.
  imports: [PersistenceModule, UserModule],
  controllers: [FriendController],
  providers: [FriendService, FriendRepository],
})
export class FriendModule {}

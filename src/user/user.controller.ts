import { Controller, Get, Header, Param } from '@nestjs/common';
import {
  userIdParamsSchema,
  type UserIdParamsDto,
} from './dto/user-id-params.dto.js';
import {
  toUserProfileDto,
  type UserProfileDto,
} from './dto/user-profile.dto.js';
import { UserService } from './user.service.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  // Always show the latest profile.
  @Header('Cache-Control', 'no-store')
  async findOne(
    @Param({ schema: userIdParamsSchema }) params: UserIdParamsDto,
  ): Promise<{ data: UserProfileDto }> {
    const user = await this.userService.getById(params.id);

    return { data: toUserProfileDto(user) };
  }
}

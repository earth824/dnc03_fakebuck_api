import {
  Controller,
  Get,
  Header,
  Param,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import {
  ImageFileInterceptor,
  ParseImageFilePipe,
} from '../common/upload/image-upload.js';
import {
  userIdParamsSchema,
  type UserIdParamsDto,
} from './dto/user-id-params.dto.js';
import {
  toUserProfileDto,
  type UserProfileDto,
} from './dto/user-profile.dto.js';
import { UserService } from './user.service.js';
import type { User } from './user.types.js';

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

  @Put('me/profile-image')
  @Header('Cache-Control', 'no-store')
  @UseInterceptors(ImageFileInterceptor)
  async updateProfileImage(
    @CurrentUser() user: User,
    @UploadedFile(ParseImageFilePipe) file: Express.Multer.File,
  ): Promise<{ data: UserProfileDto }> {
    const updated = await this.userService.updateProfileImage(user.id, {
      buffer: file.buffer,
      mimeType: file.mimetype,
    });

    return { data: toUserProfileDto(updated) };
  }

  @Put('me/cover-image')
  @Header('Cache-Control', 'no-store')
  @UseInterceptors(ImageFileInterceptor)
  async updateCoverImage(
    @CurrentUser() user: User,
    @UploadedFile(ParseImageFilePipe) file: Express.Multer.File,
  ): Promise<{ data: UserProfileDto }> {
    const updated = await this.userService.updateCoverImage(user.id, {
      buffer: file.buffer,
      mimeType: file.mimetype,
    });

    return { data: toUserProfileDto(updated) };
  }
}

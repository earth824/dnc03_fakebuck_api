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
import { ImageStorage } from '../image-storage/image-storage.js';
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
  constructor(
    private readonly userService: UserService,
    private readonly imageStorage: ImageStorage,
  ) {}

  @Get(':id')
  // Always show the latest profile.
  @Header('Cache-Control', 'no-store')
  async findOne(
    @Param({ schema: userIdParamsSchema }) params: UserIdParamsDto,
  ): Promise<{ data: UserProfileDto }> {
    const user = await this.userService.getById(params.id);

    return { data: toUserProfileDto(user) };
  }

  // Temporary: uploads and returns the URL without saving it, until the
  // service and repository take over.
  @Put('me/profile-image')
  @Header('Cache-Control', 'no-store')
  @UseInterceptors(ImageFileInterceptor)
  async updateProfileImage(
    @CurrentUser() user: User,
    @UploadedFile(ParseImageFilePipe) file: Express.Multer.File,
  ): Promise<{ data: { url: string } }> {
    const image = await this.imageStorage.upload(
      { buffer: file.buffer, mimeType: file.mimetype },
      `fakebuck/users/${user.id}/profile`,
    );

    return { data: { url: image.url } };
  }
}

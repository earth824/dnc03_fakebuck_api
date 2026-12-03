import {
  Controller,
  Get,
  Header,
  Param,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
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

  // Temporary: echoes the received file until the Cloudinary upload is added.
  @Put('me/profile-image')
  @Header('Cache-Control', 'no-store')
  @UseInterceptors(ImageFileInterceptor)
  updateProfileImage(
    @UploadedFile(ParseImageFilePipe) file: Express.Multer.File,
  ): { data: { mimeType: string; size: number } } {
    return { data: { mimeType: file.mimetype, size: file.size } };
  }
}

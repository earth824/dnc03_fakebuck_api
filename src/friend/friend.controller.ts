import {
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { User } from '../user/user.types.js';
import {
  friendUserIdParamsSchema,
  type FriendUserIdParamsDto,
} from './dto/friend-user-id-params.dto.js';
import { toFriendItemDto, type FriendItemDto } from './dto/friend-item.dto.js';
import {
  toFriendRequestItemDto,
  type FriendRequestItemDto,
} from './dto/friend-request-item.dto.js';
import {
  toFriendshipStatusDto,
  type FriendshipStatusDto,
} from './dto/friendship-status.dto.js';
import { FriendService } from './friend.service.js';

@Controller('friends')
export class FriendController {
  constructor(private readonly friendService: FriendService) {}

  // 201 is Nest's default for POST.
  @Post('requests/:userId')
  async sendRequest(
    @CurrentUser() user: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendshipStatusDto }> {
    await this.friendService.sendRequest(user.id, params.userId);

    return { data: toFriendshipStatusDto(params.userId, 'OUTGOING_REQUEST') };
  }

  @Delete('requests/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancelRequest(
    @CurrentUser() user: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<void> {
    await this.friendService.cancelRequest(user.id, params.userId);
  }

  @Post('requests/:userId/accept')
  @HttpCode(HttpStatus.OK)
  async acceptRequest(
    @CurrentUser() user: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendshipStatusDto }> {
    await this.friendService.acceptRequest(user.id, params.userId);

    return { data: toFriendshipStatusDto(params.userId, 'FRIENDS') };
  }

  @Post('requests/:userId/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  async rejectRequest(
    @CurrentUser() user: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<void> {
    await this.friendService.rejectRequest(user.id, params.userId);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unfriend(
    @CurrentUser() user: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<void> {
    await this.friendService.unfriend(user.id, params.userId);
  }

  @Get('requests/incoming')
  @Header('Cache-Control', 'no-store')
  async listIncomingRequests(
    @CurrentUser() user: User,
  ): Promise<{ data: FriendRequestItemDto[] }> {
    const items = await this.friendService.listIncomingRequests(user.id);

    return { data: items.map(toFriendRequestItemDto) };
  }

  @Get('requests/outgoing')
  @Header('Cache-Control', 'no-store')
  async listOutgoingRequests(
    @CurrentUser() user: User,
  ): Promise<{ data: FriendRequestItemDto[] }> {
    const items = await this.friendService.listOutgoingRequests(user.id);

    return { data: items.map(toFriendRequestItemDto) };
  }

  @Get('of/:userId')
  @Header('Cache-Control', 'no-store')
  async listFriends(
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendItemDto[] }> {
    const items = await this.friendService.listFriends(params.userId);

    return { data: items.map(toFriendItemDto) };
  }

  @Get('status/:userId')
  // Always show the latest status.
  @Header('Cache-Control', 'no-store')
  async getStatus(
    @CurrentUser() user: User,
    @Param({ schema: friendUserIdParamsSchema }) params: FriendUserIdParamsDto,
  ): Promise<{ data: FriendshipStatusDto }> {
    const status = await this.friendService.getStatus(user.id, params.userId);

    return { data: toFriendshipStatusDto(params.userId, status) };
  }
}

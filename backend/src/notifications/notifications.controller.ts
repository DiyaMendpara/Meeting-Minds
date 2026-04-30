import { Controller, Get, Delete, Param, Req, UseGuards, Patch } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get('me')
  async getMine(@Req() req: any) {
    return this.notificationsService.findByRecipient(req.user.email);
  }

  @Get('unread-count')
  async getUnreadCount(@Req() req: any) {
    const count = await this.notificationsService.getUnreadCount(req.user.email);
    return { count };
  }

  @Patch(':id/read')
  async markRead(@Param('id') id: string) {
    await this.notificationsService.markAsRead(id);
    return { success: true };
  }

  @Patch('mark-all-read')
  async markAllRead(@Req() req: any) {
    await this.notificationsService.markAllAsRead(req.user.email);
    return { success: true };
  }

  @Get()
  async findAll(@Req() req: any) {
    return this.notificationsService.findAll(req.user.organizationId);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    await this.notificationsService.delete(id);
    return { success: true };
  }
}

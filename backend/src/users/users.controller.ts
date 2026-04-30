import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProfileDto } from '../admin/dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** Get the current authenticated user's profile */
  @Get('me')
  async getProfile(@Req() req: any) {
    const user = await this.usersService.findByEmail(req.user.email);
    if (!user) return null;
    const { password, ...profile } = user.toObject();
    return profile;
  }

  /** Update the current user's profile fields (name, jobTitle, avatarUrl) */
  @Patch('me')
  async updateProfile(@Req() req: any, @Body() updateDto: UpdateProfileDto) {
    const updates: Record<string, any> = {};
    if (updateDto.name !== undefined) updates.name = updateDto.name.trim();
    if (updateDto.jobTitle !== undefined) updates.jobTitle = updateDto.jobTitle.trim();
    if (updateDto.avatarUrl !== undefined) updates.avatarUrl = updateDto.avatarUrl;

    const user = await this.usersService.updateByEmail(req.user.email, updates);
    if (!user) return null;
    const { password, ...profile } = user.toObject();
    return profile;
  }

  /** Get all employees in the current user's organization (for assignee dropdowns etc.) */
  @Get('employees')
  async getEmployees(@Req() req: any) {
    return this.usersService.findAllEmployees(req.user.organizationId);
  }
}

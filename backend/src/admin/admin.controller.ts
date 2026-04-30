import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AddEmployeeDto, UpdateOrgDto } from './dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('employees')
  async getEmployees(@CurrentUser() user: any) {
    return this.adminService.getEmployees(user.organizationId);
  }

  @Post('employees')
  async addEmployee(@CurrentUser() user: any, @Body() body: AddEmployeeDto) {
    return this.adminService.addEmployee({ ...body, organizationId: user.organizationId });
  }

  @Patch('employees/:email/status')
  async updateEmployeeStatus(@CurrentUser() user: any, @Param('email') email: string, @Body('isActive') isActive: boolean) {
    return this.adminService.updateEmployeeStatus(email, isActive, user.organizationId);
  }

  @Get('meetings')
  async getMeetings(@CurrentUser() user: any) {
    return this.adminService.getMeetings(user.organizationId);
  }

  @Get('tasks')
  async getTasks(@CurrentUser() user: any) {
    return this.adminService.getTasks(user.organizationId);
  }

  @Get('organization')
  async getOrganization(@CurrentUser() user: any) {
    return this.adminService.getOrganization(user.organizationId);
  }

  @Patch('organization')
  async updateOrganization(@CurrentUser() user: any, @Body() body: UpdateOrgDto) {
    return this.adminService.updateOrganization(body, user.organizationId);
  }

  @Get('emails')
  async getEmails(@CurrentUser() user: any) {
    return this.adminService.getEmailLogs(user.organizationId);
  }

  @Delete('emails/:id')
  async deleteEmail(@CurrentUser() user: any, @Param('id') id: string) {
    return this.adminService.deleteEmail(id, user.organizationId);
  }

  @Get('leaderboard')
  async getLeaderboard(@CurrentUser() user: any) {
    return this.adminService.getLeaderboard(user.organizationId);
  }

  @Get('stats')
  async getStats(@CurrentUser() user: any) {
    return this.adminService.getStats(user.organizationId);
  }

  @Delete('employees/:email')
  async deleteEmployee(@CurrentUser() user: any, @Param('email') email: string) {
    return this.adminService.deleteEmployee(email, user.organizationId);
  }
}

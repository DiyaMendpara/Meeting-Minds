import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTaskDto, UpdateTaskDto } from './dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async findAll(@Req() req: any, @Query('email') email?: string) {
    const orgId = req.user.organizationId;
    return email ? this.tasksService.findByUser(email, orgId) : this.tasksService.findAll(orgId);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.findOne(id, req.user.organizationId);
  }

  @Post()
  async create(@Req() req: any, @Body() taskData: CreateTaskDto) {
    return this.tasksService.create({ ...(taskData as any), organizationId: req.user.organizationId });
  }

  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() taskData: UpdateTaskDto) {
    return this.tasksService.update(id, taskData as any, req.user.organizationId);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.delete(id, req.user.organizationId);
  }

  @Post(':id/archive')
  async archive(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.archive(id, req.user.organizationId);
  }

  @Post('bulk')
  async bulkCreate(@Req() req: any, @Body('tasks') tasks: CreateTaskDto[]) {
    return this.tasksService.bulkCreate(tasks as any[], req.user.organizationId);
  }
}

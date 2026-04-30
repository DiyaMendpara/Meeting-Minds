import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { MeetingsService } from '../meetings/meetings.service';
import { TasksService } from '../tasks/tasks.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Organization, OrganizationDocument } from './schemas/organization.schema';

import { User, UserDocument } from '../users/schemas/user.schema';
import { NotificationLog, NotificationLogDocument } from '../notifications/schemas/notification-log.schema';

@Injectable()
export class AdminService {
  constructor(
    private readonly usersService: UsersService,
    private readonly meetingsService: MeetingsService,
    private readonly tasksService: TasksService,
    private readonly notificationsService: NotificationsService,
    private readonly configService: ConfigService,
    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(NotificationLog.name)
    private readonly notificationModel: Model<NotificationLogDocument>,
  ) {}

  async getEmployees(orgId: string) {
    return this.usersService.findAllEmployees(orgId);
  }

  async addEmployee(data: {
    name: string;
    email: string;
    jobTitle?: string;
    password: string;
    isActive?: boolean;
    organizationId: string;
  }) {
    const existing = await this.usersService.findByEmail(data.email);
    if (existing) {
      throw new Error(`An employee with email ${data.email} already exists.`);
    }

    const org = await this.getOrganization(data.organizationId);
    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const hashedPassword = await bcrypt.hash(data.password || Math.random().toString(36), 12);
    
    const user = await this.usersService.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      jobTitle: data.jobTitle,
      role: 'employee',
      isActive: false,
      status: 'inactive',
      presenceStatus: 'offline',
      organizationId: data.organizationId,
      resetToken,
      resetTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days to activate
    });

    const frontendUrl = process.env.FRONTEND_BASE_URL || 'http://localhost:5173';
    const activationLink = `${frontendUrl}/reset-password?token=${resetToken}`;

    try {
      await this.notificationsService.create({
        to: data.email,
        subject: 'Invitation to join Meeting Minds',
        body: `Hello ${data.name}, you have been invited to join ${org.organizationName} on Meeting Minds. 
        To activate your account and set your password, please use the following link: ${activationLink}`,
        type: 'invite',
        organizationId: data.organizationId,
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }

    return user;
  }

  async updateEmployeeStatus(email: string, isActive: boolean, orgId: string) {
    const updated = await this.userModel.findOneAndUpdate(
      { email: email.toLowerCase(), organizationId: orgId },
      {
        isActive,
        status: isActive ? 'active' : 'inactive',
        presenceStatus: isActive ? 'away' : 'offline',
        lastActiveAt: new Date(),
      },
      { new: true }
    ).exec();

    if (!updated) {
      throw new NotFoundException('Employee not found');
    }

    return updated;
  }

  async getMeetings(orgId: string) {
    return this.meetingsService.findAll(orgId);
  }

  async getTasks(orgId: string) {
    return this.tasksService.findAll(orgId);
  }

  async getOrganization(orgId: string) {
    let org = await this.organizationModel.findOne({ 
      $or: [{ _id: orgId }, { orgId: orgId }] 
    }).exec();
    if (!org) {
      org = await new this.organizationModel({ orgId: orgId, organizationName: 'New Org' }).save();
    }
    return org;
  }

  async updateOrganization(payload: Partial<Organization>, orgId: string) {
    const current = await this.getOrganization(orgId);
    const newName = (payload.name || payload.organizationName)?.trim();

    if (newName && newName.toLowerCase() !== (current.name || '').toLowerCase()) {
      const existing = await this.organizationModel.findOne({ 
        name: { $regex: new RegExp(`^${newName}$`, 'i') },
        _id: { $ne: current._id }
      }).exec();

      if (existing) {
        throw new BadRequestException('An organization with this name already exists. Please choose a different name.');
      }
    }

    const payloadCopy = { ...payload };
    delete (payloadCopy as any).orgId;
    delete (payloadCopy as any).adminId;

    Object.assign(current, payloadCopy, {
      organizationName: payloadCopy.organizationName || payloadCopy.name || current.organizationName,
      name: payloadCopy.name || payloadCopy.organizationName || current.name,
    });
    return current.save();
  }

  async getEmailLogs(orgId: string) {
    return this.notificationsService.findAll(orgId);
  }

  async deleteEmail(id: string, orgId: string) {
    const result = await this.notificationModel.findOneAndDelete({ _id: id, organizationId: orgId }).exec();
    if (!result) {
      throw new NotFoundException('Notification log not found in your organization');
    }
    return { success: true };
  }

  async getLeaderboard(orgId: string) {
    return this.usersService.findAll(orgId)
      .then(users => users
        .filter(u => u.role === 'employee')
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 10)
      );
  }

  async getStats(orgId: string) {
    const [meetingsCount, tasks, employees] = await Promise.all([
      this.meetingsService.findAll(orgId).then(m => m.length),
      this.tasksService.findAll(orgId),
      this.usersService.findAllEmployees(orgId),
    ]);

    const taskStats = {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'Pending').length,
      completed: tasks.filter(t => t.status === 'Completed').length,
      overdue: tasks.filter(t => t.status === 'Overdue').length,
    };

    return {
      meetingsCount,
      employeesCount: employees.length,
      taskStats,
      totalScore: employees.reduce((acc, u) => acc + (u.score || 0), 0),
    };
  }

  async deleteEmployee(email: string, orgId: string) {
    const result = await this.userModel.findOneAndDelete({ email: email.toLowerCase(), organizationId: orgId }).exec();
    if (!result) {
      throw new NotFoundException('Employee not found');
    }
    return { success: true };
  }
}

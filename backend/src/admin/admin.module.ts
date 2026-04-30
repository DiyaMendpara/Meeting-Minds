import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UsersModule } from '../users/users.module';
import { MeetingsModule } from '../meetings/meetings.module';
import { TasksModule } from '../tasks/tasks.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { Organization, OrganizationSchema } from './schemas/organization.schema';

import { User, UserSchema } from '../users/schemas/user.schema';
import { NotificationLog, NotificationLogSchema } from '../notifications/schemas/notification-log.schema';

@Module({
  imports: [
    UsersModule,
    MeetingsModule,
    TasksModule,
    NotificationsModule,
    MongooseModule.forFeature([
      { name: Organization.name, schema: OrganizationSchema },
      { name: User.name, schema: UserSchema },
      { name: NotificationLog.name, schema: NotificationLogSchema },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

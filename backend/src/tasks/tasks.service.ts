import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Task, TaskDocument } from './schemas/task.schema';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';

const ON_TIME_SCORE = 10;
const OVERDUE_SCORE = -5;

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    private readonly usersService: UsersService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findAll(orgId: string): Promise<TaskDocument[]> {
    return this.taskModel.find({ organizationId: orgId }).sort({ createdAt: -1 }).exec();
  }

  async findByUser(email: string, orgId: string): Promise<TaskDocument[]> {
    return this.taskModel
      .find({
        organizationId: orgId,
        $or: [{ assignedTo: email.toLowerCase() }, { assignees: email.toLowerCase() }],
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string, orgId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findOne({ _id: id, organizationId: orgId }).exec();
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found in your organization`);
    }
    return task;
  }

  async create(taskData: Partial<Task>): Promise<TaskDocument> {
    const normalized = this.normalizeTask(taskData);
    const newTask = new this.taskModel(normalized);
    const saved = await newTask.save();
    await this.notifyAssignees(saved);
    return saved;
  }

  async update(id: string, taskData: Partial<Task>, orgId: string): Promise<TaskDocument> {
    const existingTask = await this.findOne(id, orgId);
    const normalized = this.normalizeTask({ ...existingTask.toObject(), ...taskData, organizationId: orgId });
    const updatedTask = await this.taskModel.findOneAndUpdate(
      { _id: id, organizationId: orgId },
      normalized,
      { new: true }
    ).exec();

    if (!updatedTask) {
      throw new NotFoundException(`Task with ID ${id} not found or access denied`);
    }

    await this.applyScoreIfNeeded(existingTask, updatedTask);
    return updatedTask;
  }

  async delete(id: string, orgId: string): Promise<void> {
    const result = await this.taskModel.findOneAndDelete({ _id: id, organizationId: orgId }).exec();
    if (!result) {
      throw new NotFoundException(`Task with ID ${id} not found or access denied`);
    }
  }

  async archive(id: string, orgId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findOneAndUpdate(
      { _id: id, organizationId: orgId },
      { isArchived: true },
      { new: true }
    ).exec();
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found or access denied`);
    }
    return task;
  }

  async bulkCreate(tasks: Partial<Task>[], orgId: string): Promise<TaskDocument[]> {
    const normalizedTasks = tasks.map((t) => this.normalizeTask({ ...t, organizationId: orgId }));
    const createdTasks = await this.taskModel.insertMany(normalizedTasks);
    
    // Batch notifications for all created tasks
    const allNotifications: any[] = [];
    for (const task of createdTasks) {
      const assignees = task.assignees?.length ? task.assignees : this.normalizeAssignees(task.toObject());
      if (assignees.length > 0) {
        allNotifications.push(...assignees.map((email) => ({
          to: email,
          subject: `${task.assignmentMode === 'collaborative' ? 'Collaborative' : 'New'} task assigned: ${task.title}`,
          body: `${task.title} is due on ${task.deadline ? new Date(task.deadline).toLocaleDateString() : 'TBD'}.`,
          type: 'assignment',
          organizationId: task.organizationId,
        })));
      }
    }
    
    if (allNotifications.length > 0) {
      await this.notificationsService.createMany(allNotifications);
    }
    
    return createdTasks as unknown as TaskDocument[];
  }

  /**
   * Cron job: runs daily at midnight to auto-detect overdue tasks.
   * Finds tasks where deadline has passed and status is still Pending,
   * flips them to Overdue, applies score penalty, and sends notifications.
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async markOverdueTasks(): Promise<void> {
    const now = new Date();
    this.logger.log('Running overdue task detection...');

    const overdueTasks = await this.taskModel.find({
      deadline: { $lt: now },
      status: { $nin: ['Completed', 'Overdue'] },
    }).exec();

    if (overdueTasks.length === 0) {
      this.logger.log('No new overdue tasks found.');
      return;
    }

    this.logger.log(`Found ${overdueTasks.length} overdue task(s). Updating...`);

    for (const task of overdueTasks) {
      const previousStatus = task.status;
      task.status = 'Overdue';
      await task.save();

      // Apply overdue score penalty
      const assignees = task.assignees?.length ? task.assignees : [task.assignedTo].filter(Boolean);
      if (!task.scoreApplied) {
        await Promise.all(
          assignees.map((email) => this.usersService.applyScore(email, OVERDUE_SCORE, 0, 1)),
        );
        await this.taskModel.findByIdAndUpdate(task._id, {
          scoreImpact: OVERDUE_SCORE,
          scoreApplied: true,
        });
      }

      // Send overdue notification emails
      await this.notificationsService.createMany(
        assignees.map((email) => ({
          to: email,
          subject: `Task overdue: ${task.title}`,
          body: `Your task "${task.title}" was due on ${new Date(task.deadline).toLocaleDateString()} and is now marked as Overdue.`,
          type: 'overdue',
          organizationId: task.organizationId,
        })),
      );
    }

    this.logger.log(`Marked ${overdueTasks.length} task(s) as Overdue.`);
  }

  private normalizeTask(taskData: Partial<Task>) {
    const assignees = this.normalizeAssignees(taskData);
    const deadline = taskData.deadline ? new Date(taskData.deadline) : taskData.dueDate ? new Date(taskData.dueDate) : undefined;

    return {
      ...taskData,
      assignedTo: assignees[0] || taskData.assignedTo || '',
      assignees,
      assignmentMode: assignees.length > 1 ? 'collaborative' : 'solo',
      deadline,
      dueDate: deadline,
      assignedDate: taskData.assignedDate ? new Date(taskData.assignedDate) : new Date(),
      createdByRole: taskData.createdByRole || 'Admin',
    };
  }

  private normalizeAssignees(taskData: Partial<Task>) {
    const assignees = Array.isArray(taskData.assignees)
      ? taskData.assignees
      : taskData.assignedTo
        ? [taskData.assignedTo]
        : [];

    return [...new Set(assignees.map((value) => value.trim().toLowerCase()).filter(Boolean))];
  }

  private async notifyAssignees(task: TaskDocument) {
    const assignees = task.assignees?.length ? task.assignees : this.normalizeAssignees(task.toObject());
    if (assignees.length === 0) return;

    await this.notificationsService.createMany(
      assignees.map((email) => ({
        to: email,
        subject: `${task.assignmentMode === 'collaborative' ? 'Collaborative' : 'New'} task assigned: ${task.title}`,
        body: `${task.title} is due on ${task.deadline ? new Date(task.deadline).toLocaleDateString() : 'TBD'}.`,
        type: 'assignment',
        organizationId: task.organizationId,
      })),
    );
  }

  private async applyScoreIfNeeded(previous: TaskDocument, current: TaskDocument) {
    if (current.scoreApplied) return;

    const previousStatus = previous.status;
    const currentStatus = current.status;
    const assignees = current.assignees?.length ? current.assignees : this.normalizeAssignees(current.toObject());
    const deadline = current.deadline ? new Date(current.deadline) : null;
    const now = current.completedDate ? new Date(current.completedDate) : new Date();

    if (currentStatus === 'Completed') {
      const isOnTime = !deadline || now.getTime() <= deadline.getTime();
      const delta = isOnTime ? ON_TIME_SCORE : OVERDUE_SCORE;
      await Promise.all(
        assignees.map((email) =>
          this.usersService.applyScore(email, delta, isOnTime ? 1 : 0, isOnTime ? 0 : 1),
        ),
      );

      await this.taskModel.findByIdAndUpdate(current._id, {
        scoreImpact: delta,
        scoreApplied: true,
        completedDate: current.completedDate || now,
      });
      return;
    }

    const becameOverdue = previousStatus !== 'Overdue' && currentStatus === 'Overdue';
    if (becameOverdue) {
      await Promise.all(
        assignees.map((email) => this.usersService.applyScore(email, OVERDUE_SCORE, 0, 1)),
      );
      await this.taskModel.findByIdAndUpdate(current._id, {
        scoreImpact: OVERDUE_SCORE,
        scoreApplied: true,
      });
    }
  }
}

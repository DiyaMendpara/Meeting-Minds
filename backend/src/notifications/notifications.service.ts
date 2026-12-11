import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as nodemailer from 'nodemailer';
import { NotificationLog, NotificationLogDocument } from './schemas/notification-log.schema';
import { NOTIFICATION_CREATED } from './notification.events';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(
    @InjectModel(NotificationLog.name)
    private readonly notificationModel: Model<NotificationLogDocument>,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = this.configService.get<number>('SMTP_PORT');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: port || 587,
        secure: port === 465,
        auth: { user, pass },
      });
      this.logger.log(`SMTP transporter configured (host: ${host}, user: ${user})`);
    } else {
      this.logger.warn('SMTP not configured — emails will be logged but not sent');
    }
  }

  async create(log: Partial<NotificationLog>): Promise<NotificationLogDocument> {
    const emailResult = await this.sendEmail(log);

    const notification = new this.notificationModel({
      ...log,
      to: log.to?.toLowerCase(),
      status: emailResult.status || (emailResult.success ? 'sent' : 'failed'),
      sentAt: emailResult.success ? new Date() : undefined,
      errorMessage: emailResult.error,
      isRead: false,
    });

    const saved = await notification.save();
    
    // Emit for real-time SSE
    this.eventEmitter.emit(NOTIFICATION_CREATED, saved);
    
    return saved;
  }

  async createMany(logs: (Partial<NotificationLog> & { organizationId: string })[]): Promise<void> {
    if (logs.length === 0) return;

    const results = await Promise.all(
      logs.map(async (log) => {
        const emailResult = await this.sendEmail(log);
        return {
          ...log,
          to: log.to?.toLowerCase(),
          status: emailResult.status || (emailResult.success ? 'sent' : 'failed'),
          sentAt: emailResult.success ? new Date() : undefined,
          errorMessage: emailResult.error,
          isRead: false,
        };
      }),
    );

    const savedDocs = await this.notificationModel.insertMany(results);
    
    // Emit for real-time SSE
    savedDocs.forEach(doc => {
      this.eventEmitter.emit(NOTIFICATION_CREATED, doc);
    });
  }

  async findAll(orgId: string): Promise<NotificationLogDocument[]> {
    return this.notificationModel.find({ organizationId: orgId }).sort({ sentAt: -1 }).exec();
  }

  async findByRecipient(email: string): Promise<NotificationLogDocument[]> {
    return this.notificationModel.find({ to: email.toLowerCase() }).sort({ sentAt: -1 }).limit(50).exec();
  }

  async getUnreadCount(email: string): Promise<number> {
    return this.notificationModel.countDocuments({ to: email.toLowerCase(), isRead: false }).exec();
  }

  async markAsRead(id: string): Promise<void> {
    await this.notificationModel.findByIdAndUpdate(id, { isRead: true }).exec();
  }

  async markAllAsRead(email: string): Promise<void> {
    await this.notificationModel.updateMany({ to: email.toLowerCase(), isRead: false }, { isRead: true }).exec();
  }

  async delete(id: string): Promise<void> {
    await this.notificationModel.findByIdAndDelete(id).exec();
  }

  
private async sendEmail(
  log: Partial<NotificationLog>,
): Promise<{ success: boolean; error?: string; status?: string }> {
  const apiKey = this.configService.get<string>('BREVO_API_KEY');

  if (!apiKey) {
    this.logger.error('BREVO_API_KEY is not configured');
    return { success: false, error: 'Email API is not configured' };
  }

  if (!log.to || !log.subject) {
    this.logger.error('Email recipient or subject is missing');
    return { success: false, error: 'Email recipient or subject is missing' };
  }

  const from = this.configService.get<string>('SMTP_FROM')
    || this.configService.get<string>('SMTP_USER');

  if (!from) {
    this.logger.error('SMTP_FROM is not configured');
    return { success: false, error: 'Email sender is not configured' };
  }

  const appName = 'Meeting Minds';
  const frontendUrl =
    this.configService.get<string>('FRONTEND_BASE_URL')
    || 'http://localhost:5173';

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 24px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;">${appName}</h1>
      </div>
      <div style="padding: 32px 24px; color: #1e293b; line-height: 1.6;">
        <h2 style="margin-top: 0; font-size: 20px; font-weight: 700; color: #0f172a;">Hello,</h2>
       <p style="font-size: 16px;">${log.type === 'password-reset'
  ? 'We received a request to reset your password. Click the button below to choose a new password. This link expires in 30 minutes and can only be used once.'
  : (log.body ?? '')}</p>
        <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #f1f5f9; text-align: center;">
          <a href="${(log.type === 'invite' || log.type === 'password-reset') ? (log.body?.match(/https?:\/\/[^\s]+/)?.[0] || frontendUrl) : frontendUrl}"
             style="display: inline-block; background-color: ${log.type === 'invite' ? '#2f5b8f' : '#0f172a'}; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
            ${log.type === 'invite'
  ? 'Set Password & Activate'
  : log.type === 'password-reset'
    ? 'Reset Password'
    : 'Open Dashboard'}
          </a>
        </div>
      </div>
      <div style="background-color: #f8fafc; padding: 16px 24px; text-align: center; font-size: 12px; color: #64748b;">
        <p style="margin: 0;">This is an automated message from Meeting Minds. Please do not reply.</p>
        <p style="margin: 4px 0 0 0;">&copy; ${new Date().getFullYear()} Meeting Minds. All rights reserved.</p>
      </div>
    </div>
  `;

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: appName,
          email: from.match(/<([^>]+)>/)?.[1] ?? from,
        },
        to: [{ email: log.to }],
        subject: log.subject,
        textContent: log.body ?? '',
        htmlContent,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(
        `Brevo API failed (${response.status}): ${errorText}`,
      );
      return {
        success: false,
        error: `Brevo API returned HTTP ${response.status}`,
      };
    }

    const result = (await response.json()) as { messageId?: string };
    this.logger.log(
      `Email accepted by Brevo for ${log.to}; messageId=${result.messageId ?? 'not returned'}`,
    );

    return { success: true };
  } catch (error: any) {
    this.logger.error(`Failed to send email to ${log.to}: ${error.message}`);
    return { success: false, error: error.message };
  }
}
}

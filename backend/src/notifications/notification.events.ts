/**
 * Notification event types used by EventEmitter for real-time SSE streaming.
 */
export const NOTIFICATION_CREATED = 'notification.created';

export interface NotificationCreatedPayload {
  id: string;
  to: string;
  subject: string;
  body: string;
  type: string;
  status: string;
  organizationId: string;
  sentAt: Date;
  isRead: boolean;
}

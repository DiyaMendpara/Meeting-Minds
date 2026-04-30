import apiClient from '../apiClient';

export interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  type: string;
  status: string;
  sentAt: string;
  isRead: boolean;
}

export const notificationService = {
  async getMyNotifications(): Promise<EmailLog[]> {
    const response = await apiClient.get<EmailLog[]>('/notifications/me');
    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<{ count: number }>('/notifications/unread-count');
    return response.data.count;
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await apiClient.patch('/notifications/mark-all-read');
  }
};

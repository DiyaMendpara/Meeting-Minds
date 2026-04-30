import apiClient from '../apiClient';
import type { Meeting } from './meeting.service';
import type { Task } from './task.service';
import type { EmailLog } from './notification.service';

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  jobTitle?: string;
  status: 'active' | 'inactive';
  isActive: boolean;
  presenceStatus?: 'online' | 'away' | 'offline';
  lastActiveAt?: string;
  score?: number;
  completedOnTimeCount?: number;
  overdueCount?: number;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  orgId: string;
  organizationName: string;
  adminId: string;
  name?: string;
  email?: string;
  departments: string[];
  createdAt: string;
  updatedAt: string;
}

export const adminService = {
  async getEmployees(): Promise<Employee[]> {
    const response = await apiClient.get<Employee[]>('/admin/employees');
    return response.data;
  },

  async getOrg(): Promise<Organization> {
    const response = await apiClient.get<Organization>('/admin/organization');
    return response.data;
  },

  async updateOrg(orgData: Partial<Organization>): Promise<Organization> {
    const response = await apiClient.patch<Organization>('/admin/organization', orgData);
    return response.data;
  },

  async getMeetings(): Promise<Meeting[]> {
    const response = await apiClient.get<Meeting[]>('/admin/meetings');
    return response.data;
  },

  async getTasks(): Promise<Task[]> {
    const response = await apiClient.get<Task[]>('/admin/tasks');
    return response.data;
  },

  async updateUserStatus(email: string, isActive: boolean): Promise<void> {
    await apiClient.patch(`/admin/employees/${email}/status`, { isActive });
  },

  async getAllEmails(): Promise<EmailLog[]> {
    const response = await apiClient.get<EmailLog[]>('/admin/emails');
    return response.data;
  },

  async deleteEmail(id: string): Promise<void> {
    await apiClient.delete(`/admin/emails/${id}`);
  },

  async addEmployee(data: any): Promise<void> {
    await apiClient.post('/admin/employees', data);
  },

  async getStats(): Promise<any> {
    const response = await apiClient.get('/admin/stats');
    return response.data;
  },

  async getLeaderboard(): Promise<Employee[]> {
    const response = await apiClient.get<Employee[]>('/admin/leaderboard');
    return response.data;
  },

  async deleteEmployee(email: string): Promise<void> {
    await apiClient.delete(`/admin/employees/${email}`);
  }
};

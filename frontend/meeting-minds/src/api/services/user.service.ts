
import apiClient from '../apiClient';
import type { Employee } from './admin.service';
import type { User } from './auth.service';

export const userService = {
  async getProfile(): Promise<User> {
    const response = await apiClient.get<User>('/users/me');
    return response.data;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.patch<User>('/users/me', data);
    return response.data;
  },

  async getTeammates(): Promise<Employee[]> {
    const response = await apiClient.get<Employee[]>('/users/employees');
    return response.data;
  }
};

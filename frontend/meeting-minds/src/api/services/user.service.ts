
import apiClient from '../apiClient';
import type { User } from './auth.service';

export const userService = {
  async getProfile(): Promise<User> {
    const response = await apiClient.get<User>('/users/me');
    return response.data;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.patch<User>('/users/me', data);
    return response.data;
  }
};

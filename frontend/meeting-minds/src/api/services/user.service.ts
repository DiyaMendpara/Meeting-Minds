import apiClient from '../apiClient';
import type { Employee } from './admin.service';

export const userService = {
  async getProfile(): Promise<Employee> {
    const response = await apiClient.get<Employee>('/users/me');
    return response.data;
  },

  async updateProfile(data: Partial<Employee>): Promise<Employee> {
    const response = await apiClient.patch<Employee>('/users/me', data);
    return response.data;
  },

  async getTeammates(): Promise<Employee[]> {
    const response = await apiClient.get<Employee[]>('/users/employees');
    return response.data;
  }
};

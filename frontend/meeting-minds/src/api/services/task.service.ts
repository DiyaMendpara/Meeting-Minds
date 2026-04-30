import apiClient from '../apiClient';

export interface Task {
  id: string;
  _id?: string;
  title: string;
  description: string;
  assignedTo: string;
  assignees?: string[];
  assignmentMode?: 'solo' | 'collaborative';
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Completed' | 'Overdue';
  deadline: string;
  dueDate?: string;
  createdAt: string;
  isArchived?: boolean;
  meetingId?: string;
  subtasks?: { id: string; title: string; completed: boolean }[];
  completedDate?: string;
  assignedDate?: string;
  duration?: number;
  createdByRole?: string;
  scoreImpact?: number;
  scoreApplied?: boolean;
}

export const taskService = {
  async getAll(email?: string): Promise<Task[]> {
    const response = await apiClient.get<Task[]>(email ? `/tasks?email=${encodeURIComponent(email)}` : '/tasks');
    return response.data;
  },

  async getById(id: string): Promise<Task> {
    const response = await apiClient.get<Task>(`/tasks/${id}`);
    return response.data;
  },

  async create(data: Partial<Task>): Promise<Task> {
    const response = await apiClient.post<Task>('/tasks', data);
    return response.data;
  },

  async update(id: string, data: Partial<Task>): Promise<Task> {
    const response = await apiClient.patch<Task>(`/tasks/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
  },

  async archive(id: string): Promise<void> {
    await apiClient.post(`/tasks/${id}/archive`);
  },

  async bulkCreate(tasks: Partial<Task>[]): Promise<void> {
    await apiClient.post('/tasks/bulk', { tasks });
  }
};

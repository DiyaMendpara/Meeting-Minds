import apiClient from '../apiClient';

export interface Meeting {
  id: string;
  title: string;
  date: string;
  status: 'pending' | 'processed' | 'completed';
  meetingText: string;
  notes: string;
  fileIds: string[];
  aiSummary?: string;
  aiRecommendation?: string;
  structuredData?: {
    meetingTitle?: string;
    createdOn?: string;
    employeesInvolved: string[];
    deadlines: { label: string; dueDate?: string }[];
    totalTasks: number;
    sourceFiles: string[];
    rawInput: string;
    structuredText: string;
  };
}

export interface ExtractResponse {
  summary: string;
  recommendation: string;
  tasks: Array<{
    title: string;
    description: string;
    priority: 'Low' | 'Medium' | 'High';
    assignedTo?: string;
    deadline?: string;
  }>;
  detectionWarnings?: string[];
}

export const meetingService = {
  async getAll(): Promise<Meeting[]> {
    const response = await apiClient.get<Meeting[]>('/meetings');
    return response.data;
  },

  async getById(id: string): Promise<Meeting> {
    const response = await apiClient.get<Meeting>(`/meetings/${id}`);
    return response.data;
  },

  async upload(data: { title: string; date: string; notes: string; files?: File[] }): Promise<Meeting> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('date', data.date);
    formData.append('notes', data.notes);
    data.files?.forEach((file) => formData.append('files', file));

    const response = await apiClient.post<Meeting>('/meetings', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async extractTasks(meetingId: string): Promise<ExtractResponse> {
    const response = await apiClient.get<ExtractResponse>(`/meetings/${meetingId}/extract`);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/meetings/${id}`);
  }
};

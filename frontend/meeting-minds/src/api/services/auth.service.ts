import apiClient from '../apiClient';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  isActive: boolean;
  status?: 'active' | 'inactive';
  presenceStatus?: 'online' | 'away' | 'offline';
  lastActiveAt?: string;
  score?: number;
  avatarUrl?: string;
  organizationName?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  async signup(data: any): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/signup', data);
    return response.data;
  },

  async checkInviteStatus(email: string): Promise<{ isActive: boolean; exists: boolean }> {
    const response = await apiClient.get(`/auth/invite-status?email=${email}`);
    return response.data;
  },

  async activateAccount(email: string, password: string): Promise<void> {
    await apiClient.post('/auth/activate', { email, password });
  },

  async login(data: any): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  async logout(): Promise<void> {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  async forgotPassword(email: string, captchaToken?: string): Promise<{ success: boolean; resetToken?: string }> {
    const response = await apiClient.post('/auth/forgot-password', { email, captchaToken });
    return response.data;
  },

  async resetPassword(token: string, password: string): Promise<{ success: boolean }> {
    const response = await apiClient.post('/auth/reset-password', { token, password });
    return response.data;
  },

  async updatePresence(email: string, presenceStatus: 'online' | 'away' | 'offline'): Promise<void> {
    await apiClient.post('/auth/presence', { email, presenceStatus });
  },

  async changePassword(data: any): Promise<{ success: boolean }> {
    const response = await apiClient.post('/auth/change-password', data);
    return response.data;
  },

  getGoogleAuthUrl(intent: 'login' | 'signup' = 'login') {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    return `${baseUrl}/auth/google?intent=${intent}`;
  },

  getCurrentUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

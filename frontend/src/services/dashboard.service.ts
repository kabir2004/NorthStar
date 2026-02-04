import api from './api';
import { DashboardResponse } from '@/types/api.types';

export const dashboardService = {
  async getStats(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard/stats');
    return response.data;
  },
};

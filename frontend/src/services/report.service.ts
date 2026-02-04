import api from './api';
import { ReportResponse } from '@/types/api.types';

export const reportService = {
  async getSummary(startDate: string, endDate: string): Promise<ReportResponse> {
    const response = await api.get<ReportResponse>(
      `/reports/summary?start=${startDate}&end=${endDate}`
    );
    return response.data;
  },

  async getByCategory(startDate: string, endDate: string): Promise<ReportResponse> {
    const response = await api.get<ReportResponse>(
      `/reports/by-category?start=${startDate}&end=${endDate}`
    );
    return response.data;
  },

  async getMonthlyTrend(year?: number): Promise<ReportResponse> {
    const url = year ? `/reports/monthly-trend?year=${year}` : '/reports/monthly-trend';
    const response = await api.get<ReportResponse>(url);
    return response.data;
  },

  async exportPdf(startDate: string, endDate: string): Promise<Blob> {
    const response = await api.get(`/reports/export-pdf?start=${startDate}&end=${endDate}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

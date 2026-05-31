import apiClient from './client';

export interface AdminStats {
  totalFaqs: number;
  totalAnswers: number;
  unansweredCount: number;
  totalUsers: number;
  topCategories: { category: string; count: number }[];
}

export const fetchAdminStats = async (): Promise<AdminStats> => {
  const { data } = await apiClient.get<AdminStats>('/admin/stats');
  return data;
};

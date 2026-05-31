import apiClient from './client';

export interface FaqItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  subject?: string;
  branch?: string;
  semester?: number;
  tags: string[];
  author: { _id: string; name: string; reputation: number } | null;
  isAnonymous: boolean;
  upvotes: string[];
  downvotes: string[];
  views: number;
  answerCount: number;
  status: string;
  acceptedAnswer?: string;
  summary?: string;
  createdAt: string;
  updatedAt: string;
  upvoteCount?: number;
  relevanceScore?: number;
}

export interface PaginatedResponse {
  data: FaqItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FaqFilters {
  search?: string;
  category?: string;
  subject?: string;
  branch?: string;
  semester?: number;
  tags?: string[];
  page?: number;
  limit?: number;
  sort?: string;
}

export interface CreateFaqDto {
  title: string;
  description: string;
  category: string;
  subject?: string;
  branch?: string;
  semester?: number;
  tags?: string[];
  isAnonymous?: boolean;
}

export const fetchFaqs = async (filters: FaqFilters): Promise<PaginatedResponse> => {
  const params: Record<string, any> = { ...filters };
  if (params.tags?.length) params.tags = params.tags.join(',');
  const { data } = await apiClient.get<PaginatedResponse>('/faqs', { params });
  return data;
};

export const fetchFaqById = async (id: string): Promise<FaqItem> => {
  const { data } = await apiClient.get<FaqItem>(`/faqs/${id}`);
  return data;
};

export const fetchSimilarFaqs = async (query: string): Promise<FaqItem[]> => {
  if (!query || query.trim().length < 3) return [];
  const { data } = await apiClient.get<FaqItem[]>('/faqs/similar', {
    params: { query },
  });
  return data;
};

export const createFaq = async (dto: CreateFaqDto): Promise<FaqItem> => {
  const { data } = await apiClient.post<FaqItem>('/faqs', dto);
  return data;
};

export const upvoteFaq = async (id: string): Promise<{ upvotes: number; downvotes: number }> => {
  const { data } = await apiClient.post(`/faqs/${id}/upvote`);
  return data;
};

export const downvoteFaq = async (id: string): Promise<{ upvotes: number; downvotes: number }> => {
  const { data } = await apiClient.post(`/faqs/${id}/downvote`);
  return data;
};

export const fetchFaqsByUser = async (userId: string, page = 1, limit = 10): Promise<PaginatedResponse> => {
  const { data } = await apiClient.get<PaginatedResponse>(`/faqs/user/${userId}`, {
    params: { page, limit },
  });
  return data;
};

export const generateFaqSummary = async (id: string): Promise<{ summary: string }> => {
  const { data } = await apiClient.post<{ summary: string }>(`/faqs/${id}/generate-summary`);
  return data;
};

export const recordFaqView = async (id: string): Promise<void> => {
  await apiClient.post(`/faqs/${id}/view`);
};

export const updateFaq = async (id: string, dto: Partial<CreateFaqDto>): Promise<FaqItem> => {
  const { data } = await apiClient.patch<FaqItem>(`/faqs/${id}`, dto);
  return data;
};

export const deleteFaq = async (id: string): Promise<void> => {
  await apiClient.delete(`/faqs/${id}`);
};

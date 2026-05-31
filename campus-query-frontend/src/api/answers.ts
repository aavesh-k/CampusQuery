import apiClient from './client';

export interface AnswerItem {
  _id: string;
  faqId: string | { _id: string; title: string; category: string };
  answerText: string;
  author: { _id: string; name: string; reputation: number } | null;
  isAnonymous: boolean;
  upvotes: string[];
  downvotes: string[];
  isAccepted: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface CreateAnswerDto {
  answerText: string;
  isAnonymous?: boolean;
}

export const fetchAnswersByFaq = async (faqId: string): Promise<AnswerItem[]> => {
  const { data } = await apiClient.get<AnswerItem[]>(`/faqs/${faqId}/answers`);
  return data;
};

export const createAnswer = async (faqId: string, dto: CreateAnswerDto): Promise<AnswerItem> => {
  const { data } = await apiClient.post<AnswerItem>(`/faqs/${faqId}/answers`, dto);
  return data;
};

export const acceptAnswer = async (answerId: string): Promise<AnswerItem> => {
  const { data } = await apiClient.post<AnswerItem>(`/answers/${answerId}/accept`);
  return data;
};

export const upvoteAnswer = async (answerId: string): Promise<{ upvotes: number; downvotes: number }> => {
  const { data } = await apiClient.post(`/answers/${answerId}/upvote`);
  return data;
};

export const downvoteAnswer = async (answerId: string): Promise<{ upvotes: number; downvotes: number }> => {
  const { data } = await apiClient.post(`/answers/${answerId}/downvote`);
  return data;
};

export const fetchAnswersByUser = async (userId: string): Promise<AnswerItem[]> => {
  const { data } = await apiClient.get<AnswerItem[]>(`/answers/user/${userId}`);
  return data;
};

export const updateAnswer = async (answerId: string, dto: { answerText: string }): Promise<AnswerItem> => {
  const { data } = await apiClient.patch<AnswerItem>(`/answers/${answerId}`, dto);
  return data;
};

export const deleteAnswer = async (answerId: string): Promise<void> => {
  await apiClient.delete(`/answers/${answerId}`);
};

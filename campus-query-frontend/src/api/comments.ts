import apiClient from './client';

export interface CommentItem {
  _id: string;
  answerId: string;
  text: string;
  author: { _id: string; name: string } | null;
  createdAt: string;
}

export const fetchCommentsByAnswer = async (answerId: string): Promise<CommentItem[]> => {
  const { data } = await apiClient.get<CommentItem[]>(`/answers/${answerId}/comments`);
  return data;
};

export const createComment = async (answerId: string, text: string): Promise<CommentItem> => {
  const { data } = await apiClient.post<CommentItem>(`/answers/${answerId}/comments`, { text });
  return data;
};

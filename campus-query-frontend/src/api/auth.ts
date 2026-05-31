import apiClient from './client';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  branch?: string;
  semester?: number;
}

export interface AuthResponse {
  token: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
    branch?: string;
    semester?: number;
    reputation: number;
    savedFaqs?: string[];
    createdAt?: string;
  };
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
  branch?: string;
  semester?: number;
  reputation: number;
  savedFaqs: string[];
  createdAt: string;
}

export const loginApi = async (dto: LoginDto): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', dto);
  return data;
};

export const registerApi = async (dto: RegisterDto): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', dto);
  return data;
};

export const getMeApi = async (): Promise<UserProfile> => {
  const { data } = await apiClient.get<UserProfile>('/auth/me');
  return data;
};

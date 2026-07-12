import { apiClient } from '@/lib/axios';

export const loginUser = async (email: string, password: string) => {
  // FastAPI OAuth2 expects form data, not JSON
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await apiClient.post('/auth/login', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  return response.data; // { message: "...", role: "..." }
};

export const logoutUser = async () => {
  const response = await apiClient.post('/auth/logout');
  return response.data;
};
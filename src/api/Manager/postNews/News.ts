// src/api/News/ManagerNewsApi.ts
import api from '../../axios';

/* ============================
   Types
============================ */

export interface CreateNewsRequest {
  title: string;
  content: string;
  image?: File; // optional
}

export interface NewsResponse {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  createdAt: string;
}

/* ============================
   Create News (Manager)
============================ */

export const createNews = async (
  data: CreateNewsRequest
): Promise<NewsResponse> => {
  const formData = new FormData();

  formData.append('Title', data.title);
  formData.append('Content', data.content);

  if (data.image) {
    formData.append('Image', data.image);
  }

  const response = await api.post<NewsResponse>(
    '/Manager/news',
    formData
  );

  return response.data;
};

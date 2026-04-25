// src/api/PublicNewApi.ts
import api from '../../axios'; // <-- your centralized axios instance


const BACKEND_ORIGIN =
  (import.meta.env.VITE_API_BASE_URL as string)?.replace('/api', '') ||
  'http://localhost:5150';

// Define the news type
export interface NewsItem {
  id: string;
  title: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
}

/**
 * Fetch all news
 * No need to manually pass token; axios instance handles it
 */
export const fetchNews = async (): Promise<NewsItem[]> => {
  const response = await api.get<NewsItem[]>('/Guest/news');

  return response.data.map(item => ({
    ...item,
    imageUrl: item.imageUrl
      ? `${BACKEND_ORIGIN}${item.imageUrl}`
      : null,
  }));
};
/**
 * Optional: Fetch a single news item by ID
 */
export const fetchNewsById = async (id: string): Promise<NewsItem> => {
  try {
    const response = await api.get<NewsItem>(`/Guest/news/${id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching news by ID:', error.response?.data || error.message);
    throw new Error('Failed to fetch news item');
  }
};

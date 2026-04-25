import api from '../axios';
import type { AxiosError } from 'axios';

//   Helper: Extract Error Message
const getErrorMessage = (error: unknown): string => {
  if ((error as AxiosError).isAxiosError) {
    const axiosError = error as AxiosError<{
      message?: string;
    }>;

    return (
      axiosError.response?.data?.message ??
      axiosError.message ??
      'An unexpected server error occurred'
    );
  }
   return 'An unknown error occurred';
};

//  Dashboard APIs
export const getDashboardStats = async () => {
  try {
    const res = await api.get('/Admin/dashboard');
    return res.data;
  } catch (error) {
    const message = getErrorMessage(error);
    console.error('Failed to fetch dashboard stats:', message);
    throw new Error(message);
  }
};

export const getUserTrends = async () => {
  try {
    const res = await api.get('/Admin/dashboard/user-trends');
    return res.data;
  } catch (error) {
    const message = getErrorMessage(error);
    console.error('Failed to fetch user trends:', message);
    throw new Error(message);
  }
};

import axios from "axios";

const API_BASE_URL = "http://localhost:5150/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const ClaimApproveRejectApi = {
  approveByManager: async (claimId: string) => {
    const response = await apiClient.post(
      `/Manager/${claimId}/approve`,
      { approve: true }
    );
    return response.data;
  },
  rejectByManager: async (claimId: string, reason: string) => {
    const response = await apiClient.post(
      `/Manager/${claimId}/reject`,
      { rejectionReason: reason }
    );
    return response.data;
  },
};

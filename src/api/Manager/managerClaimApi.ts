import axios from 'axios';
// import { CustomerClaim } from '../../types/claims';

const API_BASE_URL = 'http://localhost:5150/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface ManagerClaimResponse {
  claimId: string;
  clientId: string;
  clientName: string;
  incidentDate: string;
  location: string;
  incidentType: string;
  proposedAmount: number;
  reviewedAt: string;
  reviewedByOperatorId: string;
  operatorName?: string;
}

export interface DetailedClaimResponse extends ManagerClaimResponse {
  // Add any additional fields from the detailed endpoint
  policyNumber?: string;
  description?: string;
  operatorNotes?: string;
  attachments?: string[];
  status?: string;
  amountRequested?: number;
  rejectionReason?: string;
}

export interface ManagerActionRequest {
  claimId: string;
  feedback?: string;
  action: 'Approve' | 'Reject' | 'SendBack';
}

export const managerClaimApi = {
  getPendingClaims: async (): Promise<ManagerClaimResponse[]> => {
    const response = await apiClient.get<ManagerClaimResponse[]>('/Manager/reviwed-pending');
    return response.data;
  },

  getAllClaims: async (): Promise<ManagerClaimResponse[]> => {
    const response = await apiClient.get<ManagerClaimResponse[]>('/Manager/claims');
    return response.data;
  },

  // NEW: Get detailed claim by ID
  getClaimDetails: async (claimId: string): Promise<DetailedClaimResponse> => {
    const response = await apiClient.get<DetailedClaimResponse>(`/Manager/reviewed/${claimId}`);
    return response.data;
  },

  updateClaimStatus: async (request: ManagerActionRequest): Promise<void> => {
    await apiClient.post('/Manager/review-action', request);
  },

  getApprovedClaims: async (): Promise<ManagerClaimResponse[]> => {
    const response = await apiClient.get<ManagerClaimResponse[]>('/Manager/manager-approved');
    return response.data;
  },

  getRejectedClaims: async (): Promise<ManagerClaimResponse[]> => {
    const response = await apiClient.get<ManagerClaimResponse[]>('/Manager/manager-rejected');
    return response.data;
  },

  getRejectedLifeClaims: async (): Promise<any[]> => {
    const response = await apiClient.get<any[]>('/Manager/life-claims/rejected');
    return response.data;
  },
};
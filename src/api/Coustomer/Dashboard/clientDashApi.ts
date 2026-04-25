import api from "../../axios";

/* -----------------------------
   Types
------------------------------ */
export interface ClientDashboardResponse {
  totalApplications: number;
  approvedApplications: number;
  motorPolicies: number;
  lifePolicies: number;
  totalPaidAmount: number;
}

/* -----------------------------
   API Call
------------------------------ */
export const getClientDashboard = async (): Promise<ClientDashboardResponse> => {
  try {
    const response = await api.get<ClientDashboardResponse>(
      "/Client/client-dashboard"
    );
    return response.data;
  } catch (error: any) {
    // Network error
    if (!error.response) {
      throw new Error("Network error — please check your connection.");
    }

    // Unauthorized
    if (error.response.status === 401) {
      throw new Error("Session expired. Please login again.");
    }

    // Forbidden
    if (error.response.status === 403) {
      throw new Error("You do not have permission to access this data.");
    }

    // Server-side message
    throw new Error(
      error.response.data?.message || "Failed to load dashboard data."
    );
  }
};

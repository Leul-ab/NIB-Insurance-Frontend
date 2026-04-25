
// src/api/Finance/financeOfficerApi.ts
import axios from "axios";

const BASE_URL = "http://localhost:5150/api/Finance";

// Types based on your API structure
export interface MotorApplication {
  id: string;
  customerName: string;
  policyType: string;
  premium: number;
  coverageAmount: number;
  submittedAt: string;
  status: "Pending" | "Accepted" | "Rejected" | "Edited" | "AwaitingPayment";
  notes?: string;
  // Add other motor-specific fields as needed
}

export interface FinanceAnalytics {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  totalRevenueImpact?: number;
}

// ============================================
// MOTOR APPLICATIONS (Pending Review)
// ============================================

/**
 * Get all motor applications pending FO approval
 */
export const getPendingMotorApplications = async (): Promise<MotorApplication[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/motor/pending`);
    return response.data;
  } catch (error: any) {
    console.error("Failed to fetch pending motor applications:", error);
    if (error.response) {
      console.error("Error response:", error.response.data);
      throw new Error(error.response.data.message || "Failed to fetch pending applications");
    }
    throw error;
  }
};

/**
 * Get all approved motor applications
 */
export const getApprovedMotorApplications = async (): Promise<MotorApplication[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/motor/approved`);
    return response.data;
  } catch (error: any) {
    console.error("Failed to fetch approved motor applications:", error);
    if (error.response) {
      console.error("Error response:", error.response.data);
      throw new Error(error.response.data.message || "Failed to fetch approved applications");
    }
    throw error;
  }
};

/**
 * Get all rejected motor applications
 */
export const getRejectedMotorApplications = async (): Promise<MotorApplication[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/motor/rejected`);
    return response.data;
  } catch (error: any) {
    console.error("Failed to fetch rejected motor applications:", error);
    if (error.response) {
      console.error("Error response:", error.response.data);
      throw new Error(error.response.data.message || "Failed to fetch rejected applications");
    }
    throw error;
  }
};

/**
 * Approve a motor application
 */
export const approveMotorApplication = async (id: string): Promise<void> => {
  try {
    await axios.post(`${BASE_URL}/motor/${id}/approve`);
  } catch (error: any) {
    console.error(`Failed to approve motor application ${id}:`, error);
    if (error.response) {
      console.error("Error response:", error.response.data);
      throw new Error(error.response.data.message || "Failed to approve application");
    }
    throw error;
  }
};

/**
 * Reject a motor application
 */
export const rejectMotorApplication = async (id: string, reason: string): Promise<void> => {
  try {
    await axios.post(`${BASE_URL}/motor/${id}/reject`, {
      message: reason
    });
  } catch (error: any) {
    console.error(`Failed to reject motor application ${id}:`, error);
    if (error.response) {
      console.error("Error response:", error.response.data);
      throw new Error(error.response.data.message || "Failed to reject application");
    }
    throw error;
  }
};

/**
 * Update motor application (FO can edit premium, coverage, notes)
 */
export const updateMotorApplication = async (
  id: string, 
  updates: { 
    premium?: number; 
    coverageAmount?: number; 
    notes?: string 
  }
): Promise<void> => {
  try {
    await axios.put(`${BASE_URL}/motor/${id}`, updates);
  } catch (error: any) {
    console.error(`Failed to update motor application ${id}:`, error);
    if (error.response) {
      console.error("Error response:", error.response.data);
      throw new Error(error.response.data.message || "Failed to update application");
    }
    throw error;
  }
};

// ============================================
// ANALYTICS
// ============================================

/**
 * Get finance analytics/summary
 * Note: You might need to create this endpoint or calculate from existing data
 */
export const getFinanceAnalytics = async (): Promise<FinanceAnalytics> => {
  try {
    // If you have a dedicated analytics endpoint:
    // const response = await axios.get(`${BASE_URL}/analytics`);
    // return response.data;
    
    // Otherwise, calculate from existing endpoints:
    const [pending, approved, rejected] = await Promise.all([
      getPendingMotorApplications(),
      getApprovedMotorApplications(),
      getRejectedMotorApplications()
    ]);

    const totalRevenueImpact = approved.reduce((sum, app) => sum + (app.premium || 0), 0);

    return {
      totalPending: pending.length,
      totalApproved: approved.length,
      totalRejected: rejected.length,
      pendingApplications: pending.length,
      approvedApplications: approved.length,
      rejectedApplications: rejected.length,
      totalRevenueImpact
    };
  } catch (error: any) {
    console.error("Failed to fetch finance analytics:", error);
    throw error;
  }
};

// ============================================
// CLIENT APPLICATIONS (Legacy - keep for compatibility)
// ============================================

/**
 * Get all applications (maps to motor applications for now)
 */
export const getApplications = async (): Promise<MotorApplication[]> => {
  return getPendingMotorApplications();
};

/**
 * Update application status
 */
export const updateApplicationStatus = async (
  id: string, 
  status: "Accepted" | "Rejected" | "AwaitingPayment", 
  notes?: string
): Promise<void> => {
  if (status === "Accepted") {
    await approveMotorApplication(id);
  } else if (status === "Rejected") {
    await rejectMotorApplication(id, notes || "No reason provided");
  }
  // Handle AwaitingPayment status if needed
};

/**
 * Edit application details
 */
export const editApplication = async (
  id: string, 
  updatedFields: { premium?: number; coverageAmount?: number; notes?: string }
): Promise<void> => {
  await updateMotorApplication(id, updatedFields);
};

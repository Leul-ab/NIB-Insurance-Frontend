// src/api/Operator/operatorTaskApi.ts
import axios from "axios";

const API_BASE_URL = "http://localhost:5150/api/Operator";

// =======================
// Type definitions
// =======================

export interface ApproveClaimRequest {
  approvedAmount: number;
}

export interface ReviewedClaim {
  claimId: string;
  approvedByOperatorId: string;
  status: string;
  approvedAmount: number;
  approvedAt: string;
}

export interface RejectClaimRequest {
  rejectionReason: string;
}

// =======================
// Approve a claim
// =======================

export const approveClaim = (
  claimId: string,
  data: ApproveClaimRequest,
  token: string
) => {
  return axios.post(
    `${API_BASE_URL}/${claimId}/review`,


    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};

// =======================
// Reject a claim
// =======================

export const rejectClaim = (
  claimId: string,
  data: RejectClaimRequest,
  token: string
) => {
  return axios.post(
    `${API_BASE_URL}/${claimId}/reject`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};

// =======================
// Get all reviewed claims
// =======================

export const getReviewedClaims = async (
  token: string
): Promise<ReviewedClaim[]> => {
  const response = await axios.get<ReviewedClaim[]>(
    `${API_BASE_URL}/reviewed`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  return response.data;
};

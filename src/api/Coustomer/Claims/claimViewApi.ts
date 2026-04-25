import api from "../../axios";
import type { AxiosError } from "axios";

export type ClaimType = "Motor" | "Life" | "Unknown";

export interface ClaimViewDto {
  claimId: string;
  clientId: string;

  motorInsuranceApplicationId: string | null;
  lifeInsuranceApplicationId: string | null;

  incidentDate: string;
  incidentTime: string;
  location: string;
  incidentType: string;
  description: string;

  evidenceImageUrls: string[];
  trafficPoliceReportPdfUrl: string | null;

  status: "Pending" | "Approved" | "Rejected" | "Paid" | string;
  createdAt: string;

  clientFirstName: string | null;
  clientFatherName: string | null;
  clientGrandFatherName: string | null;
  clientEmail: string | null;
}


export interface ClaimsByStatusResponse {
  pendingClaims: ClaimViewDto[];
  rejectedClaims: ClaimViewDto[];
  paidClaims: ClaimViewDto[];
} 



/**
 * Fetch all claims for the logged-in client
 */
export async function getClientClaims(): Promise<ClaimViewDto[]> {
  try {
    const response = await api.get<ClaimViewDto[]>("/Client/claims");
    return response.data;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    if (error.response?.status === 404) {
      return [];
    }
    throw err;
  }
}

/**
 * Infer claim type dynamically
 */
export function resolveClaimType(claim: ClaimViewDto): ClaimType {
  if (claim.motorInsuranceApplicationId) return "Motor";
  if (claim.lifeInsuranceApplicationId) return "Life";
  return "Unknown";
}


export async function getClientClaimsByStatus(): Promise<ClaimsByStatusResponse> {
  try {
    const response = await api.get<ClaimsByStatusResponse>("/Client/my-claims/by-status");
    return response.data;
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>;
    if (error.response?.status === 404) {
      return {
        pendingClaims: [],
        rejectedClaims: [],
        paidClaims: [],
      };
    }
    throw err;
  }
}

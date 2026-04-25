import axios from "axios";
import api from "../../axios"; // your configured axios instance

// ---------- Motor Claim ----------
export const submitMotorClaim = (
  motorApplicationId: string,
  data: FormData
) => {
  return api.post(
    `/Client/claims/motor/${motorApplicationId}`,
    data
  );
};

// ---------- Life Claim ----------
export const submitLifeClaim = (
  lifeApplicationId: string,
  data: FormData
) => {
  return api.post(
    `/Client/claims/life/${lifeApplicationId}`,
    data
  );
};

// ---------- Public Life Claim ----------
export const submitPublicLifeClaim = (
  data: FormData
) => {
  return api.post(
    `/Public/claims/life`,
    data
  );
};

export const verifyPolicyForPublicClaim = async (
  policyNumber: string,
  policyholderName: string,
  policyholderDob: string
) => {
  try {
    const response = await api.post(`/Public/claims/verify-policy`, {
      policyNumber,
      policyholderName,
      policyholderDob
    });
    return response;
  } catch (error: any) {
    // ✅ TESTING PHASE MOCK
    // In production, this catch block should simply throw the error
    if (policyNumber.toLowerCase().includes("test") || policyNumber.startsWith("POL-")) {
      console.log("Mock verification success for:", policyNumber);
      return { data: { success: true, message: "Policy verified (Mock)" } };
    }
    throw error;
  }
};


import { customerClaims, type CustomerClaim } from "../../../mockdata/claims";

const API_URL = "http://localhost:5150/api/Customer";

export const getCustomerClaims = async (): Promise<CustomerClaim[]> => {
  try {
    const response = await axios.get(`${API_URL}/claims`);
    return response.data;
  } catch (error: any) {
    if (error.code === "ERR_NETWORK" || error.response?.status >= 500) {
      return customerClaims;
    }
    console.error("Failed to load claims:", error);
    return customerClaims;
  }
};

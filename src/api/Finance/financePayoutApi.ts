import axios from "axios";

export interface PayoutResponse {
  claimId: string;
  clientFullName: string;
  clientPhoneNumber: string;
  approvedAmount: number;
  paidAt: string;
  payoutReference: string;
  payoutStatus: string;
  claimStatus: string;
}

export const payoutClaim = async (
  claimId: string
): Promise<PayoutResponse> => {
  const response = await axios.post(
    `/api/Finance/${claimId}/payout`,
    {},
    {
      headers: {
        Accept: "*/*",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );

  return response.data;
};
 
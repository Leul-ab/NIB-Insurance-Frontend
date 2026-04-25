import axios from "axios";

export interface PayoutHistory {
  claimId: string;
  clientFullName: string | null;
  clientPhoneNumber: string | null;
  receiverName?: string;
  receiverPhoneNumber?: string;
  claimDescription: string;
  claimType: string;
  incidentDate: string;
  approvedAmount: number;
  paidAt: string;
  payoutReference: string;
  payoutStatus: string;
}

export const getPayoutHistory = async (): Promise<PayoutHistory[]> => {
  const response = await axios.get("/api/Finance/payout-history", {
    headers: {
      Accept: "*/*",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  return response.data;
};

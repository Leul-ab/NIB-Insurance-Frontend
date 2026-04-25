import axios from "axios";

export interface ClientPayout {
  claimId: string;
  clientFullName: string;
  clientPhoneNumber: string;
  claimType: string;
  claimDescription: string;
  incidentDate: string;
  approvedAmount: number;
  paidAt: string;
  payoutReference: string;
  claimStatus: string;
  payoutStatus: string;
}

export const getMyPayouts = async (): Promise<ClientPayout[]> => {
  const response = await axios.get("/api/Client/my-payouts", {
    headers: {
      Accept: "*/*",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  return response.data;
};

import axios from "axios";

const API_BASE_URL = "http://localhost:5150/api/Client";

export interface ClientPayout {
  claimId: string;
  clientFullName: string;
  clientPhoneNumber: string;
  approvedAmount: number;
  paidAt: string;
  payoutReference: string;
  claimStatus: string;
  payoutStatus: string;
  claimDescription: string;
  incidentDate: string;
  claimType: string;
}

export const getMyPayouts = async (
  token: string
): Promise<ClientPayout[]> => {
  const response = await axios.get<ClientPayout[]>(
    `${API_BASE_URL}/my-payouts`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  return response.data;
};
 
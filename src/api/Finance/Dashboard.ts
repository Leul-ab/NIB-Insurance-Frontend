import axios from "axios";

const BASE_URL = "http://localhost:5150/api/Finance";


export interface FinanceDashboard {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  motorApplications: number;
  lifeApplications: number;
}
 

export const getFinanceDashboard = async (
  token: string
): Promise<FinanceDashboard> => {
  const response = await axios.get<FinanceDashboard>(
    `${BASE_URL}/finance-dashboard`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  return response.data;
};
 
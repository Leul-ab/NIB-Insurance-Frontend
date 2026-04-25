import axios from "axios";

export interface OperatorDashboardResponse {
  totalClaims: number;
  approvedByOperator: number;
  rejectedClaims: number;
  pendingClaims: number;
}

export const getOperatorDashboard = async (): Promise<OperatorDashboardResponse> => {
  const res = await axios.get(
    "http://localhost:5150/api/Operator/dashboard",
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        Accept: "application/json"
      }
    }
  );

  return res.data;
};

// import { customerClaims, type CustomerClaim } from "../../mockdata/claims";

// export const getClaims = async (): Promise<CustomerClaim[]> => {
//   await new Promise(res => setTimeout(res, 300));
//   return customerClaims;
// };

// export const updateClaimStatus = async (id: string, status: "Approved" | "Rejected" | "In Review", notes?: string): Promise<void> => {
//   await new Promise(res => setTimeout(res, 200));
//   const idx = customerClaims.findIndex(c => c.id === id);
//   if (idx !== -1) {
//     customerClaims[idx] = {
//       ...customerClaims[idx],
//       status,
//       notes: notes ?? customerClaims[idx].notes,
//       updatedOn: new Date().toISOString()
//     };
//   }
// };

// used for dashbard but remove it using others 
import axios from "../axios"; // use your configured axios instance

export interface OperatorDashboardResponse {
  totalClaims: number;
  approvedByOperator: number;
  rejectedClaims: number;
  pendingClaims: number;
}

export const getOperatorDashboard = async (): Promise<OperatorDashboardResponse> => {
  const res = await axios.get("/api/Operator/dashboard");
  return res.data;
};



import axios from "axios";

const API_URL = "/api/Finance";

const authHeader = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        Accept: "*/*",
    },
});

export interface ApprovedClaim {
    claimId: string;
    approvedByOperatorId: string;
    status: string;
    approvedAmount: number;
    approvedAt: string;
    clientFullName?: string;
    clientName?: string;
    fullName?: string;
    customerName?: string;
    clientPhoneNumber?: string;
    claimType?: string;
    claimDescription?: string;
}

// GET approved claims
export const getApprovedClaims = async (): Promise<ApprovedClaim[]> => {
    const res = await axios.get(`${API_URL}/approved-claims`, authHeader());
    return res.data;
};

// POST payout
export const payoutClaim = async (claimId: string) => {
    const res = await axios({
        method: 'POST',
        url: `${API_URL}/${claimId}/payout`,
        data: "",
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            Accept: "*/*",
            "Content-Type": "application/json"
        }
    });
    return res.data;
};

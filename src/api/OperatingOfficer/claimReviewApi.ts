import axios from "axios";

/* ================= CONFIG ================= */

const API_BASE = "http://localhost:5150/api";

function getAuthHeader() {
  const token = localStorage.getItem("token");
  return {
    Authorization: `Bearer ${token}`,
  };
}

/* ================= TYPES ================= */

export type ClaimStatus =
  | "Pending"
  | "In Review"
  | "OperatorApproved"
  | "OperatorRejected"
  | "SentBack"
  | "Approved"
  | "Rejected";

export interface CustomerClaim {
  id: string;
  claimNumber: string;
  type: "Motor" | "Life";
  policyName: string;
  policyNumber?: string;

  status: ClaimStatus;

  description: string;
  incidentDate: string;
  submittedOn: string;

  amountRequested: number;
  amountApproved?: number;

  notes?: string;
  rejectionReason?: string;
  managerFeedback?: string;

  attachments?: string[];
}

/* ================= MAPPER ================= */

function mapOperatorClaim(dto: any): CustomerClaim {
  const isMotor = !!dto.motorInsuranceApplicationId;

  return {
    id: dto.claimId,
    claimNumber: dto.claimId.slice(0, 8).toUpperCase(),
    type: isMotor ? "Motor" : "Life",

    policyName: isMotor
      ? "Motor Insurance Policy"
      : "Life Insurance Policy",

    status:
      dto.status === "Pending"
        ? "Submitted"
        : dto.status,

    description: dto.description ?? "N/A",
    incidentDate: dto.incidentDate,
    submittedOn: dto.createdAt,

    amountRequested: 0, // backend doesn't send it yet
    attachments: [
      ...(dto.evidenceImageUrls ?? []),
      dto.trafficPoliceReportPdfUrl,
      dto.deathCertificatePdf,
      dto.medicalReportPdf,
      dto.hospitalDischargeSummaryPdf,
    ].filter(Boolean),
  };
}

/* ================= API ================= */

/** GET: Operator Claims */
export async function getOperatorClaims(): Promise<CustomerClaim[]> {
  const res = await axios.get(
    `${API_BASE}/Operator/claims`,
    { headers: getAuthHeader() }
  );

  return res.data.map(mapOperatorClaim);
}

/** PATCH: Update claim status */
export async function updateOperatorClaimStatus(
  claimId: string,
  status: ClaimStatus,
  notes?: string,
  amountApproved?: number,
  rejectionReason?: string
) {
  await axios.patch(
    `${API_BASE}/Operator/claims/${claimId}`,
    {
      status,
      notes,
      amountApproved,
      rejectionReason,
    },
    { headers: getAuthHeader() }
  );
}

/** GET: Single Operator Claim by ID (View icon) */
export async function getOperatorClaimById(
  claimId: string
): Promise<CustomerClaim> {
  const res = await axios.get(
    `${API_BASE}/Operator/${claimId}/claims`,
    { headers: getAuthHeader() }
  );

  return mapOperatorClaim(res.data);
}

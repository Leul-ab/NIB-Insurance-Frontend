export interface CustomerClaim {
  id: string;
  claimNumber: string;
  type: string;
  policyName: string;
  amountRequested: number;
  amountApproved?: number;
  incidentDate: string;
  description: string;
  status: string;
  rejectionReason?: string;
  notes?: string;
  attachments?: string[];
  reviewedByOperatorId?: string;
  reviewedAt?: string;
  location?: string;
  incidentType?: string;
  clientName?: string;
  operatorName?: string;
}
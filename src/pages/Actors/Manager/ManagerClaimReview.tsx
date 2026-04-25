import React, { useEffect, useMemo, useState } from "react";
import { TableRow, TableCell } from "@mui/material";
import ReusableTable from "../../../components/Tables/ReusableTable";
import { CheckCircle, XCircle, FileText, Eye, Loader2 } from "lucide-react";
import { managerClaimApi } from "../../../api/Manager/managerClaimApi";
import { ClaimApproveRejectApi } from "../../../api/Manager/ClaimApproveReject";
import type { CustomerClaim } from "../../../type/managerclaims";

type FilterStatus = "All" | "Action Required" | "History" | "Approved by Manager" | "Rejected by Manager";


// Modal for feedback/rejection
const FeedbackModal: React.FC<{
    claim: CustomerClaim;
    onClose: () => void;
    onConfirm: (feedback: string) => void;
    title: string;
    placeholder: string;
    isRejection?: boolean;
}> = ({ claim, onClose, onConfirm, title, placeholder, isRejection }) => {
    const [feedback, setFeedback] = useState("");

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md bg-white rounded-xl border border-amber-200 shadow-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-full ${isRejection ? 'bg-red-100' : 'bg-amber-100'}`}>
                        {isRejection ? <XCircle className="w-6 h-6 text-red-600" /> : <Loader2 className="w-6 h-6 text-amber-600" />}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                        <p className="text-sm text-gray-500">Claim #{claim.claimNumber}</p>
                    </div>
                </div>

                <textarea
                    className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-amber-500 mb-4 outline-none"
                    rows={4}
                    placeholder={placeholder}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    autoFocus
                />

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            if (!feedback.trim()) {
                                alert("Please provide details.");
                                return;
                            }
                            onConfirm(feedback);
                        }}
                        className={`px-4 py-2 text-sm rounded-lg text-white transition-colors ${isRejection ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'}`}
                    >
                        Confirm Action
                    </button>
                </div>
            </div>
        </div>
    );
};

// Overlay for processing state
const ProcessingOverlay: React.FC<{ message: string }> = ({ message }) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-amber-600 animate-spin" />
            <p className="text-lg font-semibold text-gray-800">{message}</p>
            <p className="text-sm text-gray-500">Please wait while we process this request...</p>
        </div>
    </div>
);


// Loading state component for the modal
const LoadingModal: React.FC<{ claimId: string }> = ({ claimId }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-amber-200 shadow-xl p-8">
            <div className="flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-12 h-12 text-amber-600 animate-spin" />
                <div className="text-center">
                    <h3 className="text-lg font-bold text-gray-900">Loading Claim Details</h3>
                    <p className="text-sm text-gray-600 mt-1">Fetching details for claim #{claimId.substring(0, 8)}...</p>
                </div>
            </div>
        </div>
    </div>
);

// Updated DetailsModal with loading state
const DetailsModal: React.FC<{
    claim: CustomerClaim | null;
    isLoading?: boolean;
    onClose: () => void;
    onApprove: () => void;
    onReject: () => void;
    onSendBack: () => void;
}> = ({ claim, isLoading = false, onClose, onApprove, onReject, onSendBack }) => {
    if (isLoading && claim) {
        return <LoadingModal claimId={claim.id} />;
    }

    if (!claim) return null;

    const isOperatorApproved = claim.status === 'OperatorApproved';
    const isOperatorRejected = claim.status === 'OperatorRejected';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
            <div className="w-full max-w-4xl bg-white rounded-xl border border-amber-200 shadow-2xl my-8">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-amber-50 to-yellow-50 border-b border-amber-200 p-6 rounded-t-xl z-20">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-bold text-amber-900">Manager Review</h3>
                            <p className="text-amber-700 mt-1">Reviewing Claim #{claim.claimNumber}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Operator Decision Box */}
                    <div className={`mb-6 p-4 rounded-xl border ${isOperatorApproved ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                        }`}>
                        <h4 className={`text-lg font-bold ${isOperatorApproved ? 'text-green-800' : 'text-red-800'
                            } mb-2`}>
                            Operator Decision: {isOperatorApproved ? 'Approved' : 'Rejected'}
                        </h4>
                        {isOperatorApproved && (
                            <p className="text-green-900">
                                Amount Proposed: <strong>${claim.amountApproved?.toLocaleString()}</strong>
                            </p>
                        )}
                        {isOperatorRejected && (
                            <p className="text-red-900">
                                Rejection Reason: "{claim.rejectionReason}"
                            </p>
                        )}History
                        {claim.notes && (
                            <p className="text-gray-600 text-sm mt-2 italic">Operator Notes: {claim.notes}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-6">
                            <div className="bg-gray-50 border border-gray-100 rounded-xl p-5">
                                <h4 className="font-semibold text-gray-800 mb-4">Claim Information</h4>
                                <div className="space-y-3">
                                    <DetailItem label="Claim ID" value={claim.id} />
                                    <DetailItem label="Client" value={claim.clientName} />
                                    <DetailItem label="Amount Requested" value={`$${claim.amountRequested.toLocaleString()}`} />
                                    <DetailItem label="Proposed Amount" value={`$${claim.amountApproved?.toLocaleString() || 'N/A'}`} />
                                    <DetailItem label="Incident Date" value={new Date(claim.incidentDate).toLocaleDateString()} />
                                    <DetailItem label="Location" value={claim.location} />
                                    <DetailItem label="Incident Type" value={claim.incidentType} />
                                </div>
                            </div>

                            <div className="border border-gray-200 rounded-xl p-5">
                                <h4 className="font-semibold text-gray-800 mb-4">Description</h4>
                                <p className="text-gray-700 whitespace-pre-wrap">{claim.description}</p>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div className="border border-gray-200 rounded-xl p-5">
                                <h4 className="font-semibold text-gray-800 mb-4">Review Details</h4>
                                <div className="space-y-3">
                                    <DetailItem
                                        label="Reviewed By Operator"
                                        value={claim.operatorName || (claim.reviewedByOperatorId ? `Operator ID: ${claim.reviewedByOperatorId.substring(0, 8)}...` : 'N/A')}
                                    />
                                    <DetailItem
                                        label="Reviewed At"
                                        value={claim.reviewedAt ? new Date(claim.reviewedAt).toLocaleString() : 'N/A'}
                                    />
                                </div>
                            </div>
                            {claim.attachments && claim.attachments.length > 0 && (
                                <div className="border border-gray-200 rounded-xl p-5">
                                    <h4 className="font-semibold text-gray-800 mb-4">Attachments</h4>
                                    <div className="space-y-2">
                                        {claim.attachments.map((attachment, index) => (
                                            <div key={index} className="flex items-center gap-2 text-sm">
                                                <FileText className="w-4 h-4 text-gray-500" />
                                                <span className="text-gray-700">{attachment}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer with Actions */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-xl z-20">
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                            Close
                        </button>

                        {claim.status !== 'ManagerApproved' && (
                            <>
                                {isOperatorApproved && (
                                    <>
                                        <button
                                            onClick={onSendBack}
                                            className="px-5 py-2.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors"
                                        >
                                            Reject & Send Back
                                        </button>
                                        <button
                                            onClick={onApprove}
                                            className="px-5 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors flex items-center gap-2"
                                        >
                                            <CheckCircle className="w-5 h-5" />
                                            Approve By Manager
                                        </button>
                                    </>
                                )}

                                {isOperatorRejected && (
                                    <>
                                        <button
                                            onClick={onSendBack}
                                            className="px-5 py-2.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors"
                                        >
                                            Disagree (Send Back)
                                        </button>
                                        <button
                                            onClick={onApprove}
                                            className="px-5 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center gap-2"
                                        >
                                            <XCircle className="w-5 h-5" />
                                            Confirm Rejection
                                        </button>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0">
        <span className="text-sm font-medium text-gray-600">{label}</span>
        <span className="text-sm text-gray-900 text-right max-w-xs">{value}</span>
    </div>
);

// Updated mapping function for detailed claim
const mapApiToClaim = (apiClaim: any, defaultStatus?: string): CustomerClaim => {
    const isLife = !!apiClaim.lifeInsuranceApplicationId;

    return {
        id: apiClaim.claimId,
        claimNumber: `CLM-${apiClaim.claimId.substring(0, 8).toUpperCase()}`,
        type: isLife ? "Life" : (apiClaim.incidentType || "Motor"),
        policyName: isLife ? "Life Insurance" : "Motor Insurance",
        amountRequested: apiClaim.amountRequested || apiClaim.proposedAmount || 0,
        amountApproved: apiClaim.proposedAmount || apiClaim.approvedAmount,
        incidentDate: apiClaim.incidentDate,
        description: apiClaim.description || `Incident at ${apiClaim.location || 'N/A'}. Type: ${apiClaim.incidentType || 'N/A'}`,
        status: defaultStatus || apiClaim.status || 'OperatorApproved',
        clientName: apiClaim.clientName || `${apiClaim.clientFirstName || ''} ${apiClaim.clientFatherName || ''}`.trim() || 'N/A',
        location: apiClaim.location || 'N/A',
        incidentType: apiClaim.incidentType || (isLife ? 'Life Claim' : 'N/A'),
        reviewedAt: apiClaim.reviewedAt,
        reviewedByOperatorId: apiClaim.reviewedByOperatorId,
        operatorName: apiClaim.operatorName,
        attachments: apiClaim.attachments || [],
        notes: apiClaim.operatorNotes || '',
        rejectionReason: apiClaim.rejectionReason || ''
    };
};

const ManagerClaimReview: React.FC = () => {
    const [claims, setClaims] = useState<CustomerClaim[]>([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState<FilterStatus>("Action Required");
    const [detailsFor, setDetailsFor] = useState<CustomerClaim | null>(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingMessage, setProcessingMessage] = useState("");

    const [feedbackFor, setFeedbackFor] = useState<{ claim: CustomerClaim, type: 'SendBack' | 'Reject' } | null>(null);

    const fetchClaims = async () => {
        setLoading(true);
        try {
            let mappedClaims: CustomerClaim[] = [];

            if (filter === "Approved by Manager") {
                const apiClaims = await managerClaimApi.getApprovedClaims();
                mappedClaims = apiClaims.map(claim => mapApiToClaim(claim, 'ManagerApproved'));
            } else if (filter === "Action Required") {
                const apiClaims = await managerClaimApi.getPendingClaims();
                mappedClaims = apiClaims.map(claim => mapApiToClaim(claim));
            } else {
                // For "All" and "History", fetch all statuses and combine
                const [pendingApi, approvedApi, rejectedApi, rejectedLifeApi] = await Promise.all([
                    managerClaimApi.getPendingClaims(),
                    managerClaimApi.getApprovedClaims(),
                    managerClaimApi.getRejectedClaims(),
                    managerClaimApi.getRejectedLifeClaims()
                ]);

                const pendingMapped = pendingApi.map(claim => mapApiToClaim(claim));
                const approvedMapped = approvedApi.map(claim => mapApiToClaim(claim, 'ManagerApproved'));
                const rejectedMapped = rejectedApi.map(claim => mapApiToClaim(claim, 'ManagerRejected'));
                const rejectedLifeMapped = rejectedLifeApi.map(claim => mapApiToClaim(claim, 'ManagerRejected'));

                mappedClaims = [...pendingMapped, ...approvedMapped, ...rejectedMapped, ...rejectedLifeMapped];
            }

            setClaims(mappedClaims);
        } catch (error: any) {
            console.error("Failed to fetch claims:", error);
            alert(`Error fetching claims: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClaims();
    }, [filter]);

    // NEW: Function to fetch detailed claim data
    const fetchClaimDetails = async (claimId: string) => {
        setIsLoadingDetails(true);
        try {
            const detailedClaim = await managerClaimApi.getClaimDetails(claimId);
            const mappedClaim = mapApiToClaim(detailedClaim);
            setDetailsFor(mappedClaim);
        } catch (error: any) {
            console.error("Failed to fetch claim details:", error);
            alert(`Error fetching claim details: ${error.message}`);
            setDetailsFor(null);
        } finally {
            setIsLoadingDetails(false);
        }
    };

    // NEW: Handle view details click
    const handleViewDetails = async (claim: CustomerClaim) => {
        // First set the basic claim data for immediate display
        setDetailsFor(claim);
        // Then fetch detailed data
        await fetchClaimDetails(claim.id);
    };

    useEffect(() => {
        fetchClaims();
    }, []);

    const filtered = useMemo(() => {
        if (filter === "All") return claims;
        if (filter === "Action Required") {
            return claims.filter(c => c.status === "OperatorApproved" || c.status === "OperatorRejected");
        }
        if (filter === "Approved by Manager") {
            return claims.filter(c => c.status === "ManagerApproved");
        }
        if (filter === "Rejected by Manager") {
            return claims.filter(c => c.status === "ManagerRejected");
        }
        return claims.filter(c => c.status !== "OperatorApproved" && c.status !== "OperatorRejected" && c.status !== "ManagerApproved" && c.status !== "ManagerRejected");
    }, [claims, filter]);


    const handleApprove = async (claim: CustomerClaim) => {
        setIsProcessing(true);
        setProcessingMessage("Approving claim...");
        try {
            await ClaimApproveRejectApi.approveByManager(claim.id);

            await fetchClaims();
            setDetailsFor(null);
            alert("Claim approved successfully by Manager.");
        } catch (error: any) {
            console.error("Approve failed:", error);
            alert(error.response?.data?.message || "Approval failed");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReject = async (claim: CustomerClaim, feedback: string) => {
        setIsProcessing(true);
        setProcessingMessage("Rejecting claim...");
        try {
            await ClaimApproveRejectApi.rejectByManager(claim.id, feedback);
            await fetchClaims();
            setFeedbackFor(null);
            setDetailsFor(null);
            alert("Claim rejected.");
        } catch (error: any) {
            console.error("Failed to reject claim:", error);
            alert(error.response?.data?.message || "Rejection failed");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSendBack = async (claim: CustomerClaim, feedback: string) => {
        setIsProcessing(true);
        setProcessingMessage("Returning claim for review...");
        try {
            // If there's no specific send-back endpoint, use reject with specific context or reason
            await ClaimApproveRejectApi.rejectByManager(claim.id, `REVIEW_REQUEST: ${feedback}`);
            await fetchClaims();
            setFeedbackFor(null);
            setDetailsFor(null);
            alert("Claim returned to Operator.");
        } catch (error: any) {
            console.error("Failed to return claim:", error);
            alert(error.response?.data?.message || "Return failed");
        } finally {
            setIsProcessing(false);
        }
    };


    const columns = [
        { label: "Claim #", key: "claimNumber" },
        { label: "Client", key: "clientName" },
        { label: "Amount", key: "amountRequested" },
        { label: "Operator Decision", key: "status" },
        { label: "Actions", key: "actions", align: "center" as const },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50 p-6">
            <div className="bg-white rounded-xl shadow-sm border border-amber-200 mb-6 p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-700 to-amber-900 bg-clip-text text-transparent">Manager Verification</h1>
                <p className="text-amber-700">Double-check operator decisions before final processing.</p>

                <div className="mt-4 flex flex-wrap gap-2">
                    {["All", "Action Required", "History", "Approved by Manager", "Rejected by Manager"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f as FilterStatus)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                ? 'bg-amber-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

            </div>

            <div className="bg-white rounded-xl shadow-sm border border-amber-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center">
                        <div className="inline-flex items-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Loading claims...
                        </div>
                    </div>
                ) : (
                    <ReusableTable
                        columns={columns}
                        data={filtered}
                        renderRow={(row: CustomerClaim) => (
                            <TableRow key={row.id} className="hover:bg-gray-50">
                                <TableCell className="font-medium">{row.claimNumber}</TableCell>
                                <TableCell>{row.clientName}</TableCell>
                                <TableCell>
                                    {row.amountApproved ? (
                                        <span className="text-green-600 font-bold">${row.amountApproved.toLocaleString()}</span>
                                    ) : (
                                        <span>${row.amountRequested.toLocaleString()}</span>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${row.status === 'OperatorApproved' ? 'bg-green-100 text-green-800' :
                                        row.status === 'OperatorRejected' ? 'bg-red-100 text-red-800' :
                                            row.status === 'ManagerApproved' ? 'bg-green-100 text-green-800' :
                                                row.status === 'ManagerRejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-gray-100 text-gray-800'
                                        }`}>
                                        {row.status === 'OperatorApproved' ? 'Approved by Operator' :
                                            row.status === 'OperatorRejected' ? 'Rejected by Operator' :
                                                row.status === 'ManagerApproved' ? 'Approved by Manager' :
                                                    row.status === 'ManagerRejected' ? 'Rejected by Manager' :
                                                        row.status}
                                    </span>
                                </TableCell>

                                <TableCell className="text-center">
                                    <div className="flex justify-center gap-1">
                                        {/* Updated: Use handleViewDetails instead of directly setting details */}
                                        <button
                                            onClick={() => handleViewDetails(row)}
                                            className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
                                            title="View Details"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>

                                        {row.status !== 'ManagerApproved' && (row.status === 'OperatorApproved' || row.status === 'OperatorRejected') && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(row)}
                                                    className="px-3 py-1.5 rounded-lg bg-green-100 hover:bg-green-200 text-green-700 transition-colors flex items-center gap-1.5"
                                                    title="Approve By Manager"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (row.status === 'OperatorApproved') {
                                                            setFeedbackFor({ claim: row, type: 'Reject' });
                                                        } else {
                                                            setFeedbackFor({ claim: row, type: 'SendBack' });
                                                        }
                                                    }}
                                                    className="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 transition-colors flex items-center gap-1.5"
                                                    title={row.status === 'OperatorApproved' ? "Reject & Send Back" : "Disagree & Send Back"}
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    />
                )}
                {!loading && filtered.length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                        No claims found requiring attention.
                    </div>
                )}
            </div>

            {detailsFor && (
                <DetailsModal
                    claim={detailsFor}
                    isLoading={isLoadingDetails}
                    onClose={() => setDetailsFor(null)}
                    onApprove={() => handleApprove(detailsFor)}
                    onReject={() => {
                        setFeedbackFor({ claim: detailsFor, type: 'Reject' });
                    }}
                    onSendBack={() => {
                        setFeedbackFor({ claim: detailsFor, type: 'SendBack' });
                    }}
                />
            )}

            {feedbackFor && (
                <FeedbackModal
                    claim={feedbackFor.claim}
                    onClose={() => setFeedbackFor(null)}
                    onConfirm={(feedback) => {
                        if (feedbackFor.type === 'Reject') {
                            handleReject(feedbackFor.claim, feedback);
                        } else {
                            handleSendBack(feedbackFor.claim, feedback);
                        }
                    }}
                    title={feedbackFor.type === 'Reject' ? "Reject & Return" : "Send Back for Review"}
                    placeholder={feedbackFor.type === 'Reject'
                        ? "Why are you rejecting this request? (Sent to Operator)"
                        : "Why do you disagree? (Sent to Operator)"}
                    isRejection={feedbackFor.type === 'Reject'}
                />
            )}

            {isProcessing && <ProcessingOverlay message={processingMessage} />}

        </div>
    );
};

export default ManagerClaimReview;
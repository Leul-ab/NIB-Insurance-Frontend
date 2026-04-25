import React, { useEffect, useMemo, useState } from "react";
import { TableRow, TableCell } from "@mui/material";
import ReusableTable from "../../../components/Tables/ReusableTable";
import { Search, CheckCircle, XCircle, FileText, StickyNote, Calendar, Eye, DollarSign, AlertCircle, Download, Image as ImageIcon, Grid, List, Filter } from "lucide-react";
import {
  getOperatorClaims,
  updateOperatorClaimStatus,
  getOperatorClaimById,
  type CustomerClaim,
} from "../../../api/OperatingOfficer/claimReviewApi";

// Import the new operator task API
import {
  approveClaim,
  rejectClaim,
} from "../../../api/OperatingOfficer/operatorTaskApi";

type FilterStatus = "All" | "Submitted" | "In Review" | "OperatorApproved" | "OperatorRejected" | "SentBack" | "Approved" | "Rejected";

// Helper function to get authentication token (you might need to adjust this based on your auth setup)
const getAuthToken = (): string => {
  // Get token from localStorage or your auth context
  return localStorage.getItem("token") || "";
};

// Notes Modal - Simplified version
const NotesModal: React.FC<{ claim: CustomerClaim | null; onClose: () => void; onSaved: () => void; }> = ({ claim, onClose, onSaved }) => {
  const [notes, setNotes] = useState<string>(claim?.notes ?? "");

  useEffect(() => {
    setNotes(claim?.notes ?? "");
  }, [claim]);

  const save = async () => {
    if (!claim) return;
    await updateOperatorClaimStatus(claim.id, claim.status as any, notes);
    onSaved();
  };

  if (!claim) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg bg-white rounded-xl border border-amber-200 shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-amber-900">Add Notes</h3>
          <button onClick={onClose} className="px-3 py-1 rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50">Close</button>
        </div>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={6}
          className="w-full border border-amber-200 rounded-lg p-2 text-sm focus:ring-1 focus:ring-amber-500"
          placeholder="Enter notes about this claim..."
        />
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50">Cancel</button>
          <button onClick={save} className="px-4 py-2 text-sm rounded-lg bg-amber-500 text-white hover:bg-amber-600">Save Notes</button>
        </div>
      </div>
    </div>
  );
};

// Helper component for detail items
const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between items-start py-2 border-b border-gray-100 last:border-0">
    <span className="text-sm font-medium text-gray-600">{label}</span>
    <span className="text-sm text-gray-900 text-right max-w-xs">{value}</span>
  </div>
);

// Debug Image Component
const DebugImage: React.FC<{ url: string; index: number }> = ({ url, index }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  const fullUrl = url.startsWith('http') ? url : `http://localhost:5150${url}`;

  console.log(`DebugImage ${index}:`, {
    originalUrl: url,
    fullUrl,
    loading,
    error,
    dimensions
  });

  return (
    <div className="border border-gray-200 rounded-lg p-3 flex flex-col items-center hover:bg-gray-50 transition-colors">
      <div className="w-full h-48 flex items-center justify-center bg-gray-50 rounded overflow-hidden mb-2 relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        )}
        {error ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 p-4">
            <ImageIcon className="w-12 h-12 text-red-400 mb-2" />
            <span className="text-red-500 text-sm text-center">Failed to load image</span>
            <span className="text-red-400 text-xs mt-1">{error}</span>
          </div>
        ) : (
          <img
            src={fullUrl}
            alt={`Evidence ${index + 1}`}
            className="max-h-full max-w-full object-contain"
            crossOrigin="anonymous"
            onLoad={(e) => {
              setLoading(false);
              const img = e.target as HTMLImageElement;
              setDimensions({
                width: img.naturalWidth,
                height: img.naturalHeight
              });
              console.log(`Image ${index} loaded successfully:`, {
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
                src: img.src
              });
            }}
            onError={(e) => {
              setLoading(false);
              setError("Image failed to load");
              console.error(`Failed to load image ${index}:`, fullUrl, e);
            }}
            style={{
              display: loading ? 'none' : 'block',
              border: '1px solid #e5e7eb'
            }}
          />
        )}
      </div>
      <p className="text-sm font-medium text-gray-700 truncate mb-1">
        {url.split("/").pop()}
      </p>
      {dimensions && (
        <p className="text-xs text-gray-500">
          {dimensions.width} × {dimensions.height}px
        </p>
      )}
      <a
        href={fullUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-blue-600 hover:underline mt-1 font-medium"
        onClick={(e) => {
          e.stopPropagation();
          console.log(`Opening image ${index} in new tab:`, fullUrl);
        }}
      >
        Open in new tab →
      </a>
    </div>
  );
};

const FeedbackToast: React.FC<{
  type: "success" | "error";
  message: string;
  onClose: () => void;
}> = ({ type, message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/30">
      <div
        className={`animate-scaleFade rounded-2xl px-8 py-6 shadow-2xl flex flex-col items-center gap-3
        ${type === "success"
            ? "bg-green-500 text-white"
            : "bg-red-500 text-white"
          }`}
      >
        {type === "success" ? (
          <CheckCircle className="w-14 h-14 animate-pop" />
        ) : (
          <XCircle className="w-14 h-14 animate-pop" />
        )}
        <p className="text-lg font-semibold text-center">{message}</p>
      </div>
    </div>
  );
};

// Card View Component - Mobile optimized with icons only
// Card View Component - Mobile optimized with icons only (no labels)
const ClaimCard: React.FC<{
  claim: CustomerClaim;
  onViewDetails: (id: string) => void;
  onNotesClick: (claim: CustomerClaim) => void;
  onMarkInReview: (id: string) => void;
  onApproveClick: (claim: CustomerClaim) => void;
  onRejectClick: (claim: CustomerClaim) => void;
  viewLoading: string | null;
}> = ({ claim, onViewDetails, onNotesClick, onMarkInReview, onApproveClick, onRejectClick, viewLoading }) => {
  const canAct = claim.status === 'Submitted' || claim.status === 'In Review' || claim.status === 'SentBack';
  const isOperatorApproved = claim.status === 'OperatorApproved';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-amber-900 truncate">{claim.claimNumber}</h3>
          <p className="text-sm text-amber-700 truncate">{claim.policyName}</p>
        </div>
        <div className="flex-shrink-0 ml-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${claim.status.includes('Approved') ? 'bg-green-100 text-green-800' :
            claim.status.includes('Rejected') ? 'bg-red-100 text-red-800' :
              claim.status === 'Submitted' || claim.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                claim.status === 'SentBack' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
            }`}>
            {claim.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <p className="text-xs text-gray-500">Type</p>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${claim.type === "Motor" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"}`}>
            {claim.type}
          </span>
        </div>
        <div>
          <p className="text-xs text-gray-500">Submitted</p>
          <p className="text-sm font-medium">{new Date(claim.submittedOn).toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Amount</p>
          <p className="text-sm font-medium">${claim.amountRequested.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Status</p>
          <div className="flex items-center gap-1">
            {isOperatorApproved && (
              <CheckCircle className="w-4 h-4 text-green-600" title="Operator Approved" />
            )}
          </div>
        </div>
      </div>

      {/* Action buttons - Mobile optimized with icons only (no text labels) */}
      <div className="pt-4 border-t border-amber-100">
        <div className="flex flex-wrap gap-2 justify-center">
          <button
            onClick={() => onViewDetails(claim.id)}
            disabled={viewLoading === claim.id}
            className="p-2.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center"
            title="View Details"
          >
            {viewLoading === claim.id ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700"></div>
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={() => onNotesClick(claim)}
            className="p-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-700 transition-colors flex items-center justify-center"
            title="Add Notes"
          >
            <StickyNote className="w-5 h-5" />
          </button>

          {canAct && (
            <>
              <button
                onClick={() => onMarkInReview(claim.id)}
                className="p-2.5 rounded-lg bg-yellow-100 hover:bg-yellow-200 text-yellow-700 transition-colors flex items-center justify-center"
                title="Mark In Review"
              >
                <FileText className="w-5 h-5" />
              </button>
              <button
                onClick={() => onApproveClick(claim)}
                className="p-2.5 rounded-lg bg-green-100 hover:bg-green-200 text-green-700 transition-colors flex items-center justify-center"
                title="Approve"
              >
                <CheckCircle className="w-5 h-5" />
              </button>
              <button
                onClick={() => onRejectClick(claim)}
                className="p-2.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 transition-colors flex items-center justify-center"
                title="Reject"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
const OperatingOfficerClaimReview: React.FC = () => {
  const [claims, setClaims] = useState<CustomerClaim[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<FilterStatus>("All");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [notesFor, setNotesFor] = useState<CustomerClaim | null>(null);
  const [detailsFor, setDetailsFor] = useState<CustomerClaim | null>(null);
  const [approveFor, setApproveFor] = useState<CustomerClaim | null>(null);
  const [rejectFor, setRejectFor] = useState<CustomerClaim | null>(null);
  const [imageDebugInfo, setImageDebugInfo] = useState<string[]>([]);
  const [approveLoading, setApproveLoading] = useState(false);
  const [rejectLoading, setRejectLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const data = await getOperatorClaims();
      setClaims(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleViewDetails = async (claimId: string) => {
    setViewLoading(claimId);
    try {
      const fullClaim = await getOperatorClaimById(claimId);
      console.log("FULL Claim details loaded:", fullClaim);
      console.log("ALL Claim properties:", Object.keys(fullClaim));

      // Check for evidenceImageUrls property
      const hasEvidenceUrls = 'evidenceImageUrls' in fullClaim;
      const evidenceUrls = fullClaim.evidenceImageUrls;
      const trafficReportUrl = fullClaim.trafficPoliceReportPdfUrl;
      const deathCertUrl = fullClaim.deathCertificatePdf;

      console.log("Has evidenceImageUrls property:", hasEvidenceUrls);
      console.log("evidenceImageUrls value:", evidenceUrls);
      console.log("trafficPoliceReportPdfUrl:", trafficReportUrl);
      console.log("deathCertificatePdf:", deathCertUrl);
      console.log("Claim type:", fullClaim.type);

      // Check if evidenceImageUrls exists and is an array
      if (evidenceUrls && Array.isArray(evidenceUrls)) {
        console.log("Processing evidenceImageUrls:", evidenceUrls);
        const debugInfo = evidenceUrls.map((url, i) => {
          const fullUrl = url.startsWith('http') ? url : `http://localhost:5150${url}`;
          return `Image ${i}: ${url} -> ${fullUrl}`;
        });
        setImageDebugInfo(debugInfo);
      } else {
        console.log("evidenceImageUrls is undefined or not an array:", evidenceUrls);
        setImageDebugInfo(["No evidenceImageUrls found in response"]);
      }

      setDetailsFor(fullClaim);
    } catch (error) {
      console.error("Failed to load claim details", error);
      alert("Failed to load claim details");
    } finally {
      setViewLoading(null);
    }
  };

  // Get all unique statuses from claims
  const allStatuses = useMemo(() => {
    const statuses = new Set<string>();
    claims.forEach(claim => statuses.add(claim.status));
    return ['All', ...Array.from(statuses)].filter(s => s !== 'All');
  }, [claims]);

  const filtered = useMemo(() => {
    return claims.filter(c => {
      const matchesText = `${c.claimNumber} ${c.policyName}`.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = status === "All" ? true : c.status === status;
      const submitted = new Date(c.submittedOn).getTime();
      const fromOk = dateFrom ? submitted >= new Date(dateFrom).getTime() : true;
      const toOk = dateTo ? submitted <= new Date(dateTo).getTime() : true;
      return matchesText && matchesStatus && fromOk && toOk;
    });
  }, [claims, search, status, dateFrom, dateTo]);

  // New handleApprove function using the new API
  const handleApprove = async (claimId: string, amount: number) => {
    setApproveLoading(true);
    try {
      const token = getAuthToken() || localStorage.getItem("authToken");
      if (!token) {
        alert("Authentication token not found. Please log in again.");
        return;
      }

      // Check current status and revert to Pending if necessary
      const currentClaim = claims.find(c => c.id === claimId);

      if (currentClaim && (currentClaim.status === "In Review" || currentClaim.status === "SentBack")) {
        console.log(`Reverting claim ${claimId} from ${currentClaim.status} to Pending to allow approval...`);
        await updateOperatorClaimStatus(claimId, "Pending");

        // Wait and verify status changed
        await new Promise(resolve => setTimeout(resolve, 500));

        // Optional: Verify status is now 'Submitted' (Pending)
        try {
          const updated = await getOperatorClaimById(claimId);
          console.log("Status after revert:", updated.status);
          if ((updated.status as string) !== 'Submitted' && updated.status !== 'Pending') {
            throw new Error(`Failed to revert claim to Pending. Current status: ${updated.status}`);
          }
        } catch (e) {
          console.warn("Could not verify status update, attempting approval anyway...", e);
        }
      }

      // Use the new approveClaim API
      await approveClaim(claimId, { approvedAmount: amount }, token);

      // Refresh the claims list
      await fetchClaims();

      // Close the modal
      setApproveFor(null);

      // Show success message
      setFeedback({
        type: "success",
        message: "Claim approved and sent to Manager 🌱",
      });
    } catch (error: any) {
      console.error("Error approving claim:", error);

      // Extract specific error message if available
      let errorMessage = "Failed to approve claim. Please try again.";
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }

      setFeedback({
        type: "error",
        message: `Error: ${errorMessage}`,
      });
    } finally {
      setApproveLoading(false);
    }
  };

  const handleReject = async (claimId: string, reason: string) => {
    setRejectLoading(true);

    try {
      const token = getAuthToken();
      if (!token) {
        alert("Session expired. Please log in again.");
        return;
      }

      await rejectClaim(
        claimId,
        { rejectionReason: reason },
        token
      );

      await fetchClaims();
      setRejectFor(null);

      setFeedback({
        type: "success",
        message: "Claim rejected and sent to Manager ",
      });
    } catch (error: any) {
      console.error("Reject failed:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data ||
        "Failed to reject claim";

      setFeedback({
        type: "error",
        message: error.response?.data?.message ||
          error.response?.data ||
          "Failed to reject claim",
      });
    } finally {
      setRejectLoading(false);
    }
  };


  const setInReview = async (id: string) => {
    try {
      await updateOperatorClaimStatus(id, "In Review");
      await fetchClaims();
      alert("Claim marked as In Review!");
    } catch (error) {
      alert("Error updating claim status");
      console.error(error);
    }
  };

  const columns = [
    { label: "Claim #", key: "claimNumber" },
    { label: "Policy", key: "policyName" },
    { label: "Type", key: "type" },
    { label: "Submitted", key: "submittedOn" },
    // { label: "Amount", key: "amountRequested", align: "right" as const },
    { label: "Status", key: "status" },
    { label: "Actions", key: "actions", align: "center" as const },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      <div className="bg-white border-b border-amber-200 shadow-sm mb-6">
        <div className="p-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-700 to-amber-900 bg-clip-text text-transparent">Claims Review</h1>
          <p className="text-amber-700 mt-1">Review and manage submitted insurance claims</p>
        </div>
      </div>

      <div className="px-6 mb-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-amber-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by claim # or policy..."
                className="w-full border border-amber-200 rounded-lg pl-10 p-2 text-sm focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as FilterStatus)}
                  className="w-full border border-amber-200 rounded-lg pl-10 p-2 text-sm appearance-none"
                >
                  <option value="All">All Statuses</option>
                  {allStatuses.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
              <input
                type="date"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                className="w-full border border-amber-200 rounded-lg pl-10 p-2 text-sm"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
              <input
                type="date"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                className="w-full border border-amber-200 rounded-lg pl-10 p-2 text-sm"
              />
            </div>
            <div className="hidden md:flex items-center justify-end">
              <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-lg">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-amber-600' : 'text-gray-500 hover:text-gray-700'}`}
                  title="List View"
                >
                  <List className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('card')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'card' ? 'bg-white shadow-sm text-amber-600' : 'text-gray-500 hover:text-gray-700'}`}
                  title="Card View"
                >
                  <Grid className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile View Toggle */}
          <div className="flex md:hidden items-center justify-between pt-2 border-t border-amber-100">
            <span className="text-sm text-gray-600">View as:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${viewMode === 'list' ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <List className="w-4 h-4 inline-block mr-1" /> List
              </button>
              <button
                onClick={() => setViewMode('card')}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${viewMode === 'card' ? 'bg-amber-100 text-amber-700 border border-amber-300' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Grid className="w-4 h-4 inline-block mr-1" /> Cards
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
          </div>
        ) : (
          <>
            {/* List View */}
            {viewMode === 'list' && (
              <div className="bg-white rounded-xl shadow-sm border border-amber-200 overflow-hidden">
                <ReusableTable
                  columns={columns}
                  data={filtered}
                  renderRow={(row: CustomerClaim) => {
                    const canAct = row.status === 'Submitted' || row.status === 'In Review' || row.status === 'SentBack';
                    const isOperatorApproved = row.status === 'OperatorApproved';

                    return (
                      <TableRow key={row.id} className="hover:bg-amber-50">
                        <TableCell className="py-3 px-4 font-medium text-amber-900">{row.claimNumber}</TableCell>
                        <TableCell className="py-3 px-4 text-amber-800">{row.policyName}</TableCell>
                        <TableCell className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.type === "Motor" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"
                            }`}>
                            {row.type}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-4 text-amber-700">{new Date(row.submittedOn).toLocaleDateString()}</TableCell>
                        <TableCell className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.status.includes('Approved') ? 'bg-green-100 text-green-800' :
                              row.status.includes('Rejected') ? 'bg-red-100 text-red-800' :
                                row.status === 'Submitted' || row.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                                  row.status === 'SentBack' ? 'bg-red-100 text-red-800' :
                                    'bg-blue-100 text-blue-800'
                              }`}>
                              {row.status}
                            </span>
                            {isOperatorApproved && (
                              <CheckCircle className="w-4 h-4 text-green-600" title="Operator Approved" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1">
                            <button
                              onClick={() => handleViewDetails(row.id)}
                              disabled={viewLoading === row.id}
                              className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors disabled:opacity-50"
                              title="View Details"
                            >
                              {viewLoading === row.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700"></div>
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>

                            <button
                              onClick={() => setNotesFor(row)}
                              className="p-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-700 transition-colors"
                              title="Add Notes"
                            >
                              <StickyNote className="w-4 h-4" />
                            </button>
                            {canAct && (
                              <>
                                <button
                                  onClick={() => setInReview(row.id)}
                                  className="p-2 rounded-lg bg-yellow-100 hover:bg-yellow-200 text-yellow-700 transition-colors"
                                  title="Mark In Review"
                                >
                                  <FileText className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setApproveFor(row)}
                                  className="p-2 rounded-lg bg-green-100 hover:bg-green-200 text-green-700 transition-colors"
                                  title="Approve"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setRejectFor(row)}
                                  className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 transition-colors"
                                  title="Reject"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  }}
                />
                {filtered.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-amber-400 text-6xl mb-4">📑</div>
                    <h3 className="text-lg font-semibold text-amber-800 mb-2">No Claims Found</h3>
                    <p className="text-amber-600">No items match your search criteria</p>
                  </div>
                )}
              </div>
            )}

            {/* Card View */}
            {viewMode === 'card' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map(row => (
                  <ClaimCard
                    key={row.id}
                    claim={row}
                    onViewDetails={handleViewDetails}
                    onNotesClick={setNotesFor}
                    onMarkInReview={setInReview}
                    onApproveClick={setApproveFor}
                    onRejectClick={setRejectFor}
                    viewLoading={viewLoading}
                  />
                ))}
                {filtered.length === 0 && (
                  <div className="col-span-full text-center py-12 bg-white rounded-xl shadow-sm border border-amber-200">
                    <div className="text-amber-400 text-6xl mb-4">📑</div>
                    <h3 className="text-lg font-semibold text-amber-800 mb-2">No Claims Found</h3>
                    <p className="text-amber-600">No items match your search criteria</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Notes Modal */}
      {notesFor && (
        <NotesModal
          claim={notesFor}
          onClose={() => setNotesFor(null)}
          onSaved={async () => {
            setNotesFor(null);
            await fetchClaims();
          }}
        />
      )}

      {/* Details Modal */}
      {detailsFor && (
        <div className="fixed inset-0 z-50 flex justify-center bg-black/40 p-4 overflow-y-auto items-start">
          <div className="w-full max-w-4xl bg-white rounded-xl border border-amber-200 shadow-2xl mt-4 mb-8">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-amber-200 p-5 rounded-t-xl z-20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-amber-900">Claim Details</h3>
                  <p className="text-amber-700 font-medium text-sm mt-0.5">Complete information for claim #{detailsFor.claimNumber}</p>
                </div>
                <button
                  onClick={() => setDetailsFor(null)}
                  className="px-4 py-2 rounded-lg border border-amber-300 text-amber-700 hover:bg-amber-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Warning for SentBack state */}
              {detailsFor.status === 'SentBack' && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
                  <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-red-800">Returned by Manager</h4>
                    <p className="text-red-700 text-sm mt-1">Manager Feedback: {detailsFor.managerFeedback || "No feedback provided."}</p>
                    <p className="text-red-600 text-xs mt-2">Please review the feedback and resubmit (Approve/Reject) appropriately.</p>
                  </div>
                </div>
              )}

              {/* DEBUG INFO
              {imageDebugInfo.length > 0 && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-bold text-blue-800 mb-2">API Response Debug:</h4>
                  <div className="text-xs text-blue-700 space-y-1">
                    <p><strong>Claim ID:</strong> {detailsFor.id}</p>
                    <p><strong>Claim Type:</strong> {detailsFor.type}</p>
                    <p><strong>Has evidenceImageUrls property:</strong> {'evidenceImageUrls' in detailsFor ? 'YES' : 'NO'}</p>
                    <p><strong>evidenceImageUrls value:</strong> {detailsFor.evidenceImageUrls ? JSON.stringify(detailsFor.evidenceImageUrls) : 'undefined'}</p>
                    <p><strong>trafficPoliceReportPdfUrl:</strong> {detailsFor.trafficPoliceReportPdfUrl || 'undefined'}</p>
                    <p><strong>deathCertificatePdf:</strong> {detailsFor.deathCertificatePdf || 'undefined'}</p>
                  </div>
                </div>
              )} */}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - Claim Information */}
                <div className="space-y-6">
                  <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-5">
                    <h4 className="text-lg font-semibold text-amber-800 mb-4 flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Claim Information
                    </h4>
                    <div className="space-y-3">
                      <DetailItem label="Claim ID" value={detailsFor.id} />
                      <DetailItem label="Claim Number" value={detailsFor.claimNumber} />
                      <DetailItem label="Status" value={
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${detailsFor.status.includes('Approved') ? 'bg-green-100 text-green-800' :
                            detailsFor.status.includes('Rejected') ? 'bg-red-100 text-red-800' :
                              detailsFor.status === 'SentBack' ? 'bg-red-100 text-red-800' :
                                'bg-blue-100 text-blue-800'
                            }`}>
                            {detailsFor.status}
                          </span>
                          {detailsFor.status === 'OperatorApproved' && (
                            <CheckCircle className="w-4 h-4 text-green-600" title="Operator Approved" />
                          )}
                        </div>
                      } />
                      <DetailItem label="Policy Type" value={detailsFor.type} />
                      <DetailItem label="Policy Name" value={detailsFor.policyName} />
                      {detailsFor.policyNumber && <DetailItem label="Policy Number" value={detailsFor.policyNumber} />}
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div className="bg-green-50/50 border border-green-100 rounded-xl p-5">
                    <h4 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      Financial Information
                    </h4>
                    <div className="space-y-3">
                      <DetailItem label="Amount Requested" value={`$${detailsFor.amountRequested.toLocaleString()}`} />
                      {detailsFor.amountApproved && (
                        <DetailItem label="Amount Approved" value={`$${detailsFor.amountApproved.toLocaleString()}`} />
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column - Type-specific Information */}
                <div className="space-y-6">
                  {/* Determine claim type */}
                  {(() => {
                    const isMotor = detailsFor?.type === "Motor";
                    const isLife = detailsFor?.type === "Life";

                    return (
                      <>
                        {isMotor && (
                          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5">
                            <h4 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
                              <AlertCircle className="w-5 h-5" />
                              Accident Details
                            </h4>
                            <div className="space-y-3">
                              <DetailItem label="Incident Date" value={new Date(detailsFor.incidentDate).toLocaleDateString()} />
                              <DetailItem label="Submitted On" value={new Date(detailsFor.submittedOn).toLocaleDateString()} />
                              {detailsFor.adjuster && <DetailItem label="Adjuster" value={detailsFor.adjuster} />}
                            </div>
                          </div>
                        )}

                        {isLife && (
                          <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-5">
                            <h4 className="text-lg font-semibold text-purple-800 mb-4">
                              Medical / Hospital Information
                            </h4>
                            <div className="space-y-3">
                              <DetailItem label="Death Certificate" value={detailsFor.deathCertificate || "Not provided"} />
                              <DetailItem label="Medical Report" value={detailsFor.medicalReport || "Not provided"} />
                              <DetailItem label="Hospital Name" value={detailsFor.hospitalName || "Not provided"} />
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Description */}
                  <div className="border border-gray-200 rounded-xl p-5">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">
                      Description
                    </h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{detailsFor.description}</p>
                  </div>
                </div>
              </div>

              {/* Evidence and Attachments Section - FIXED with fallback */}
              <div className="mt-8">
                {/* Check if evidenceImageUrls exists and has data */}
                {detailsFor.evidenceImageUrls && Array.isArray(detailsFor.evidenceImageUrls) && detailsFor.evidenceImageUrls.length > 0 ? (
                  <div className="mb-6 border border-gray-200 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-800">
                        Evidence Images ({detailsFor.evidenceImageUrls.length})
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {detailsFor.evidenceImageUrls.map((url, index) => (
                        <DebugImage key={index} url={url} index={index} />
                      ))}
                    </div>
                  </div>
                ) : (
                  // Show alternative if no evidenceImageUrls or if it's empty
                  <div className="mb-6 border border-gray-200 rounded-xl p-5">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">
                      Evidence & Attachments
                    </h4>
                    <p className="text-gray-500 mb-4">No evidence images found in the API response.</p>

                    {/* Show other file attachments if available */}
                    {(detailsFor.trafficPoliceReportPdfUrl || detailsFor.deathCertificatePdf || detailsFor.medicalReportPdf || detailsFor.hospitalDischargeSummaryPdf) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {detailsFor.trafficPoliceReportPdfUrl && (
                          <div className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
                            <Download className="w-8 h-8 text-blue-600 mb-2" />
                            <a
                              href={`http://localhost:5150${detailsFor.trafficPoliceReportPdfUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline font-medium text-center"
                            >
                              Traffic Police Report
                            </a>
                            <p className="text-xs text-gray-500 mt-1">PDF Document</p>
                          </div>
                        )}

                        {detailsFor.deathCertificatePdf && (
                          <div className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
                            <Download className="w-8 h-8 text-purple-600 mb-2" />
                            <a
                              href={`http://localhost:5150${detailsFor.deathCertificatePdf}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-600 underline font-medium text-center"
                            >
                              Death Certificate
                            </a>
                            <p className="text-xs text-gray-500 mt-1">PDF Document</p>
                          </div>
                        )}

                        {detailsFor.medicalReportPdf && (
                          <div className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
                            <Download className="w-8 h-8 text-green-600 mb-2" />
                            <a
                              href={`http://localhost:5150${detailsFor.medicalReportPdf}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-600 underline font-medium text-center"
                            >
                              Medical Report
                            </a>
                            <p className="text-xs text-gray-500 mt-1">PDF Document</p>
                          </div>
                        )}

                        {detailsFor.hospitalDischargeSummaryPdf && (
                          <div className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
                            <Download className="w-8 h-8 text-red-600 mb-2" />
                            <a
                              href={`http://localhost:5150${detailsFor.hospitalDischargeSummaryPdf}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-red-600 underline font-medium text-center"
                            >
                              Discharge Summary
                            </a>
                            <p className="text-xs text-gray-500 mt-1">PDF Document</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer with Action Buttons */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-xl z-20">
              <div className="absolute inset-0 bg-gradient-to-r from-gray-50 to-gray-100 rounded-b-xl -z-10 opacity-50" />
              <div className="flex justify-between items-center">
                <button
                  onClick={() => setDetailsFor(null)}
                  className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Close Details
                </button>

                {(detailsFor.status === 'Submitted' || detailsFor.status === 'In Review' || detailsFor.status === 'SentBack') && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setInReview(detailsFor.id);
                        setDetailsFor(null);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-yellow-400 text-yellow-900 hover:bg-yellow-500 transition-colors flex items-center gap-2"
                    >
                      <FileText className="w-5 h-5" />
                      Mark In Review
                    </button>
                    <button
                      onClick={() => {
                        setDetailsFor(null);
                        setRejectFor(detailsFor);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors flex items-center gap-2"
                    >
                      <XCircle className="w-5 h-5" />
                      Reject
                    </button>
                    <button
                      onClick={() => {
                        setDetailsFor(null);
                        setApproveFor(detailsFor);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors flex items-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Approve
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {approveFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-xl border border-green-200 shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-green-100">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Approve & Forward</h3>
                <p className="text-sm text-gray-600">Claim #{approveFor.claimNumber}</p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Approved Amount ($)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  id="approveAmount"
                  className="w-full border border-gray-300 rounded-lg pl-10 p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter approved amount"
                  step="0.01"
                  min="0"
                  autoFocus
                />
              </div>
              <p className="text-xs text-amber-600 mt-2 italic">
                Note: This will be sent to the Manager for final verification.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setApproveFor(null)}
                disabled={approveLoading}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const input = document.getElementById('approveAmount') as HTMLInputElement;
                  const amount = input.value ? parseFloat(input.value) : 0;

                  if (amount <= 0) {
                    alert("Please enter a valid amount greater than 0");
                    return;
                  }

                  await handleApprove(approveFor.id, amount);
                }}
                disabled={approveLoading}
                className="px-4 py-2 text-sm rounded-lg bg-green-500 text-white hover:bg-green-600 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {approveLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Confirm Approval
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <FeedbackToast
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}


      {/* Rejection Modal */}
      {rejectFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-xl border border-red-200 shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-red-100">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Reject & Forward</h3>
                <p className="text-sm text-gray-600">Claim #{rejectFor.claimNumber}</p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason
              </label>
              <textarea
                id="rejectReason"
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Please provide a detailed reason for rejection..."
                rows={4}
                autoFocus
              />
              <p className="text-xs text-amber-600 mt-2 italic">
                Note: This rejection will be reviewed by the Manager before being finalized.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setRejectFor(null)}
                disabled={rejectLoading}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const textarea = document.getElementById('rejectReason') as HTMLTextAreaElement;
                  const reason = textarea.value;

                  if (!reason.trim()) {
                    alert("Please enter a rejection reason");
                    return;
                  }

                  await handleReject(rejectFor.id, reason);
                }}
                disabled={rejectLoading}
                className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {rejectLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    Confirm Rejection
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

  );
};

export default OperatingOfficerClaimReview;
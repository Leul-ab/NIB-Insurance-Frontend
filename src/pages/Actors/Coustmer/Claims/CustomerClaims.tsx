import React, { useEffect, useMemo, useState } from "react";
import {
  getClientClaimsByStatus,
  type ClaimViewDto,
  resolveClaimType,
  type ClaimType
} from "../../../../api/Coustomer/Claims/claimViewApi";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  CalendarDays,
  Clock,
  X,
  MapPin,
  Shield,
  Car,
  Heart,
  FileWarning,
  RefreshCw,
  Eye,
  Layers
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Define the frontend claim type that extends the API type
interface CustomerClaim extends ClaimViewDto {
  claimNumber: string;
  policyName: string;
  claimType: ClaimType;
}

// Status options for filtering
const STATUS_OPTIONS = ["All", "Pending", "In Review", "Approved", "Rejected", "Paid"] as const;

// Map API status to display status
const mapApiStatus = (status: string): string => {
  if (status === "ReviewedByOperator") return "In Review";
  if (status === "ApprovedByManager") return "Approved";
  return status;
};

// Status colors
const statusColors: Record<string, string> = {
  'Pending': "bg-amber-100 text-amber-700",
  'In Review': "bg-blue-100 text-blue-700",
  'Submitted': "bg-amber-100 text-amber-700",
  'Approved': "bg-emerald-100 text-emerald-700",
  'Rejected': "bg-red-100 text-red-700",
  'Paid': "bg-purple-100 text-purple-700"
};

// Claim type icons
const claimTypeIcons: Record<ClaimType, React.ElementType> = {
  Motor: Car,
  Life: Heart,
  Unknown: Shield,
};

// Transform API claim to frontend claim
const transformClaim = (apiClaim: ClaimViewDto): CustomerClaim => {
  const claimType = resolveClaimType(apiClaim);

  // Generate a user-friendly claim number
  const claimNumber = `CLM-${apiClaim.claimId.slice(0, 8).toUpperCase()}`;

  // Create policy name based on claim type
  const policyName = claimType === 'Motor'
    ? `Motor Insurance Policy`
    : claimType === 'Life'
      ? `Life Insurance Policy`
      : 'Insurance Policy';

  return {
    ...apiClaim,
    claimNumber,
    policyName,
    claimType,
  };
};

const CustomerClaims: React.FC = () => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState<CustomerClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<typeof STATUS_OPTIONS[number]>("All");
  const [viewingClaim, setViewingClaim] = useState<CustomerClaim | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError(null);

      const { pendingClaims, rejectedClaims, paidClaims } =
        await getClientClaimsByStatus();

      const allClaims = [
        ...pendingClaims,
        ...rejectedClaims,
        ...paidClaims,
      ].map(transformClaim);

      setClaims(allClaims);
    } catch (err) {
      console.error(err);
      setError("Failed to load claims.");
      setClaims([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const filteredClaims = useMemo(() => {
    return claims.filter((claim) => {
      const displayStatus = mapApiStatus(claim.status);
      const matchesStatus = statusFilter === "All" || displayStatus === statusFilter;
      const matchesSearch =
        claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.policyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.claimType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        claim.location.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [claims, statusFilter, searchTerm]);

  const stats = useMemo(() => {
    const pending = claims.filter((c) =>
      c.status === 'Pending' || c.status === 'Submitted'
    ).length;
    const inReview = claims.filter((c) =>
      c.status === 'ReviewedByOperator' || c.status === 'InReview'
    ).length;
    const approved = claims.filter((c) =>
      c.status === 'ApprovedByManager'
    ).length;
    const rejected = claims.filter((c) =>
      c.status === 'Rejected'
    ).length;
    const paid = claims.filter((c) =>
      c.status === 'Paid'
    ).length;
    const totalClaims = claims.length;

    return { pending, inReview, approved, rejected, paid, totalClaims };
  }, [claims]);

  // Pie chart data
  const pieData = useMemo(() => {
    return [
      { name: "Pending", value: stats.pending, color: "#f59e0b" },
      { name: "In Review", value: stats.inReview, color: "#3b82f6" },
      { name: "Approved", value: stats.approved, color: "#10b981" },
      { name: "Rejected", value: stats.rejected, color: "#ef4444" },
      { name: "Paid", value: stats.paid, color: "#8b5cf6" },
    ].filter(d => d.value > 0);
  }, [stats]);

  const ClaimTypeIcon = viewingClaim ? claimTypeIcons[viewingClaim.claimType] : Shield;

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Invalid date';
    }
  };

  const formatTime = (timeString: string) => {
    if (!timeString || timeString === '00:00:00') return 'N/A';
    return timeString;
  };

  const handleDownloadPDF = (claim: CustomerClaim) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to download the PDF summary.");
      return;
    }

    const claimStatus = mapApiStatus(claim.status);
    const incidentDate = formatDate(claim.incidentDate);
    const incidentTime = formatTime(claim.incidentTime);
    const filedDate = formatDate(claim.createdAt);

    printWindow.document.write(`
      <html>
        <head>
          <title>Claim Summary - ${claim.claimNumber}</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Inter', -apple-system, blinkmacsystemfont, 'Segoe UI', roboto, oxygen, ubuntu, cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
              color: #1a1a1a;
              line-height: 1.5;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #f59e0b;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo-section h1 {
              color: #78350f;
              margin: 0;
              font-size: 28px;
              font-weight: 700;
            }
            .logo-section p {
              color: #92400e;
              margin: 5px 0 0 0;
              font-size: 14px;
            }
            .claim-meta {
              text-align: right;
            }
            .claim-meta h2 {
              margin: 0;
              font-size: 18px;
              color: #1a1a1a;
            }
            .claim-meta p {
              margin: 5px 0 0 0;
              color: #666;
            }
            .badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 999px;
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
              margin-top: 10px;
            }
            .status-pending { background-color: #fef3c7; color: #92400e; }
            .status-review { background-color: #dbeafe; color: #1e40af; }
            .status-approved { background-color: #d1fae5; color: #065f46; }
            .status-rejected { background-color: #fee2e2; color: #991b1b; }
            .status-paid { background-color: #f3e8ff; color: #6b21a8; }
            
            .section {
              margin-bottom: 30px;
            }
            .section-title {
              font-size: 16px;
              font-weight: 700;
              color: #78350f;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              border-bottom: 1px solid #fee2e2;
              padding-bottom: 8px;
              margin-bottom: 15px;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 20px;
            }
            .info-item label {
              display: block;
              font-size: 12px;
              color: #666;
              font-weight: 600;
              margin-bottom: 4px;
            }
            .info-item p {
              margin: 0;
              font-size: 14px;
              font-weight: 500;
            }
            .description-box {
              background-color: #fdfaf6;
              border: 1px solid #fef3c7;
              border-radius: 8px;
              padding: 15px;
              font-size: 14px;
              white-space: pre-line;
            }
            .footer {
              margin-top: 50px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              text-align: center;
              font-size: 12px;
              color: #888;
            }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo-section">
              <h1>Nib Insurance</h1>
              <p>Claims Center Summary Document</p>
            </div>
            <div class="claim-meta">
              <h2>${claim.claimNumber}</h2>
              <p>Filed on: ${filedDate}</p>
              <div class="badge status-${claimStatus.toLowerCase().replace(' ', '-')}">
                ${claimStatus}
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Policy Information</div>
            <div class="grid">
              <div class="info-item">
                <label>Policy Name</label>
                <p>${claim.policyName}</p>
              </div>
              <div class="info-item">
                <label>Claim Type</label>
                <p>${claim.claimType}</p>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Incident Details</div>
            <div class="grid">
              <div class="info-item">
                <label>Incident Date</label>
                <p>${incidentDate}</p>
              </div>
              <div class="info-item">
                <label>Incident Time</label>
                <p>${incidentTime}</p>
              </div>
              <div class="info-item">
                <label>Location</label>
                <p>${claim.location || 'Not specified'}</p>
              </div>
              <div class="info-item">
                <label>Incident Type</label>
                <p>${claim.incidentType || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Claim Description</div>
            <div class="description-box">${claim.description}</div>
          </div>

          <div class="footer">
            <p>This is an automatically generated claim summary from Nib Insurance Customer Portal.</p>
            <p>&copy; ${new Date().getFullYear()} Nib Insurance. All rights reserved.</p>
          </div>

          <script>
            window.onload = () => {
              window.print();
              // Optional: close the window after printing
              // window.onafterprint = () => window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 py-8 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-amber-900">Claims Center</h1>
              <p className="text-amber-700 text-base mt-2">
                Review claim progress, track payouts, and submit new claims in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/claims/file")}
                className="px-5 py-2 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 transition-colors flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                File New Claim
              </button>
              <button
                onClick={fetchClaims}
                disabled={loading}
                className="px-5 py-2 rounded-xl border border-amber-200 text-amber-700 font-semibold text-sm hover:bg-amber-50 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-2xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-blue-600 font-medium">Pending Claims</p>
              <p className="text-2xl font-bold text-blue-900">{stats.pending}</p>
            </div>
          </div>
          <div className="bg-white border border-amber-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-amber-100 text-amber-600 p-3 rounded-2xl">
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-amber-600 font-medium">In Review</p>
              <p className="text-2xl font-bold text-amber-900">{stats.inReview}</p>
            </div>
          </div>
          <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-2xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-emerald-600 font-medium">Approved</p>
              <p className="text-2xl font-bold text-emerald-900">{stats.approved}</p>
            </div>
          </div>
          <div className="bg-white border border-red-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-red-100 text-red-600 p-3 rounded-2xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-red-600 font-medium">Rejected</p>
              <p className="text-2xl font-bold text-red-900">{stats.rejected}</p>
            </div>
          </div>
          <div className="bg-white border border-orange-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-orange-100 text-orange-600 p-3 rounded-2xl">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-orange-600 font-medium">All Claims</p>
              <p className="text-2xl font-bold text-orange-900">{stats.totalClaims}</p>
            </div>
          </div>
        </div>

        {/* Claims Distribution Chart */}
        <div className="bg-white border border-amber-100 rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-amber-900 mb-4">Claims Status Distribution</h2>
          {claims.length > 0 ? (
            <div className="flex flex-col lg:flex-row items-center gap-6">
              <div className="w-full lg:w-1/2">
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <defs>
                      {pieData.map((entry, index) => (
                        <linearGradient
                          key={index}
                          id={`grad-${index}`}
                          x1="0"
                          y1="0"
                          x2="1"
                          y2="1"
                        >
                          <stop offset="0%" stopColor={entry.color} stopOpacity={0.9} />
                          <stop offset="100%" stopColor={entry.color} stopOpacity={0.6} />
                        </linearGradient>
                      ))}
                    </defs>

                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={85}
                      outerRadius={120}
                      paddingAngle={3}
                      animationBegin={200}
                      animationDuration={900}
                      isAnimationActive
                      activeOuterRadius={135}
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={`url(#grad-${index})`}
                          stroke="white"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>

                    {/* Center Text */}
                    <text
                      x="50%"
                      y="48%"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-amber-900 text-3xl font-bold"
                    >
                      {stats.totalClaims}
                    </text>
                    <text
                      x="50%"
                      y="58%"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-amber-600 text-sm"
                    >
                      Total Claims
                    </text>

                    <Tooltip
                      formatter={(value: number, name: string) => [`${value} claims`, name]}
                      contentStyle={{
                        backgroundColor: "white",
                        borderRadius: "12px",
                        border: "1px solid #fde68a",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                        fontSize: "14px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="text-center mt-4">
                  <p className="text-3xl font-bold text-amber-900">{claims.length}</p>
                  <p className="text-sm text-amber-600 font-medium">Total Claims</p>
                </div>
              </div>
              <div className="w-full lg:w-1/2 space-y-3">
                {[
                  { label: 'Pending', count: stats.pending, color: 'bg-amber-500', textColor: 'text-amber-700' },
                  { label: 'In Review', count: stats.inReview, color: 'bg-blue-500', textColor: 'text-blue-700' },
                  { label: 'Approved', count: stats.approved, color: 'bg-emerald-500', textColor: 'text-emerald-700' },
                  { label: 'Rejected', count: stats.rejected, color: 'bg-red-500', textColor: 'text-red-700' },
                  { label: 'Paid', count: stats.paid, color: 'bg-purple-500', textColor: 'text-purple-700' },
                ].filter(item => item.count > 0).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full ${item.color}`} />
                      <span className="font-medium text-amber-900">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-amber-900">{item.count}</span>
                      <span className="text-sm text-amber-600">({((item.count / claims.length) * 100).toFixed(0)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <FileWarning className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <p className="text-amber-600">No claims data to display</p>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white border border-amber-100 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4 md:items-center">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by claim number, policy, type, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-amber-200 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-amber-300 focus:border-amber-300 outline-none transition"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-amber-700 font-medium">
              <Filter className="w-4 h-4" />
              <span>Status:</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${statusFilter === status
                    ? "bg-amber-500 text-white"
                    : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                    }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Claims List */}
        <div className="bg-white border border-amber-100 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mb-4" />
              <p className="text-amber-700">Loading your claims...</p>
            </div>
          ) : filteredClaims.length === 0 ? (
            <div className="text-center py-16">
              <FileWarning className="w-12 h-12 text-amber-400 mx-auto mb-4" />
              <p className="text-amber-900 font-semibold text-lg">No claims found</p>
              <p className="text-amber-600 text-sm mt-1">
                {claims.length === 0
                  ? "You haven't filed any claims yet. File your first claim to get started."
                  : "No claims match your search criteria."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-amber-100">
              {filteredClaims.map((claim) => {
                const displayStatus = mapApiStatus(claim.status);
                const ClaimIcon = claimTypeIcons[claim.claimType];

                return (
                  <div key={claim.claimId} className="p-5 hover:bg-amber-50/50 transition-colors">
                    <div className="flex flex-col md:flex-row gap-4 md:items-center">
                      <div className="flex-1">
                        <div className="flex flex-wrap gap-3 items-center mb-2">
                          <p className="text-sm text-amber-600 font-semibold">{claim.claimNumber}</p>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[displayStatus] || statusColors['Pending']}`}>
                            {displayStatus}
                          </span>
                          <span className="flex items-center gap-1 text-sm text-amber-600">
                            <ClaimIcon className="w-4 h-4" />
                            {claim.claimType}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-amber-900 mb-1">{claim.policyName}</h3>
                        <p className="text-sm text-amber-700 mb-3">{claim.incidentType}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-amber-800">
                          <span className="flex items-center gap-2">
                            <CalendarDays className="w-4 h-4" />
                            Incident: {formatDate(claim.incidentDate)}
                          </span>
                          <span className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {claim.location || 'Location not specified'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 self-start md:self-center">
                        <button
                          onClick={() => setViewingClaim(claim)}
                          className="px-4 py-2 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(claim)}
                          className="px-4 py-2 rounded-xl border border-amber-200 text-amber-700 text-sm font-semibold hover:bg-amber-50 transition-colors whitespace-nowrap"
                        >
                          Download PDF
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Claim Details Modal */}
      {viewingClaim && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 py-8">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-100 p-2 rounded-xl">
                    <ClaimTypeIcon className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-amber-600 font-semibold">{viewingClaim.claimNumber}</p>
                    <h2 className="text-2xl font-bold text-amber-900">{viewingClaim.policyName}</h2>
                  </div>
                </div>
                <button
                  onClick={() => setViewingClaim(null)}
                  className="p-2 rounded-full hover:bg-amber-50 text-amber-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusColors[mapApiStatus(viewingClaim.status)] || statusColors['Pending']}`}>
                  {mapApiStatus(viewingClaim.status)}
                </span>
                <span className="text-sm text-amber-600">
                  Filed on {formatDate(viewingClaim.createdAt)}
                </span>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-amber-50 rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-amber-700 flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" />
                    Incident Details
                  </h3>
                  <div className="space-y-2 text-sm text-amber-900">
                    <p><span className="font-medium">Date:</span> {formatDate(viewingClaim.incidentDate)}</p>
                    <p><span className="font-medium">Time:</span> {formatTime(viewingClaim.incidentTime)}</p>
                    <p><span className="font-medium">Location:</span> {viewingClaim.location || 'Not specified'}</p>
                    <p><span className="font-medium">Type:</span> {viewingClaim.incidentType || 'N/A'}</p>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-amber-700 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Claim Information
                  </h3>
                  <div className="space-y-2 text-sm text-amber-900">
                    <p><span className="font-medium">Claim Type:</span> {viewingClaim.claimType}</p>
                    <p><span className="font-medium">Status:</span> {mapApiStatus(viewingClaim.status)}</p>
                    <p><span className="font-medium">Created:</span> {formatDate(viewingClaim.createdAt)}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-white border border-amber-100 rounded-xl p-4">
                <h3 className="text-xs text-amber-600 font-semibold uppercase mb-3">Description</h3>
                <p className="text-sm text-amber-900 whitespace-pre-line">{viewingClaim.description}</p>
              </div>

              {/* Evidence Section */}
              {viewingClaim.evidenceImageUrls && viewingClaim.evidenceImageUrls.length > 0 && (
                <div className="bg-white border border-amber-100 rounded-xl p-4">
                  <h3 className="text-xs text-amber-600 font-semibold uppercase mb-3 text-center">Evidence Files</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {viewingClaim.evidenceImageUrls.map((url, index) => (
                      <div
                        key={index}
                        onClick={() => setSelectedImage(`http://localhost:5150${url}`)}
                        className="relative aspect-square bg-amber-50 rounded-xl overflow-hidden cursor-zoom-in group shadow-sm border border-amber-100 hover:border-amber-300 transition-all"
                      >
                        <img
                          src={`http://localhost:5150${url}`}
                          alt={`Evidence ${index + 1}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <Eye className="text-white opacity-0 group-hover:opacity-100 w-8 h-8 drop-shadow-lg transition-opacity" />
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                          <p className="text-[10px] text-white font-bold uppercase tracking-widest text-center">
                            Evidence {index + 1}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Police Report */}
              {viewingClaim.trafficPoliceReportPdfUrl && (
                <div className="bg-white border border-amber-100 rounded-xl p-4">
                  <h3 className="text-xs text-amber-600 font-semibold uppercase mb-3">Police Report</h3>
                  <a
                    href={`http://localhost:5150${viewingClaim.trafficPoliceReportPdfUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Download Police Report
                  </a>
                </div>
              )}

              {/* Medical Documents for Life Claims */}
              {viewingClaim.claimType === 'Life' && (
                <div className="bg-white border border-amber-100 rounded-xl p-4">
                  <h3 className="text-xs text-amber-600 font-semibold uppercase mb-3">Medical Documents</h3>
                  <div className="space-y-2">
                    {viewingClaim.deathCertificatePdf && (
                      <a
                        href={`http://localhost:5150${viewingClaim.deathCertificatePdf}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-amber-700 hover:text-amber-900"
                      >
                        <FileText className="w-4 h-4" />
                        Death Certificate
                      </a>
                    )}
                    {viewingClaim.medicalReportPdf && (
                      <a
                        href={`http://localhost:5150${viewingClaim.medicalReportPdf}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-amber-700 hover:text-amber-900"
                      >
                        <FileText className="w-4 h-4" />
                        Medical Report
                      </a>
                    )}
                    {viewingClaim.hospitalDischargeSummaryPdf && (
                      <a
                        href={`http://localhost:5150${viewingClaim.hospitalDischargeSummaryPdf}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-amber-700 hover:text-amber-900"
                      >
                        <FileText className="w-4 h-4" />
                        Discharge Summary
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-amber-100">
                <button
                  onClick={() => setViewingClaim(null)}
                  className="flex-1 px-4 py-3 rounded-xl border border-amber-200 text-amber-700 font-semibold hover:bg-amber-50 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownloadPDF(viewingClaim)}
                  className="flex-1 px-4 py-3 rounded-xl bg-amber-500 text-white font-semibold hover:bg-amber-600 transition-colors"
                >
                  Download Summary PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-8 h-8" />
          </button>

          <div className="max-w-5xl w-full h-full flex flex-col items-center justify-center gap-4">
            <div className="relative w-full h-[80vh] flex items-center justify-center">
              <img
                src={selectedImage}
                alt="Enlarged evidence"
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                window.open(selectedImage, '_blank');
              }}
              className="px-6 py-2 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-colors flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Open Original File
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerClaims;
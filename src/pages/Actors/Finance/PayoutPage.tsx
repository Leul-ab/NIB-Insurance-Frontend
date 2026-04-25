import React, { useEffect, useState, useMemo } from "react";
import {
  getApprovedClaims,
  payoutClaim,
  type ApprovedClaim,
} from "../../../api/Finance/Payout/Payout";
import {
  getPayoutHistory,
  type PayoutHistory,
} from "../../../api/Finance/ClaimPayoutHistory";
import {
  CreditCard,
  Receipt,
  ArrowRight,
  Eye,
  X,
  Calendar,
  DollarSign,
  User,
  Phone,
  FileText,
  History,
  Search,
  FileCheck,
  Clock,
  Layers,
  CheckCircle,
  AlertCircle,
  Clock as ClockIcon,
  CheckSquare,
} from "lucide-react";
import {
  Dialog,
  IconButton,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
  Box,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";

// Extended type for combined view
type CombinedItem = (ApprovedClaim & { type: 'pending' }) | (PayoutHistory & { type: 'history' });

const ApprovedClaims = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [claims, setClaims] = useState<ApprovedClaim[]>([]);
  const [history, setHistory] = useState<PayoutHistory[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<ApprovedClaim | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<PayoutHistory | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState({ claims: false, history: false });
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [paidClaimIds, setPaidClaimIds] = useState<Set<string>>(new Set());

  const fetchAllData = async () => {
    try {
      setLoading(prev => ({ ...prev, claims: true, history: true }));
      const [claimsData, historyData] = await Promise.all([
        getApprovedClaims(),
        getPayoutHistory()
      ]);
      setClaims(claimsData);
      setHistory(historyData);
      setError("");
    } catch (err) {
      console.error("Failed to load data", err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(prev => ({ ...prev, claims: false, history: false }));
    }
  };

  const fetchClaims = async () => {
    try {
      setLoading(prev => ({ ...prev, claims: true }));
      const [claimsData, historyData] = await Promise.all([
        getApprovedClaims(),
        getPayoutHistory()
      ]);

      console.log("DEBUG: Approved Claims API Response:", claimsData);
      if (claimsData.length) {
        console.log("DEBUG: First claim object:", claimsData[0]);
        console.log("DEBUG: Available keys:", Object.keys(claimsData[0]));
      }

      // Filter out claims that are already in the payout history
      const paidClaimIds = new Set(historyData.map(h => h.claimId));
      const unpaidClaims = claimsData.filter(claim => !paidClaimIds.has(claim.claimId));

      console.log("DEBUG: Filtered out", claimsData.length - unpaidClaims.length, "already-paid claims");

      setClaims(unpaidClaims);
    } catch (err) {
      console.error("Failed to load approved claims", err);
    } finally {
      setLoading(prev => ({ ...prev, claims: false }));
    }
  };

  const fetchHistory = async () => {
    try {
      setLoading(prev => ({ ...prev, history: true }));
      const res = await getPayoutHistory();
      setHistory(res);
    } catch {
      setError("Failed to load payout history.");
    } finally {
      setLoading(prev => ({ ...prev, history: false }));
    }
  };

  useEffect(() => {
    if (activeTab === 0) {
      fetchClaims();
    } else if (activeTab === 1) {
      fetchHistory();
    } else if (activeTab === 2) {
      fetchAllData();
    } else if (activeTab === 3) {
      // Fetch data for paid claims tab
      fetchAllData();
    }
  }, [activeTab]);

  const handlePayout = async (claimId: string) => {
    try {
      setLoadingId(claimId);
      await payoutClaim(claimId);

      // Mark this claim as paid
      setPaidClaimIds(prev => new Set(prev).add(claimId));

      // Refresh both lists
      await Promise.all([fetchClaims(), fetchHistory()]);
      setSelectedClaim(null);

      // Show success message
      alert("✅ Payout processed successfully!");
    } catch (err: any) {
      console.error("DEBUG: Payout failed. Full error response:", err.response);
      console.error("DEBUG: Payout failed. Error data:", err.response?.data);

      const errorData = err.response?.data;
      let errorDetail = "No detail provided";
      let isAlreadyPaid = false;

      if (typeof errorData === 'string' && errorData.length > 0) {
        errorDetail = errorData;
        isAlreadyPaid = errorData.toLowerCase().includes('already paid');
      } else if (errorData?.message) {
        errorDetail = errorData.message;
        isAlreadyPaid = errorData.message.toLowerCase().includes('already paid');
      } else if (errorData?.error) {
        errorDetail = errorData.error;
        isAlreadyPaid = errorData.error.toLowerCase().includes('already paid');
      } else if (errorData?.errors) {
        errorDetail = Object.values(errorData.errors).flat().join(", ");
      } else if (errorData) {
        errorDetail = JSON.stringify(errorData);
      } else if (err.message) {
        errorDetail = err.message;
      }

      // If claim is already paid, refresh the list to remove it from pending
      if (isAlreadyPaid) {
        // Mark as paid even if error occurred
        setPaidClaimIds(prev => new Set(prev).add(claimId));

        alert("⚠️ This claim has already been paid.\n\nThe claim will be removed from the pending list.");
        // Refresh both lists to update the UI
        await Promise.all([fetchClaims(), fetchHistory()]);
        setSelectedClaim(null);
      } else {
        // Show detailed error for other issues
        const finalError = `❌ Payout Failed\n\nReason: ${errorDetail}\nStatus: ${err.response?.status || 'Unknown'}`;
        setError(errorDetail);
        alert(finalError);
      }
    } finally {
      setLoadingId(null);
    }
  };

  const handleOpenClaimDetails = (claim: ApprovedClaim) => {
    setSelectedClaim(claim);
  };

  const handleOpenPayoutDetails = (payout: PayoutHistory) => {
    setSelectedPayout(payout);
  };

  const handleCloseDetails = () => {
    setSelectedClaim(null);
    setSelectedPayout(null);
  };

  const statusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "approvedbymanager":
      case "approved":
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "rejected":
      case "failed":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusText = (item: CombinedItem) => {
    if (item.type === 'pending') return 'Pending Payout';
    return item.payoutStatus;
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "approved":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending":
        return <ClockIcon className="w-4 h-4 text-amber-500" />;
      case "failed":
      case "rejected":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <ClockIcon className="w-4 h-4 text-neutral-400" />;
    }
  };

  // Combined data for "All" tab - EXCLUDES already paid claims from history
  const combinedData: CombinedItem[] = useMemo(() => {
    const pendingItems: CombinedItem[] = claims.map(claim => ({
      ...claim,
      type: 'pending' as const,
    }));

    // For "All Claims" tab, we want to show:
    // 1. All pending claims
    // 2. Only recently processed claims from history (not already shown as paid)
    // This avoids double counting
    
    const historyItems: CombinedItem[] = history
      .filter(item => !paidClaimIds.has(item.claimId)) // Exclude already marked as paid
      .map(item => ({
        ...item,
        type: 'history' as const,
      }));

    return [...pendingItems, ...historyItems];
  }, [claims, history, paidClaimIds]);

  // Paid claims data (only history items with status 'paid')
  const paidClaimsData = useMemo(() => {
    return history.filter(item => 
      item.payoutStatus.toLowerCase() === 'paid'
    ).sort((a, b) => {
      return new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime();
    });
  }, [history]);

  // Filter combined data
  const filteredCombinedData = useMemo(() => {
    return combinedData.filter(item => {
      // Search filter
      const matchesSearch =
        (item.clientFullName || (item as any).clientName || (item as any).customerName || (item as any).fullName)?.toLowerCase().includes(search.toLowerCase()) ||
        item.claimType?.toLowerCase().includes(search.toLowerCase()) ||
        item.claimId?.toLowerCase().includes(search.toLowerCase()) ||
        (item.type === 'history' && item.payoutReference?.toLowerCase().includes(search.toLowerCase()));

      // Status filter
      const status = getStatusText(item);
      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'pending' && item.type === 'pending') ||
        (filterStatus === 'paid' && status.toLowerCase() === 'paid') ||
        (filterStatus === 'approved' && status.toLowerCase().includes('approved'));

      // Type filter
      const matchesType =
        filterType === 'all' ||
        item.claimType?.toLowerCase() === filterType.toLowerCase();

      return matchesSearch && matchesStatus && matchesType;
    }).sort((a, b) => {
      // Sort by date: pending first (if same type), then by date
      const dateA = a.type === 'pending' ? a.approvedAt : a.paidAt;
      const dateB = b.type === 'pending' ? b.approvedAt : b.paidAt;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }, [combinedData, search, filterStatus, filterType]);

  // Filter paid claims data
  const filteredPaidClaims = useMemo(() => {
    return paidClaimsData.filter(item =>
      (item.clientFullName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.receiverName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.claimType?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.payoutStatus?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.claimId?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.payoutReference?.toLowerCase().includes(search.toLowerCase()) ?? false)
    );
  }, [paidClaimsData, search]);

  const filteredHistory = useMemo(() => {
    return history.filter(item =>
      (item.clientFullName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.receiverName?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.claimType?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.payoutStatus?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.claimId?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (item.payoutReference?.toLowerCase().includes(search.toLowerCase()) ?? false)
    );
  }, [history, search]);

  const getTabIcon = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return <CreditCard className="w-4 h-4" />;
      case 1: return <History className="w-4 h-4" />;
      case 2: return <CheckSquare className="w-4 h-4" />;
      case 3: return <Layers className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  const getTabTitle = (tabIndex: number) => {
    switch (tabIndex) {
      case 0: return `Pending Payouts (${claims.length})`;
      case 1: return `Payout History (${history.length})`;
      case 2: return `Paid Claims (${paidClaimsData.length})`;
      case 3: return `All Claims (${combinedData.length})`;
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      {/* Header */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-amber-200 py-12 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-100 rounded-lg">
              {activeTab === 0 ? (
                <CreditCard className="w-6 h-6 text-amber-600" />
              ) : activeTab === 1 ? (
                <History className="w-6 h-6 text-amber-600" />
              ) : activeTab === 2 ? (
                <CheckSquare className="w-6 h-6 text-amber-600" />
              ) : (
                <Layers className="w-6 h-6 text-amber-600" />
              )}
            </div>
            <h1 className="text-3xl font-bold text-neutral-800">
              {activeTab === 0 ? "Approved Claims – Finance" :
                activeTab === 1 ? "Finance Payout History" :
                activeTab === 2 ? "Paid Claims" :
                  "All Claims Overview"}
            </h1>
          </div>
          <p className="text-neutral-600 text-lg">
            {activeTab === 0
              ? "Review and process payouts for claims approved by management."
              : activeTab === 1
                ? "A comprehensive record of all processed claim payouts."
                : activeTab === 2
                ? "View all successfully paid claims."
                : "Complete overview of pending claims and recent payouts."
            }
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Tabs */}
        <div className="mb-8">
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            sx={{
              '& .MuiTabs-indicator': {
                backgroundColor: '#f59e0b',
              },
            }}
          >
            {[0, 1, 2, 3].map((tabIndex) => (
              <Tab
                key={tabIndex}
                label={
                  <div className="flex items-center gap-2">
                    {getTabIcon(tabIndex)}
                    <span>{getTabTitle(tabIndex)}</span>
                  </div>
                }
                sx={{
                  fontWeight: 600,
                  color: activeTab === tabIndex ? '#f59e0b' : 'neutral.600',
                  '&:hover': { color: '#f59e0b' }
                }}
              />
            ))}
          </Tabs>
        </div>

        {/* Search and Filters - Show for History, Paid Claims and All tabs */}
        {(activeTab === 1 || activeTab === 2 || activeTab === 3) && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextField
              fullWidth
              placeholder="Search by client, type, or reference…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search className="w-5 h-5 text-neutral-400" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  '& fieldset': { borderColor: '#e5e7eb' },
                  '&:hover fieldset': { borderColor: '#fbbf24' },
                  '&.Mui-focused fieldset': { borderColor: '#f59e0b' },
                }
              }}
            />

            {activeTab === 3 && (
              <>
                <FormControl fullWidth sx={{ borderRadius: '12px' }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filterStatus}
                    label="Status"
                    onChange={(e) => setFilterStatus(e.target.value)}
                    sx={{ borderRadius: '12px' }}
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    <MenuItem value="pending">Pending Payout</MenuItem>
                    <MenuItem value="paid">Paid</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth sx={{ borderRadius: '12px' }}>
                  <InputLabel>Claim Type</InputLabel>
                  <Select
                    value={filterType}
                    label="Claim Type"
                    onChange={(e) => setFilterType(e.target.value)}
                    sx={{ borderRadius: '12px' }}>
                    <MenuItem value="all">All Types</MenuItem>
                    <MenuItem value="motor">Motor</MenuItem>
                    <MenuItem value="general">General</MenuItem>
                  </Select>
                </FormControl>
              </>
            )}
          </div>
        )}

        {/* Pending Payouts Tab */}
        {activeTab === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 overflow-hidden">
            {loading.claims ? (
              <div className="p-20 text-center">
                <CircularProgress sx={{ color: '#f59e0b' }} />
                <p className="mt-4 text-neutral-600 font-medium italic">Loading approved claims...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-neutral-50 border-b border-neutral-100">
                    <tr>
                      <th className="p-5 text-sm font-semibold text-neutral-600">Client Name</th>
                      <th className="p-5 text-sm font-semibold text-neutral-600">Claim Type</th>
                      <th className="p-5 text-sm font-semibold text-neutral-600">Approved Amount</th>
                      <th className="p-5 text-sm font-semibold text-neutral-600">Approval Date</th>
                      <th className="p-5 text-sm font-semibold text-neutral-600 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-neutral-100">
                    {claims.map(claim => (
                      <tr key={claim.claimId} className="hover:bg-amber-50/30 transition-colors">
                        <td className="p-5 text-sm">
                          <div className="flex flex-col">
                            <span className="font-bold text-neutral-800">{claim.clientFullName || claim.clientName || (claim as any).customerName || claim.fullName || "N/A"}</span>
                            <span className="text-xs text-neutral-500">{claim.clientPhoneNumber || "No Phone"}</span>
                          </div>
                        </td>
                        <td className="p-5 text-sm">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${(claim.claimType || '').toLowerCase() === 'motor'
                            ? 'bg-blue-50 text-blue-600 border border-blue-100'
                            : 'bg-pink-50 text-pink-600 border border-pink-100'
                            }`}>
                            {(claim.claimType || 'General').toUpperCase()}
                          </span>
                        </td>
                        <td className="p-5 text-sm">
                          <span className="font-bold text-amber-700">
                            {claim.approvedAmount.toLocaleString()} ETB
                          </span>
                        </td>
                        <td className="p-5 text-sm text-neutral-600">
                          {new Date(claim.approvedAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                        <td className="p-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <IconButton
                              onClick={() => handleOpenClaimDetails(claim)}
                              className="hover:bg-amber-100 transition-colors"
                              sx={{ color: '#f59e0b', p: 1 }}
                            >
                              <Eye size={18} />
                            </IconButton>
                            <button
                              onClick={() => handlePayout(claim.claimId)}
                              disabled={loadingId === claim.claimId || paidClaimIds.has(claim.claimId)}
                              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${paidClaimIds.has(claim.claimId)
                                ? "bg-green-100 text-green-700 cursor-default border border-green-300"
                                : loadingId === claim.claimId
                                  ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                                  : "bg-amber-500 text-white hover:bg-amber-600 shadow-sm"
                                }`}
                            >
                              {loadingId === claim.claimId ? (
                                <CircularProgress size={14} color="inherit" />
                              ) : paidClaimIds.has(claim.claimId) ? (
                                <>
                                  <CheckCircle size={14} />
                                  Paid
                                </>
                              ) : (
                                <>
                                  Pay Now
                                  <ArrowRight size={14} />
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {claims.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-20 text-center">
                          <div className="flex flex-col items-center gap-4">
                            <div className="p-4 bg-neutral-50 rounded-full text-neutral-200">
                              <Receipt className="w-12 h-12" />
                            </div>
                            <div>
                              <p className="text-neutral-800 font-semibold text-lg">No pending payouts</p>
                              <p className="text-neutral-500">There are no approved claims waiting for payout at this time.</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Payout History Tab */}
        {activeTab === 1 && (
          <Card sx={{
            borderRadius: "1rem",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
            border: "1px solid rgba(251, 191, 36, 0.2)",
            overflow: 'hidden'
          }}>
            <CardContent sx={{ p: 0 }}>
              {loading.history ? (
                <Box p={8} textAlign="center">
                  <CircularProgress sx={{ color: '#f59e0b' }} />
                  <Typography className="mt-4 text-neutral-600 font-medium italic">
                    Loading history...
                  </Typography>
                </Box>
              ) : error ? (
                <Box p={4} textAlign="center">
                  <Typography color="error">{error}</Typography>
                </Box>
              ) : filteredHistory.length === 0 ? (
                <Box p={8} textAlign="center">
                  <div className="flex flex-col items-center gap-4 text-neutral-400">
                    <FileCheck className="w-16 h-16 opacity-20" />
                    <Typography variant="h6">No payout records found</Typography>
                    <Typography variant="body2">Try adjusting your search criteria</Typography>
                  </div>
                </Box>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'neutral.50' }}>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Client</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Approved Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Paid At</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'center' }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'right' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredHistory.map((row) => (
                        <TableRow key={row.payoutReference} hover sx={{ '&:hover': { bgcolor: 'amber.50/30' } }}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>{row.clientFullName || row.receiverName || "N/A"}</Typography>
                            <Typography variant="caption" color="text.secondary">{row.clientPhoneNumber || row.receiverPhoneNumber || "No Phone"}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700} color="amber.800">
                              {row.approvedAmount.toLocaleString()} ETB
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Clock className="w-3 h-3 text-neutral-400" />
                              <Typography variant="caption">
                                {new Date(row.paidAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={row.claimType}
                              size="small"
                              variant="outlined"
                              sx={{
                                fontSize: '0.7rem',
                                borderColor: row.claimType.toLowerCase() === 'motor' ? '#3b82f6' : '#ec4899',
                                color: row.claimType.toLowerCase() === 'motor' ? '#2563eb' : '#db2777',
                                bgcolor: row.claimType.toLowerCase() === 'motor' ? '#eff6ff' : '#fdf2f8'
                              }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={row.payoutStatus}
                              color={statusColor(row.payoutStatus)}
                              size="small"
                              sx={{ fontWeight: 600, minWidth: 80 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenPayoutDetails(row)}
                              sx={{ color: '#f59e0b', '&:hover': { bgcolor: '#fef3c7' } }}
                            >
                              <Eye size={18} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Paid Claims Tab - New Tab */}
        {activeTab === 2 && (
          <Card sx={{
            borderRadius: "1rem",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
            border: "1px solid rgba(251, 191, 36, 0.2)",
            overflow: 'hidden'
          }}>
            <CardContent sx={{ p: 0 }}>
              {loading.history ? (
                <Box p={8} textAlign="center">
                  <CircularProgress sx={{ color: '#f59e0b' }} />
                  <Typography className="mt-4 text-neutral-600 font-medium italic">
                    Loading paid claims...
                  </Typography>
                </Box>
              ) : error ? (
                <Box p={4} textAlign="center">
                  <Typography color="error">{error}</Typography>
                </Box>
              ) : filteredPaidClaims.length === 0 ? (
                <Box p={8} textAlign="center">
                  <div className="flex flex-col items-center gap-4 text-neutral-400">
                    <CheckSquare className="w-16 h-16 opacity-20" />
                    <Typography variant="h6">No paid claims found</Typography>
                    <Typography variant="body2">Try adjusting your search criteria</Typography>
                  </div>
                </Box>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'green.50' }}>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Client</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Paid Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Paid At</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Payout Reference</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'right' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredPaidClaims.map((row) => (
                        <TableRow key={row.payoutReference} hover sx={{ '&:hover': { bgcolor: 'green.50/30' } }}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>{row.clientFullName || row.receiverName || "N/A"}</Typography>
                            <Typography variant="caption" color="text.secondary">{row.clientPhoneNumber || row.receiverPhoneNumber || "No Phone"}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700} color="green.800">
                              {row.approvedAmount.toLocaleString()} ETB
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Clock className="w-3 h-3 text-neutral-400" />
                              <Typography variant="caption">
                                {new Date(row.paidAt).toLocaleDateString(undefined, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={row.claimType}
                              size="small"
                              variant="outlined"
                              sx={{
                                fontSize: '0.7rem',
                                borderColor: row.claimType.toLowerCase() === 'motor' ? '#3b82f6' : '#ec4899',
                                color: row.claimType.toLowerCase() === 'motor' ? '#2563eb' : '#db2777',
                                bgcolor: row.claimType.toLowerCase() === 'motor' ? '#eff6ff' : '#fdf2f8'
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" className="font-mono text-neutral-600">
                              {row.payoutReference}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenPayoutDetails(row)}
                              sx={{ color: '#10b981', '&:hover': { bgcolor: '#d1fae5' } }}
                            >
                              <Eye size={18} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* All Claims Tab - Now shows only UNPAID claims */}
        {activeTab === 3 && (
          <Card sx={{
            borderRadius: "1rem",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
            border: "1px solid rgba(251, 191, 36, 0.2)",
            overflow: 'hidden'
          }}>
            <CardContent sx={{ p: 0 }}>
              {loading.claims || loading.history ? (
                <Box p={8} textAlign="center">
                  <CircularProgress sx={{ color: '#f59e0b' }} />
                  <Typography className="mt-4 text-neutral-600 font-medium italic">
                    Loading all claims...
                  </Typography>
                </Box>
              ) : error ? (
                <Box p={4} textAlign="center">
                  <Typography color="error">{error}</Typography>
                </Box>
              ) : filteredCombinedData.length === 0 ? (
                <Box p={8} textAlign="center">
                  <div className="flex flex-col items-center gap-4 text-neutral-400">
                    <Layers className="w-16 h-16 opacity-20" />
                    <Typography variant="h6">No claims found</Typography>
                    <Typography variant="body2">Try adjusting your search or filters</Typography>
                  </div>
                </Box>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'neutral.50' }}>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Client</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Claim Type</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'center' }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'right' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredCombinedData.map((item) => {
                        const status = getStatusText(item);
                        return (
                          <TableRow
                            key={item.type === 'pending' ? item.claimId : item.payoutReference}
                            hover
                            sx={{
                              '&:hover': { bgcolor: 'amber.50/30' },
                              ...(item.type === 'pending' && { bgcolor: '#fffbeb' })
                            }}
                          >
                            <TableCell>
                              <Chip
                                label={item.type === 'pending' ? 'Pending' : 'Processed'}
                                size="small"
                                color={item.type === 'pending' ? 'warning' : 'success'}
                                variant="outlined"
                                sx={{ fontWeight: 600 }}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>{item.clientFullName || (item as any).clientName || (item as any).customerName || (item as any).fullName || "N/A"}</Typography>
                              <Typography variant="caption" color="text.secondary">{item.clientPhoneNumber || "No Phone"}</Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={item.claimType || 'General'}
                                size="small"
                                variant="outlined"
                                sx={{
                                  fontSize: '0.7rem',
                                  borderColor: (item.claimType || '').toLowerCase() === 'motor' ? '#3b82f6' : '#ec4899',
                                  color: (item.claimType || '').toLowerCase() === 'motor' ? '#2563eb' : '#db2777',
                                  bgcolor: (item.claimType || '').toLowerCase() === 'motor' ? '#eff6ff' : '#fdf2f8'
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight={700} color="amber.800">
                                {item.approvedAmount.toLocaleString()} ETB
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Box display="flex" alignItems="center" gap={1}>
                                <Calendar className="w-3 h-3 text-neutral-400" />
                                <Typography variant="caption">
                                  {item.type === 'pending'
                                    ? new Date(item.approvedAt).toLocaleDateString()
                                    : new Date(item.paidAt).toLocaleDateString()
                                  }
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell align="center">
                              <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                                {getStatusIcon(status)}
                                <Chip
                                  label={status}
                                  color={statusColor(status)}
                                  size="small"
                                  sx={{ fontWeight: 600, minWidth: 100 }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell align="right">
                              {item.type === 'pending' ? (
                                <div className="flex items-center justify-end gap-2">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleOpenClaimDetails(item)}
                                    sx={{ color: '#f59e0b', '&:hover': { bgcolor: '#fef3c7' } }}
                                  >
                                    <Eye size={18} />
                                  </IconButton>
                                  <button
                                    onClick={() => handlePayout(item.claimId)}
                                    disabled={loadingId === item.claimId || paidClaimIds.has(item.claimId)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${paidClaimIds.has(item.claimId)
                                      ? "bg-green-100 text-green-700 cursor-default border border-green-300"
                                      : loadingId === item.claimId
                                        ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                                        : "bg-amber-500 text-white hover:bg-amber-600 shadow-sm"
                                      }`}
                                  >
                                    {loadingId === item.claimId ? (
                                      <CircularProgress size={12} color="inherit" />
                                    ) : paidClaimIds.has(item.claimId) ? (
                                      <>
                                        <CheckCircle size={12} />
                                        Paid
                                      </>
                                    ) : (
                                      <>
                                        Pay
                                        <ArrowRight size={12} />
                                      </>
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <IconButton
                                  size="small"
                                  onClick={() => handleOpenPayoutDetails(item)}
                                  sx={{ color: '#f59e0b', '&:hover': { bgcolor: '#fef3c7' } }}
                                >
                                  <Eye size={18} />
                                </IconButton>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Approved Claim Details Modal */}
      <Dialog
        open={!!selectedClaim}
        onClose={handleCloseDetails}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '1.5rem', p: 0, overflow: 'hidden' }
        }}
      >
        {selectedClaim && (
          <div className="bg-white">
            <div className="flex justify-between items-center p-6 border-b border-amber-100 bg-amber-50/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Receipt className="w-5 h-5 text-amber-600" />
                </div>
                <h2 className="text-xl font-bold text-neutral-800">
                  Claim Approval Details
                </h2>
              </div>
              <IconButton onClick={handleCloseDetails} size="small" className="hover:bg-amber-100 transition-colors">
                <X size={20} className="text-neutral-500" />
              </IconButton>
            </div>

            <div className="p-8">
              <div className="space-y-6">
                <div className="bg-neutral-800 text-white p-6 rounded-2xl shadow-xl flex items-center justify-between overflow-hidden relative">
                  <div className="relative z-10">
                    <p className="text-amber-400 text-xs font-bold uppercase tracking-[0.2em] mb-1">Total Payout Amount</p>
                    <h3 className="text-3xl font-black tracking-tight leading-none">
                      {selectedClaim.approvedAmount.toLocaleString()} <span className="text-sm font-bold opacity-70">ETB</span>
                    </h3>
                  </div>
                  <div className="absolute -right-4 top-1/2 -translate-y-1/2 opacity-10">
                    <DollarSign size={100} />
                  </div>
                  <div className="bg-amber-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest z-10">
                    Approved
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-2">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      <User size={12} /> Client
                    </p>
                    <p className="text-base font-bold text-neutral-800 px-1">{selectedClaim.clientFullName || selectedClaim.clientName || (selectedClaim as any).customerName || selectedClaim.fullName || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      <Phone size={12} /> Contact
                    </p>
                    <p className="text-base font-bold text-neutral-800 px-1">{selectedClaim.clientPhoneNumber || "No Phone"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      <FileText size={12} /> Claim Type
                    </p>
                    <div className="px-1 mt-1">
                      <span className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${(selectedClaim.claimType || '').toLowerCase() === 'motor'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-pink-100 text-pink-700'
                        }`}>
                        {selectedClaim.claimType || 'General'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      <Calendar size={12} /> Approval Date
                    </p>
                    <p className="text-sm font-bold text-neutral-800 px-1">
                      {new Date(selectedClaim.approvedAt).toLocaleDateString(undefined, {
                        dateStyle: 'medium'
                      })}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 text-left">
                  <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider px-1">Description</p>
                  <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 text-sm text-neutral-700 leading-relaxed italic border-l-4 border-l-amber-400">
                    "{selectedClaim.claimDescription || "No claim description available."}"
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    onClick={() => handlePayout(selectedClaim.claimId)}
                    disabled={loadingId === selectedClaim.claimId}
                    className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-sm transition-all shadow-lg flex items-center justify-center gap-3 ${loadingId === selectedClaim.claimId
                      ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                      : "bg-amber-500 text-white hover:bg-amber-600 hover:shadow-amber-200 active:scale-[0.98]"
                      }`}
                  >
                    {loadingId === selectedClaim.claimId ? (
                      <>
                        <CircularProgress size={18} sx={{ color: 'inherit' }} />
                        Finalizing Payout...
                      </>
                    ) : (
                      <>
                        Process & Disburse ETB {selectedClaim.approvedAmount.toLocaleString()}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                  <p className="text-[10px] text-center text-neutral-400 mt-4 font-medium uppercase tracking-widest">
                    Secure transaction processing powered by NIB Insurance Finance
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Dialog>

      {/* Payout History Details Modal */}
      <Dialog
        open={!!selectedPayout}
        onClose={handleCloseDetails}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '1.5rem', p: 0, overflow: 'hidden' }
        }}
      >
        {selectedPayout && (
          <div className="bg-white">
            <div className="flex justify-between items-center p-6 border-b border-amber-100 bg-amber-50/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Receipt className="w-5 h-5 text-amber-600" />
                </div>
                <h2 className="text-xl font-bold text-neutral-800">
                  Payout Detailed Information
                </h2>
              </div>
              <IconButton onClick={handleCloseDetails} size="small" className="hover:bg-amber-100 transition-colors">
                <X size={20} className="text-neutral-500" />
              </IconButton>
            </div>

            <div className="p-8">
              <div className="space-y-8">
                <div className="flex justify-between items-center bg-neutral-50 p-6 rounded-2xl border border-neutral-100 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Payout Status</p>
                    <Chip
                      label={selectedPayout.payoutStatus}
                      color={statusColor(selectedPayout.payoutStatus)}
                      size="small"
                      sx={{ fontWeight: 700, px: 1 }}
                    />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">Approved Amount</p>
                    <p className="text-2xl font-black text-amber-600">
                      {selectedPayout.approvedAmount.toLocaleString()} <span className="text-sm font-bold">ETB</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 px-2">
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Client Name</p>
                    <p className="text-base font-bold text-neutral-800">{selectedPayout.clientFullName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Phone Number</p>
                    <p className="text-base font-bold text-neutral-800">{selectedPayout.clientPhoneNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Claim Type</p>
                    <div className="mt-1">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedPayout.claimType.toLowerCase() === 'motor'
                        ? 'bg-blue-50 text-blue-600 border border-blue-100'
                        : 'bg-pink-50 text-pink-600 border border-pink-100'
                        }`}>
                        {selectedPayout.claimType.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Paid On</p>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <Clock size={14} className="text-neutral-400" />
                      <p className="text-sm font-semibold">
                        {new Date(selectedPayout.paidAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-neutral-100 mx-2"></div>

                <div className="space-y-6 px-2">
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Payout Reference</p>
                    <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100 font-mono text-sm text-neutral-700 break-all">
                      {selectedPayout.payoutReference}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Full Claim ID</p>
                    <p className="text-xs font-mono text-neutral-500 break-all">{selectedPayout.claimId}</p>
                  </div>
                </div>

                <div className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100/50">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1.5 h-4 bg-amber-400 rounded-full"></div>
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Claim Description</p>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed italic">
                    "{selectedPayout.claimDescription || "No description provided."}"
                  </p>
                </div>
              </div>

              <div className="mt-10 flex justify-end">
                <button
                  onClick={handleCloseDetails}
                  className="px-8 py-3 bg-neutral-800 text-white rounded-xl font-bold shadow-lg hover:bg-neutral-900 transition-all hover:scale-[1.02] active:scale-95 text-sm"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default ApprovedClaims;
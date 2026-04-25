import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Dialog,
} from "@mui/material";
import { Search, History, Clock, FileCheck, Eye, X, Receipt } from "lucide-react";
import { getPayoutHistory, type PayoutHistory } from "../../../api/Finance/ClaimPayoutHistory";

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

const PayoutHistoryPage: React.FC = () => {
  const [data, setData] = useState<PayoutHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedPayout, setSelectedPayout] = useState<PayoutHistory | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getPayoutHistory();
        setData(res);
      } catch {
        setError("Failed to load payout history.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    return data.filter(item =>
      item.clientFullName.toLowerCase().includes(search.toLowerCase()) ||
      item.claimType.toLowerCase().includes(search.toLowerCase()) ||
      item.payoutStatus.toLowerCase().includes(search.toLowerCase()) ||
      item.claimId.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  const handleOpenDetails = (payout: PayoutHistory) => {
    setSelectedPayout(payout);
  };

  const handleCloseDetails = () => {
    setSelectedPayout(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50 flex flex-col items-center justify-center">
        <CircularProgress sx={{ color: '#f59e0b' }} />
        <p className="mt-4 text-neutral-600 font-medium italic">Loading history...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      {/* Header */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-amber-200 py-12 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-100 rounded-lg">
              <History className="w-6 h-6 text-amber-600" />
            </div>
            <h1 className="text-3xl font-bold text-neutral-800">
              Finance Payout History
            </h1>
          </div>
          <p className="text-neutral-600 text-lg">
            A comprehensive record of all processed claim payouts.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <Card sx={{
          borderRadius: "1rem",
          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
          border: "1px solid rgba(251, 191, 36, 0.2)",
          overflow: 'hidden'
        }}>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: 4, bgcolor: '#fff' }}>
              <TextField
                fullWidth
                placeholder="Search by client, type, or status…"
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
            </Box>

            {error ? (
              <Box p={4} textAlign="center">
                <Typography color="error">{error}</Typography>
              </Box>
            ) : filteredData.length === 0 ? (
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
                    {filteredData.map((row) => (
                      <TableRow key={row.payoutReference} hover sx={{ '&:hover': { bgcolor: 'amber.50/30' } }}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{row.clientFullName}</Typography>
                          <Typography variant="caption" color="text.secondary">{row.clientPhoneNumber}</Typography>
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
                            onClick={() => handleOpenDetails(row)}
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
      </div>

      {/* Details Dialog */}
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
                {/* Status and Amount Card */}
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

                {/* Primary Info Grid */}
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

                {/* References */}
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

                {/* Description */}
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

export default PayoutHistoryPage;

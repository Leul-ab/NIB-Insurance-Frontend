import React, { useEffect, useState } from "react";
import {
    getApprovedClaims,
    payoutClaim,
    type ApprovedClaim,
} from "../../../../api/Finance/Payout/Payout";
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
    FileText
} from "lucide-react";
import {
    Dialog,
    IconButton,
    CircularProgress,
} from "@mui/material";

const ApprovedClaims = () => {
    const [claims, setClaims] = useState<ApprovedClaim[]>([]);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [selectedClaim, setSelectedClaim] = useState<ApprovedClaim | null>(null);

    const fetchClaims = async () => {
        try {
            const data = await getApprovedClaims();
            setClaims(data);
        } catch (err) {
            console.error("Failed to load approved claims", err);
        }
    };

    useEffect(() => {
        fetchClaims();
    }, []);

    const handlePayout = async (claimId: string) => {
        try {
            setLoadingId(claimId);
            await payoutClaim(claimId);
            // remove paid claim from list
            setClaims(prev => prev.filter(c => c.claimId !== claimId));
            setSelectedClaim(null); // close modal if it was open
        } catch (err: any) {
            console.error("Payout failed. Full error response:", err.response);
            const errorData = err.response?.data;
            let errorMsg = "Payout failed.";

            if (typeof errorData === 'string') {
                errorMsg = errorData;
            } else if (errorData?.message) {
                errorMsg = errorData.message;
            } else if (errorData?.errors) {
                errorMsg = Object.values(errorData.errors).flat().join(", ");
            } else if (errorData) {
                errorMsg = JSON.stringify(errorData);
            } else {
                errorMsg = err.message;
            }

            console.error("Payout Final Error Message:", errorMsg);
            alert(`⚠️ Payout Failed\n\nReason: ${errorMsg}\n\nStatus: ${err.response?.status} ${err.response?.statusText}\n\nCheck the console for full response details.`);
        } finally {
            setLoadingId(null);
        }
    };

    const handleOpenDetails = (claim: ApprovedClaim) => {
        setSelectedClaim(claim);
    };

    const handleCloseDetails = () => {
        setSelectedClaim(null);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
            {/* Header */}
            <div className="bg-white/50 backdrop-blur-sm border-b border-amber-200 py-12 mb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-100 rounded-lg">
                            <CreditCard className="w-6 h-6 text-amber-600" />
                        </div>
                        <h1 className="text-3xl font-bold text-neutral-800">
                            Approved Claims – Finance
                        </h1>
                    </div>
                    <p className="text-neutral-600 text-lg">
                        Review and process payouts for claims approved by management.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 overflow-hidden mb-12">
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
                                                <span className="font-bold text-neutral-800">{claim.clientFullName || claim.clientName || "N/A"}</span>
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
                                                    onClick={() => handleOpenDetails(claim)}
                                                    className="hover:bg-amber-100 transition-colors"
                                                    sx={{ color: '#f59e0b', p: 1 }}
                                                >
                                                    <Eye size={18} />
                                                </IconButton>
                                                <button
                                                    onClick={() => handlePayout(claim.claimId)}
                                                    disabled={loadingId === claim.claimId}
                                                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${loadingId === claim.claimId
                                                        ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                                                        : "bg-amber-500 text-white hover:bg-amber-600 shadow-sm"
                                                        }`}
                                                >
                                                    {loadingId === claim.claimId ? (
                                                        <CircularProgress size={14} color="inherit" />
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
                </div>
            </div>

            {/* Details Modal */}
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
                                {/* Amount Overlay */}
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

                                {/* Information Sections */}
                                <div className="grid grid-cols-2 gap-6 pt-2">
                                    <div className="space-y-1">
                                        <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                                            <User size={12} /> Client
                                        </p>
                                        <p className="text-base font-bold text-neutral-800 px-1">{selectedClaim.clientFullName || selectedClaim.clientName || "N/A"}</p>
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

                                {/* Description Box */}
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
        </div>
    );
};

export default ApprovedClaims;

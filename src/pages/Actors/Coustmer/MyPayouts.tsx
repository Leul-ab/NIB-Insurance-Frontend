import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyPayouts, type ClientPayout } from "../../../api/Coustomer/payout/PayoutApi";
import { Eye, DollarSign, Calendar, User, Phone, CheckCircle, Hexagon, Zap, Shield, Clock } from "lucide-react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
} from "@mui/material";

const Detail = ({ label, value, icon: Icon }: { label: string; value: string; icon?: React.ElementType }) => (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
        {Icon && (
            <div className="flex-shrink-0 w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                <Icon className="w-5 h-5 text-amber-600" />
            </div>
        )}
        <div className="flex-1">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">{label}</p>
            <p className="text-sm font-semibold text-gray-900">{value}</p>
        </div>
    </div>
);

const MyPayouts: React.FC = () => {
    const navigate = useNavigate();
    const [payouts, setPayouts] = useState<ClientPayout[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [selectedPayout, setSelectedPayout] = useState<ClientPayout | null>(null);

    const handleOpen = (payout: ClientPayout) => {
        setSelectedPayout(payout);
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setSelectedPayout(null);
    };

    useEffect(() => {
        const fetchPayouts = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const data = await getMyPayouts(token);
                setPayouts(data);
            } catch (error) {
                console.error("Failed to load payouts", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPayouts();
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-center items-center min-h-[400px]">
                        <div className="flex flex-col items-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mb-4"></div>
                            <p className="text-amber-900/60 font-medium">Gathering your nectar settlements...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-10">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200">
                            <Hexagon className="w-8 h-8 text-white fill-white/20" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-amber-900">My Payouts</h1>
                            <p className="text-amber-900/60 font-medium">Completed settlements from your insurance hive</p>
                        </div>
                    </div>
                </div>

                {/* Payout Cards Grid */}
                {payouts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {payouts.map((payout) => (
                            <div
                                key={payout.claimId}
                                className="bg-white/70 backdrop-blur-md rounded-3xl border border-amber-200/50 shadow-sm hover:shadow-xl hover:shadow-amber-100 hover:-translate-y-1 transition-all duration-300 overflow-hidden group"
                            >
                                {/* Card Header */}
                                <div className="p-6 border-b border-amber-100/50">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 bg-amber-100 text-amber-700 border border-amber-200">
                                                    <CheckCircle className="w-3 h-3" />
                                                    Paid
                                                </span>
                                                <span className="px-2 py-1 rounded-md text-xs font-bold bg-neutral-100 text-neutral-600 uppercase tracking-tight">
                                                    {payout.claimType}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-amber-900">
                                                {payout.clientFullName}
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => handleOpen(payout)}
                                            className="p-2.5 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white transition-all duration-300 shadow-sm"
                                            title="View Details"
                                        >
                                            <Zap className="w-5 h-5 fill-current" />
                                        </button>
                                    </div>

                                    {/* Amount */}
                                    <div className="flex items-center gap-4 py-2">
                                        <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl flex items-center justify-center shadow-inner">
                                            <DollarSign className="w-7 h-7 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-amber-900/40 uppercase tracking-wider">Settlement Amount</p>
                                            <p className="text-2xl font-black text-amber-900">
                                                {formatCurrency(payout.approvedAmount)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-6 space-y-4">
                                    {/* Date Info */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center border border-amber-100">
                                                <Calendar className="w-4 h-4 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-amber-900/40 uppercase">Paid Date</p>
                                                <p className="text-sm font-bold text-amber-900">
                                                    {new Date(payout.paidAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-yellow-50 rounded-xl flex items-center justify-center border border-yellow-100">
                                                <Shield className="w-4 h-4 text-yellow-600" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-amber-900/40 uppercase">Incident Date</p>
                                                <p className="text-sm font-bold text-amber-900">
                                                    {new Date(payout.incidentDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Reference */}
                                    {/* <div className="bg-gray-50 rounded-lg p-3"> */}
                                    {/* <p className="text-xs text-gray-500 mb-1">Reference ID</p> */}
                                    <p className="text-sm font-mono text-gray-900 truncate">
                                        {/* {payout.payoutReference} */}
                                    </p>
                                    {/* </div> */}
                                </div>

                                {/* Card Footer */}
                                <div className="p-4 bg-amber-50/30 border-t border-amber-100/50">
                                    <button
                                        onClick={() => handleOpen(payout)}
                                        className="w-full py-2.5 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all duration-300 shadow-sm shadow-amber-200 flex items-center justify-center gap-2"
                                    >
                                        <Eye className="w-4 h-4" />
                                        Review Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white/40 backdrop-blur-md rounded-3xl border-2 border-dashed border-amber-200 p-16 text-center">
                        <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                            <DollarSign className="w-12 h-12 text-amber-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-amber-900 mb-3">The Hive is Waiting</h3>
                        <p className="text-amber-900/50 max-w-md mx-auto mb-10 font-medium">
                            You don't have any payout records yet. Once your claims are successfully harvested and processed, they will appear here.
                        </p>
                        <button
                            onClick={() => navigate("/claims")}
                            className="px-8 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-200"
                        >
                            View My Claims
                        </button>
                    </div>
                )}
            </div>

            {/* Details Dialog */}
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '24px',
                        boxShadow: '0 25px 70px rgba(180, 83, 9, 0.2)',
                        overflow: 'hidden',
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(251, 191, 36, 0.3)'
                    }
                }}
            >
                {selectedPayout && (
                    <>
                        {/* Dialog Header */}
                        <div className="bg-gradient-to-r from-amber-500 to-yellow-600 p-5 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-5 opacity-10">
                                <Hexagon className="w-24 h-24 fill-current" />
                            </div>
                            <div className="flex items-center justify-between relative z-10">
                                <DialogTitle className="p-0 flex items-center gap-3">
                                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
                                        <Zap className="w-6 h-6 text-white fill-white/20" />
                                    </div>
                                    <div>
                                        <span className="text-xl font-black block">Payout Receipt</span>
                                        <p className="text-white/80 text-xs font-bold uppercase tracking-widest mt-0.5">
                                            {selectedPayout.claimType} • REF: #{selectedPayout.claimId.slice(-6)}
                                        </p>
                                    </div>
                                </DialogTitle>
                                <IconButton
                                    onClick={handleClose}
                                    className="text-white hover:bg-white/10"
                                    size="small"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </IconButton>
                            </div>
                        </div>

                        <DialogContent className="p-0">
                            <div className="divide-y divide-gray-100">
                                {/* Summary Section */}
                                <div className="p-10 bg-gradient-to-b from-amber-50/50 to-white/0">
                                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                                        <div className="flex items-center gap-8">
                                            <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-3xl flex items-center justify-center shadow-lg shadow-amber-200">
                                                <DollarSign className="w-12 h-12 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-amber-900/40 uppercase tracking-[0.2em] mb-3">Settlement Approved</p>
                                                <p className="text-5xl font-black text-amber-900 tracking-tight">
                                                    {formatCurrency(selectedPayout.approvedAmount)}
                                                </p>
                                                <div className="flex items-center gap-4 mt-5">
                                                    <span className="px-4 py-2 rounded-xl text-sm font-black flex items-center gap-2 bg-amber-100 text-amber-700 border border-amber-200">
                                                        <CheckCircle className="w-4 h-4" />
                                                        HARVESTED
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-3xl border border-amber-100 p-8 shadow-sm">
                                            <div className="text-center">
                                                <p className="text-xs font-black text-amber-900/40 uppercase tracking-widest mb-3">Timestamp</p>
                                                <p className="text-xl font-black text-amber-900">
                                                    {new Date(selectedPayout.paidAt).toLocaleDateString('en-US', {
                                                        month: 'long',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                                <p className="text-amber-500 font-black text-sm mt-1 uppercase tracking-tighter">
                                                    Settlement Finalized
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Details Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
                                    {/* Left Column */}
                                    <div className="space-y-6">
                                        {/* Client Information */}
                                        <div className="bg-white/50 border border-amber-100 rounded-3xl p-8">
                                            <h4 className="font-black text-amber-900 mb-6 text-lg flex items-center gap-3">
                                                <User className="w-6 h-6 text-amber-500" />
                                                Beneficiary
                                            </h4>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                                        <User className="w-5 h-5 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Full Name</p>
                                                        <p className="font-medium text-gray-900">{selectedPayout.clientFullName}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                                                        <Phone className="w-5 h-5 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Phone Number</p>
                                                        <p className="font-medium text-gray-900">{selectedPayout.clientPhoneNumber}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Claim Information */}
                                        <div className="bg-white/50 border border-amber-100 rounded-3xl p-8">
                                            <h4 className="font-black text-amber-900 mb-6 text-lg flex items-center gap-3">
                                                <Shield className="w-6 h-6 text-amber-500" />
                                                Policy Specs
                                            </h4>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                                                        <Calendar className="w-5 h-5 text-amber-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Incident Date</p>
                                                        <p className="font-medium text-gray-900">
                                                            {new Date(selectedPayout.incidentDate).toLocaleDateString('en-US', {
                                                                year: 'numeric',
                                                                month: 'long',
                                                                day: 'numeric'
                                                            })}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Middle Column - Description */}
                                    <div className="lg:col-span-2">
                                        <div className="bg-white/80 border border-amber-100 rounded-3xl p-8 h-full shadow-sm">
                                            <h4 className="font-black text-amber-900 mb-6 text-lg">Claim Narrative</h4>
                                            <div className="p-6 bg-amber-50/30 rounded-2xl border border-amber-100/50 min-h-[200px]">
                                                <p className="text-amber-950/80 font-medium leading-relaxed italic">
                                                    "{selectedPayout.claimDescription}"
                                                </p>
                                            </div>

                                            {/* Reference ID */}
                                            <div className="mt-8">
                                                <h5 className="font-semibold text-gray-800 mb-3">Reference Information</h5>
                                                <div className="bg-gray-50 rounded-xl p-4">
                                                    <p className="text-xs text-gray-500 mb-2">Payout Reference</p>
                                                    <p className="font-mono text-sm font-semibold text-gray-900 break-all">
                                                        {selectedPayout.payoutReference}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="p-8 bg-amber-50/50 border-t border-amber-100/50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-amber-900/40">
                                            <Clock className="w-4 h-4" />
                                            <p className="text-xs font-bold uppercase tracking-widest">
                                                Settled: {new Date(selectedPayout.paidAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleClose}
                                            className="px-8 py-3 bg-amber-900 text-white rounded-2xl hover:bg-black transition-all font-black shadow-lg shadow-amber-200"
                                        >
                                            Dismiss Receipt
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </>
                )}
            </Dialog>
        </div>
    );
};

export default MyPayouts;
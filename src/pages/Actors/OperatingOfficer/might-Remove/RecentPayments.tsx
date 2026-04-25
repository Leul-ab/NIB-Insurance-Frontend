// pages/OperatingOfficer/RecentPayments.tsx
import React, { useState, useEffect } from "react";
import { getRecentPayments, type PaymentInfo } from "../../../../api/OperatingOfficer/recent";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  Calendar,
  FileText,
  Clock,
  CheckCircle,
  Search,
  Filter,
  Download,
  RefreshCw,
  ChevronRight,
  TrendingUp,
  Mail,
  Copy,
  ChevronDown,
  MoreVertical,
  AlertCircle,
  Hexagon,
  Home,
  Star
} from "lucide-react";

const RecentPayments: React.FC = () => {
  const [payments, setPayments] = useState<PaymentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedPayment, setSelectedPayment] = useState<PaymentInfo | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const recentPayments = await getRecentPayments();
      setPayments(recentPayments);
      if (recentPayments.length > 0 && !selectedPayment) {
        setSelectedPayment(recentPayments[0]);
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleRefresh = () => {
    fetchPayments();
  };

  const handleSelectPayment = (payment: PaymentInfo) => {
    setSelectedPayment(payment);
  };

  // Filter and search payments
  const filteredPayments = payments.filter(payment => {
    const matchesSearch =
      payment.clientFullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.applicationId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.clientId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "unpaid" && payment.paymentStatus === "Unpaid") ||
      (filterStatus === "paid" && payment.isPaid) ||
      (filterStatus === "pending" && payment.paymentStatus === "Pending");

    return matchesSearch && matchesFilter;
  });

  // Statistics
  const totalUnpaidAmount = payments
    .filter(p => p.paymentStatus === "Unpaid")
    .reduce((sum, p) => sum + p.premiumAmount, 0);

  const totalPaidAmount = payments
    .filter(p => p.isPaid)
    .reduce((sum, p) => sum + p.premiumAmount, 0);

  const unpaidCount = payments.filter(p => p.paymentStatus === "Unpaid").length;
  const paidCount = payments.filter(p => p.isPaid).length;
  const totalCount = payments.length;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-honey-green text-honey-green-dark border-honey-green-light';
      case 'unpaid':
        return 'bg-honey-yellow text-honey-yellow-dark border-honey-yellow-light';
      case 'pending':
        return 'bg-honey-orange text-honey-orange-dark border-honey-orange-light';
      default:
        return 'bg-honey-cream text-honey-brown border-honey-light';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    // You could use a toast notification here instead
    alert('Copied to clipboard!');
  };

  const handleSendEmail = (email: string, name: string) => {
    const subject = `Payment Reminder - Bee Insurance`;
    const body = `Dear ${name},\n\nThis is a reminder about your pending insurance payment at Bee Insurance.\n\nPlease log in to your account to complete the payment.\n\nBest regards,\nBee Insurance Team`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-honey-light via-honey-cream to-honey-gold/30 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Bee Theme */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <div className="flex items-center mb-2">
                <Hexagon className="w-8 h-8 text-amber-600 mr-2" />
                <h1 className="text-3xl font-bold text-amber-900">Recent Payments</h1>
              </div>
              <p className="text-amber-700">
                Manage all insurance payments from the dashboard
              </p>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <button
                onClick={() => navigate("/operatingdash")}
                className="px-4 py-2 border border-amber-300 rounded-xl bg-white text-amber-700 hover:bg-amber-50 transition-colors flex items-center"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Dashboard
              </button>
              <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors flex items-center"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Honeycomb Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-honey-light to-honey-gold/20 rounded-2xl border border-amber-200 p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">Total Applications</p>
                <p className="text-3xl font-bold text-amber-900 mt-1">{totalCount}</p>
              </div>
              <div className="relative">
                <Hexagon className="w-10 h-10 text-amber-500" />
                <Star className="w-6 h-6 text-amber-700 absolute -top-1 -right-1" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-amber-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              Active applications
            </div>
          </div>

          <div className="bg-gradient-to-br from-honey-green-light to-honey-green/20 rounded-2xl border border-green-200 p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Collected Payments</p>
                <p className="text-3xl font-bold text-green-900 mt-1">
                  ${totalPaidAmount.toLocaleString()}
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <div className="mt-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                {paidCount} successful
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-honey-yellow-light to-honey-yellow/20 rounded-2xl border border-yellow-200 p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600 font-medium">Pending Payments</p>
                <p className="text-3xl font-bold text-yellow-900 mt-1">
                  ${totalUnpaidAmount.toLocaleString()}
                </p>
              </div>
              <Clock className="w-10 h-10 text-yellow-500" />
            </div>
            <div className="mt-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                {unpaidCount} waiting
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-honey-orange-light to-honey-orange/20 rounded-2xl border border-orange-200 p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">Action Required</p>
                <p className="text-3xl font-bold text-orange-900 mt-1">{unpaidCount}</p>
              </div>
              <AlertCircle className="w-10 h-10 text-orange-500" />
            </div>
            <div className="mt-4 text-sm text-orange-600">
              Needs attention
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="w-full">
          {/* Payment List */}
          <div className="w-full">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-amber-100 shadow-xl">
              {/* Toolbar */}
              <div className="p-6 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-amber-500" />
                      <input
                        type="text"
                        placeholder="Search payments..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="px-4 py-3 border border-amber-300 rounded-xl bg-white hover:bg-amber-50 flex items-center text-amber-700"
                      >
                        <Filter className="w-4 h-4 mr-2" />
                        Filter
                        <ChevronDown className="w-4 h-4 ml-2" />
                      </button>
                      {showFilters && (
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-amber-200 rounded-xl shadow-lg z-10">
                          <div className="p-2">
                            <select
                              value={filterStatus}
                              onChange={(e) => setFilterStatus(e.target.value)}
                              className="w-full px-3 py-2 border border-amber-200 rounded-lg bg-white text-sm"
                            >
                              <option value="all">All Status</option>
                              <option value="unpaid">Unpaid Only</option>
                              <option value="paid">Paid Only</option>
                              <option value="pending">Pending</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                    <button className="px-4 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 flex items-center">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </button>
                  </div>
                </div>
              </div>

              {/* Payment List */}
              <div className="h-[600px] overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4"></div>
                      <p className="text-amber-700">Loading payments...</p>
                    </div>
                  </div>
                ) : filteredPayments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8">
                    <Hexagon className="w-20 h-20 text-amber-300 mb-4" />
                    <h3 className="text-xl font-semibold text-amber-800 mb-2">
                      {searchTerm ? 'No payments found' : 'Registry is empty'}
                    </h3>
                    <p className="text-amber-600 text-center">
                      {searchTerm ? 'Try different search terms' : 'No payment records yet'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-amber-100">
                    {filteredPayments.map((payment) => (
                      <div
                        key={payment.applicationId}
                        className={`p-6 hover:bg-amber-50/50 cursor-pointer transition-all duration-200 ${selectedPayment?.applicationId === payment.applicationId
                          ? 'bg-amber-100/50 border-r-4 border-amber-500'
                          : ''
                          }`}
                        onClick={() => handleSelectPayment(payment)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <div className="relative">
                                <Hexagon className="w-8 h-8 text-amber-500" />
                                <CreditCard className="w-4 h-4 text-amber-700 absolute inset-0 m-auto" />
                              </div>
                              <div>
                                <div className="flex items-center">
                                  <h4 className="font-bold text-amber-900">
                                    {payment.clientFullName}
                                  </h4>
                                  <span className="ml-3 text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                                    {payment.clientId.substring(0, 8)}...
                                  </span>
                                </div>
                                <p className="text-sm text-amber-700 mt-1 flex items-center">
                                  <FileText className="w-3 h-3 mr-1" />
                                  Application ID: {payment.applicationId.substring(0, 12)}...
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center space-x-4">
                              <div>
                                <p className="text-xl font-bold text-amber-900">
                                  ${payment.premiumAmount.toLocaleString()}
                                </p>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.paymentStatus)}`}>
                                  {payment.paymentStatus === 'Unpaid' && <Clock className="w-3 h-3 mr-1" />}
                                  {payment.isPaid ? 'Collected' : payment.paymentStatus}
                                </span>
                              </div>
                              <ChevronRight className={`w-5 h-5 text-amber-400 ${selectedPayment?.applicationId === payment.applicationId ? 'text-amber-600' : ''
                                }`} />
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-sm text-amber-700">
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center bg-amber-100/50 px-3 py-1 rounded-lg">
                              <Calendar className="w-3 h-3 mr-1" />
                              {formatDate(payment.createdAt)}
                            </span>
                            <span className="text-amber-600">
                              {formatTime(payment.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyId(payment.applicationId);
                              }}
                              className="p-1 hover:bg-amber-200 rounded-lg transition-colors"
                              title="Copy ID"
                            >
                              <Copy className="w-4 h-4 text-amber-600" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSendEmail('client@example.com', payment.clientFullName);
                              }}
                              className="p-1 hover:bg-amber-200 rounded-lg transition-colors"
                              title="Send email reminder"
                            >
                              <Mail className="w-4 h-4 text-amber-600" />
                            </button>
                            <button className="p-1 hover:bg-amber-200 rounded-lg transition-colors">
                              <MoreVertical className="w-4 h-4 text-amber-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pagination */}
              {!loading && filteredPayments.length > 0 && (
                <div className="p-6 border-t border-amber-200 bg-amber-50/50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-amber-700">
                      Showing <span className="font-bold">{filteredPayments.length}</span> of <span className="font-bold">{payments.length}</span> applications
                    </p>
                    <div className="flex items-center space-x-2">
                      <button className="px-3 py-1 border border-amber-300 rounded-lg hover:bg-amber-100 text-amber-700">
                        ← Previous
                      </button>
                      <button className="px-3 py-1 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
                        1
                      </button>
                      <button className="px-3 py-1 border border-amber-300 rounded-lg hover:bg-amber-100 text-amber-700">
                        2
                      </button>
                      <button className="px-3 py-1 border border-amber-300 rounded-lg hover:bg-amber-100 text-amber-700">
                        Next →
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentPayments;
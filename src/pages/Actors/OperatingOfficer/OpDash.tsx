import React, { useState, useEffect } from "react";
import { getOperatorDashboard } from "../../../api/OperatingOfficer/Dashboard";
import { getOperatorClaims } from "../../../api/OperatingOfficer/claimReviewApi";
import type { CustomerClaim } from "../../../api/OperatingOfficer/claimReviewApi";

import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  Activity,
  Hexagon,
  Search,
  Eye,
  Zap
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from "recharts";

const OpDash: React.FC = () => {
  const [stats, setStats] = useState<{
    total: number;
    approved: number;
    rejected: number;
    inReview: number
  } | null>(null);
  const [recentClaims, setRecentClaims] = useState<CustomerClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dashboardData, claimsData] = await Promise.all([
        getOperatorDashboard(),
        getOperatorClaims()
      ]);

      setStats({
        total: dashboardData.totalClaims,
        approved: dashboardData.approvedByOperator,
        rejected: dashboardData.rejectedClaims,
        inReview: dashboardData.pendingClaims
      });

      // Show only pending claims in the "active" section
      const pending = claimsData.filter(c =>
        c.status === "Pending"
      ).slice(0, 5);
      setRecentClaims(pending);

    } catch (error) {
      console.error("Error fetching operator data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const statCards = [
    {
      title: "Total Claims",
      description: "All historical claims",
      icon: Hexagon,
      color: "amber",
      count: stats?.total || 0,
      action: () => navigate("/operatingofficer/claim-review"),
    },
    {
      title: "Approved",
      description: "Successfully processed",
      icon: CheckCircle,
      color: "emerald",
      count: stats?.approved || 0,
      action: () => navigate("/operatingofficer/claim-review?status=Approved"),
    },
    {
      title: "Pending",
      description: "Awaiting your review",
      icon: Clock,
      color: "yellow",
      count: stats?.inReview || 0,
      action: () => navigate("/operatingofficer/claim-review?status=Pending"),
    },
    {
      title: "Rejected",
      description: "Declined requests",
      icon: XCircle,
      color: "red",
      count: stats?.rejected || 0,
      action: () => navigate("/operatingofficer/claim-review?status=Rejected"),
    }
  ];

  const quickActions = [
    {
      title: "Review Claims",
      icon: Eye,
      route: "/operatingofficer/claim-review",
      color: "from-amber-500 to-orange-600",
      description: "Process new applications"
    },
    {
      title: "Recent Transactions",
      icon: CreditCard,
      route: "/Recent-transaction",
      color: "from-blue-500 to-indigo-600",
      description: "View payment history"
    },
    {
      title: "My Profile",
      icon: Hexagon,
      route: "/operatingofficer/profile",
      color: "from-emerald-500 to-teal-600",
      description: "Update personal info"
    },
    {
      title: "Change Password",
      icon: Zap,
      route: "/operator/change-password",
      color: "from-rose-500 to-red-600",
      description: "Secure your account"
    }
  ];

  const chartData = [
    { name: 'Approved', value: stats?.approved || 0, color: '#10B981' }, // Emerald 500
    { name: 'Pending', value: stats?.inReview || 0, color: '#F59E0B' }, // Amber 500
    { name: 'Rejected', value: stats?.rejected || 0, color: '#EF4444' }, // Red 500
  ];

  const getColorClasses = (color: string) => {
    const classes: any = {
      amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
      emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
      yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600' },
      red: { bg: 'bg-red-100', text: 'text-red-600' },
      blue: { bg: 'bg-blue-100', text: 'text-blue-600' }
    };
    return classes[color] || classes.amber;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-amber-700 font-bold">Buzzing into the hive...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100/20 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <div className="flex items-center mb-2">
                <div className="p-3 bg-gradient-to-r from-amber-500 to-yellow-600 rounded-2xl shadow-lg shadow-amber-200/50 mr-4">
                  <Hexagon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-amber-900">Bee Insurance Control</h1>
                  <p className="text-amber-700 font-medium">
                    Welcome to the hive dashboard, beekeeper!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => {
            const colors = getColorClasses(card.color);
            return (
              <div
                key={index}
                className="bg-white/70 backdrop-blur-sm rounded-2xl border border-amber-200/50 p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                onClick={card.action}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-amber-600/80">{card.title}</p>
                    <p className="text-2xl font-bold text-amber-900 mt-1">{card.count}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${colors.bg} group-hover:scale-110 transition-transform`}>
                    <card.icon className={`w-6 h-6 ${colors.text}`} />
                  </div>
                </div>
                <p className="text-xs text-amber-500/70 mt-3 font-medium">{card.description}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Data Column */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-md rounded-2xl md:rounded-3xl border border-amber-200 shadow-sm p-4 md:p-6 h-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-amber-900 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-amber-500" />
                    Claims Distribution
                  </h2>
                  <p className="text-amber-600 text-xs font-medium italic">Hive productivity overview</p>
                </div>
                <div className="mt-2 sm:mt-0 px-4 py-2 bg-amber-100/50 rounded-xl border border-amber-200">
                  <p className="text-xl font-black text-amber-900 text-center">{stats?.total || 0}</p>
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Total</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="h-[250px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius="60%"
                        outerRadius="90%"
                        paddingAngle={8}
                        dataKey="value"
                        cornerRadius={8}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="white" strokeWidth={3} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-black text-amber-900">{stats?.total || 0}</span>
                    <span className="text-[8px] font-bold text-amber-500 uppercase tracking-widest">Registered</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {chartData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-50 to-transparent rounded-xl border border-amber-100/50">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full mr-3 shadow-sm" style={{ backgroundColor: item.color }} />
                        <div>
                          <p className="text-xs font-bold text-amber-900">{item.name}</p>
                          <p className="text-[10px] text-amber-600 font-medium">{item.value} Claims</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-amber-900">
                          {stats?.total ? Math.round((item.value / stats.total) * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Side Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-md rounded-2xl md:rounded-3xl border border-amber-200 shadow-sm p-4 md:p-6 h-full">
              <h2 className="text-xl font-bold text-amber-900 flex items-center mb-6">
                <Zap className="w-5 h-5 mr-2 text-amber-500" />
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => navigate(action.route)}
                    className="flex items-center p-4 bg-white border border-amber-100 rounded-2xl hover:border-amber-400 hover:shadow-md transition-all group text-left"
                  >
                    <div className={`p-3 bg-gradient-to-br ${action.color} rounded-xl text-white mr-4 shadow-sm group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-amber-900">{action.title}</p>
                      <p className="text-[10px] text-amber-600 font-medium">{action.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom - Review Queue */}
        {/* <div className="bg-white/90 backdrop-blur-md rounded-2xl md:rounded-[2.5rem] border border-amber-200 shadow-xl shadow-amber-100/20 overflow-hidden">
          <div className="p-5 md:p-8 border-b border-amber-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-amber-900">Review Queue</h2>
              <p className="text-xs md:text-sm font-medium text-amber-600 mt-1">Claims awaiting your expert nectar extraction</p>
            </div>
            <button
              onClick={() => navigate("/operatingofficer/claim-review?status=Pending")}
              className="w-full sm:w-auto px-6 py-2.5 bg-amber-100 text-amber-700 rounded-xl font-bold text-sm hover:bg-amber-200 transition-colors"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="bg-amber-50/50">
                  <th className="px-4 md:px-8 py-4 md:py-5 text-[10px] md:text-xs font-black text-amber-500 uppercase tracking-[0.2em]">Claim ID</th>
                  <th className="px-4 md:px-8 py-4 md:py-5 text-[10px] md:text-xs font-black text-amber-500 uppercase tracking-[0.2em]">Category</th>
                  <th className="px-4 md:px-8 py-4 md:py-5 text-[10px] md:text-xs font-black text-amber-500 uppercase tracking-[0.2em]">Policy Branch</th>
                  <th className="px-4 md:px-8 py-4 md:py-5 text-[10px] md:text-xs font-black text-amber-500 uppercase tracking-[0.2em]">Submission Date</th>
                  <th className="px-4 md:px-8 py-4 md:py-5 text-[10px] md:text-xs font-black text-amber-500 uppercase tracking-[0.2em] text-right">Examine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-50">
                {recentClaims.length > 0 ? (
                  recentClaims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-amber-50/30 transition-colors group">
                      <td className="px-4 md:px-8 py-4 md:py-6">
                        <span className="font-mono text-[10px] md:text-xs font-black text-amber-700 bg-amber-100/50 px-2 md:px-3 py-1 md:py-1.5 rounded-lg ring-1 ring-amber-200">
                          {claim.claimNumber}
                        </span>
                      </td>
                      <td className="px-4 md:px-8 py-4 md:py-6">
                        <div className="flex items-center text-xs md:text-sm">
                          <div className={`w-2 md:w-2.5 h-2 md:h-2.5 rounded-full mr-2 md:mr-3 ring-4 ring-opacity-20 ${claim.type === 'Motor' ? 'bg-blue-500 ring-blue-500' : 'bg-rose-500 ring-rose-500'}`} />
                          <span className="font-bold text-amber-900">{claim.type}</span>
                        </div>
                      </td>
                      <td className="px-4 md:px-8 py-4 md:py-6">
                        <span className="text-xs md:text-sm text-amber-800 font-bold">{claim.policyName}</span>
                      </td>
                      <td className="px-4 md:px-8 py-4 md:py-6 text-xs md:text-sm text-amber-600 font-bold">
                        {new Date(claim.submittedOn).toLocaleDateString()}
                      </td>
                      <td className="px-4 md:px-8 py-4 md:py-6 text-right">
                        <button
                          onClick={() => navigate(`/operatingofficer/claim-details/${claim.id}`)}
                          className="px-3 md:px-4 py-1.5 md:py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all shadow-md shadow-amber-200/50 font-bold text-[10px] md:text-xs flex items-center ml-auto"
                        >
                          <Eye className="w-3 h-3 md:w-3.5 md:h-3.5 mr-1.5 md:mr-2" />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-12 md:py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="p-4 md:p-6 bg-amber-50/50 rounded-full mb-3 md:mb-4 ring-1 ring-amber-100">
                          <Hexagon className="w-8 h-8 md:w-12 md:h-12 text-amber-200" />
                        </div>
                        <p className="text-amber-900 font-black text-base md:text-lg">Hive is Clear!</p>
                        <p className="text-amber-600 text-xs md:text-sm font-medium">There are no pending flowers to process.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default OpDash;

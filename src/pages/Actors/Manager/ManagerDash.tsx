import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  Activity
} from "lucide-react";
import { managerClaimApi, type ManagerClaimResponse } from "../../../api/Manager/managerClaimApi";

const ManagerDash: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pending: 0,
    total: 0,
    reviewed: 0
  });
  const [recentClaims, setRecentClaims] = useState<ManagerClaimResponse[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pendingClaims, allClaims] = await Promise.all([
          managerClaimApi.getPendingClaims(),
          managerClaimApi.getAllClaims()
        ]);

        setStats({
          pending: pendingClaims.length,
          total: allClaims.length,
          reviewed: allClaims.length - pendingClaims.length // Approximation
        });

        // Take first 5 pending claims as recent
        setRecentClaims(pendingClaims.slice(0, 5));
      } catch (error) {
        console.error("Failed to load manager dashboard data:", error);
      }
    };

    loadData();
  }, []);

  const quickActions = [
    {
      title: "Review Pending",
      description: "Review claims escalated for manager approval",
      icon: <AlertTriangle className="w-8 h-8" />,
      action: () => navigate("/manager/claims"),
      color: "bg-amber-500 hover:bg-amber-600"
    },
    {
      title: "All Claims",
      description: "View history of all processed claims",
      icon: <FileText className="w-8 h-8" />,
      action: () => navigate("/manager/history"), // Assuming this route exists or we use query params
      color: "bg-blue-500 hover:bg-blue-600"
    }
  ];

  const statCards = [
    { label: "Pending Review", value: stats.pending, icon: <AlertTriangle className="w-6 h-6" />, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Total Claims", value: stats.total, icon: <Shield className="w-6 h-6" />, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Processed", value: stats.reviewed, icon: <CheckCircle className="w-6 h-6" />, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      {/* Welcome Section */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-amber-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-2">Manager Dashboard</h1>
          <p className="text-neutral-600 text-lg">Overview of claim operations and approvals</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-neutral-800 mt-1">{stat.value}</p>
                </div>
                <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6 mb-8">
              <h2 className="text-xl font-bold text-neutral-800 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((item, index) => (
                  <button
                    key={index}
                    onClick={item.action}
                    className="p-6 rounded-xl border border-neutral-200/50 hover:shadow-md hover:border-amber-300 transition-all group text-left w-full h-full"
                  >
                    <div className="flex items-center mb-4">
                      <div className={`p-3 rounded-xl text-white mr-4 shadow-sm ${item.color}`}>
                        {item.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-neutral-800 group-hover:text-amber-700 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm text-neutral-500">{item.description}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-amber-600 transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Pending Claims */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6">
              <h2 className="text-xl font-bold text-neutral-800 mb-6 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-amber-600" />
                Recent Pending Reviews
              </h2>
              <div className="space-y-4">
                {recentClaims.length === 0 ? (
                  <p className="text-neutral-500 text-center py-4">No pending claims available.</p>
                ) : (
                  recentClaims.map((claim, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition-colors">
                      <div>
                        <p className="font-medium text-neutral-800">{claim.clientName}</p>
                        <p className="text-sm text-neutral-500">{claim.incidentType} • {new Date(claim.incidentDate).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="block font-medium text-neutral-800">${claim.proposedAmount.toLocaleString()}</span>
                        <button
                          onClick={() => navigate(`/manager/claims`)}
                          className="text-xs text-amber-600 hover:text-amber-700 font-medium"
                        >
                          Review →
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6">
              <h3 className="text-lg font-bold text-neutral-800 mb-4">Manager Profile</h3>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-200 rounded-full flex items-center justify-center text-amber-800 font-bold">
                    M
                  </div>
                  <div>
                    <p className="font-semibold text-amber-900">Manager Account</p>
                    <p className="text-xs text-amber-700">Senior Claims Manager</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerDash;
import React, { useState, useEffect } from "react";
// import {
//   getFinanceAnalytics,
//   type FinanceAnalytics
// } from "../../../api/Finance/financeOfficerApi";
import {
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  ArrowRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";
// import AnalyticsSummary from "../../../components/Finance/AnalyticsSummary";

import ApplicationStatusChart from "../../../components/Finance/chart/Dashboard/ApplicationStatusChart";
import ApplicationTypeChart from "../../../components/Finance/chart/Dashboard/ApplicationType";

import {
  getFinanceDashboard,
  type FinanceDashboard,
} from "../../../api/Finance/Dashboard";



const FinanceDash: React.FC = () => {
  const [analytics, setAnalytics] = useState<FinanceDashboard | null>(null);
  const navigate = useNavigate();

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const data = await getFinanceDashboard(token);
      setAnalytics(data);

    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      {/* Header */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-amber-200 py-12 mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-neutral-800 mb-2">
            Finance Officer Dashboard
          </h1>
          <p className="text-neutral-600 text-lg">
            Overview and analytics for category and subcategory applications
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quick Stats */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div
              className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-200/50 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate("/finance-applications?tab=pending")}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">Pending</p>
                  <p className="text-2xl font-bold text-neutral-800 mt-1">
                    {analytics.pendingApplications}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1">
                    Click to review <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
                <div className="p-2.5 bg-amber-50 rounded-xl">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </div>
            <div
              className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-200/50 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate("/finance-applications?tab=approved")}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Approved</p>
                  <p className="text-2xl font-bold text-neutral-800 mt-1">
                    {analytics.approvedApplications}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1">
                    View details <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
                <div className="p-2.5 bg-green-50 rounded-xl">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </div>
            <div
              className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-200/50 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate("/finance-applications?tab=rejected")}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Rejected</p>
                  <p className="text-2xl font-bold text-neutral-800 mt-1">
                    {analytics.rejectedApplications}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1">
                    View details <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
                <div className="p-2.5 bg-red-50 rounded-xl">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </div>
            <div className="relative group">
              {/* Parent Card */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-neutral-200/50
                  transition-all duration-300
                  group-hover:shadow-lg group-hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-indigo-600 font-medium">
                      Total Applications
                    </p>
                    <p className="text-3xl font-bold text-neutral-800 mt-1">
                      {analytics.totalApplications}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      Hover to view breakdown
                    </p>
                  </div>

                  <div className="p-2.5 bg-indigo-50 rounded-xl">
                    <TrendingUp className="w-5 h-5 text-indigo-600" />
                  </div>
                </div>
              </div>

              {/* Blooming Children */}
              <div
                className="absolute left-0 right-0 top-full mt-3
               opacity-0 scale-95 translate-y-2
               group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0
               transition-all duration-300
               grid grid-cols-2 gap-3 z-10 pointer-events-none"
              >
                {/* Motor */}
                <div className="bg-white rounded-xl p-4 border border-blue-200 shadow-sm pointer-events-auto">
                  <p className="text-xs text-blue-600 font-medium">Motor Applications</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {analytics.motorApplications}
                  </p>
                </div>

                {/* Life */}
                <div className="bg-white rounded-xl p-4 border border-purple-200 shadow-sm pointer-events-auto">
                  <p className="text-xs text-purple-600 font-medium">Life Applications</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {analytics.lifeApplications}
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Quick Action Card */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-8 shadow-lg text-white">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Review Applications</h2>
                <p className="text-amber-100 max-w-xl">
                  Go to the Applications page to review, approve, or reject pending category and subcategory applications.
                </p>
              </div>
              <button
                onClick={() => navigate("/client-finance-application")}
                className="bg-white text-amber-700 px-6 py-3 rounded-xl font-semibold hover:bg-amber-50 transition-colors flex items-center gap-2 shadow-sm"
              >
                Go to Applications
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <ApplicationTypeChart
              motor={analytics.motorApplications}
              life={analytics.lifeApplications}
            />

            <ApplicationStatusChart
              pending={analytics.pendingApplications}
              approved={analytics.approvedApplications}
              rejected={analytics.rejectedApplications}
            />
          </div>
        )}



        {/* Analytics Summary */}
        {/* <div className="pb-6">
          <AnalyticsSummary analytics={analytics} />
        </div> */}
      </div>
    </div>
  );
};

export default FinanceDash;

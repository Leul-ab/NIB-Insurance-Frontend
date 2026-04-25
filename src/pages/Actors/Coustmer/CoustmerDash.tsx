import React from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  FileText,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  Users,
  Star,
  ArrowRight,
  Car,
  Heart,
  DollarSign
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import {
  getClientDashboard,
  type ClientDashboardResponse
} from "../../../api/Coustomer/Dashboard/clientDashApi";
import { getClientClaims, type ClaimViewDto } from "../../../api/Coustomer/Claims/claimViewApi";
import getMyProfile from "../../../api/Coustomer/myprofile/profileApi";
import type { ClientProfile } from "../../../type/Profile";





const CoustmerDash: React.FC = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] =
    useState<ClientDashboardResponse | null>(null);
  const [claims, setClaims] = useState<ClaimViewDto[]>([]);
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [dashRes, claimsRes, profileRes] = await Promise.allSettled([
          getClientDashboard(),
          getClientClaims(),
          getMyProfile()
        ]);
        if (dashRes.status === "fulfilled") {
          setDashboard(dashRes.value);
        }
        if (claimsRes.status === "fulfilled") {
          setClaims(claimsRes.value);
        } else {
          setClaims([]);
        }
        if (profileRes.status === "fulfilled") {
          setProfile(profileRes.value);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);


  const quickActions = [
  
    {
      title: "My Policies",
      description: "View and manage your existing policies",
      icon: <FileText className="w-8 h-8" />,
      link: "/policy",
      color: "bg-green-500 hover:bg-green-600"
    },
    {
      title: "Submit Claim",
      description: "File a new insurance claim",
      icon: <AlertTriangle className="w-8 h-8" />,
      link: "/claims",
      color: "bg-orange-500 hover:bg-orange-600"
    },
    {
      title: "Make Payment",
      description: "Pay your insurance premiums",
      icon: <CreditCard className="w-8 h-8" />,
      link: "/insurance/apply/payment",
      color: "bg-purple-500 hover:bg-purple-600"
    },
      {
   title: "claim payout",
    description: "Submit and track your claim payout easily",
    icon: <DollarSign className="w-8 h-8" />, 
    link: "/my-claim-payout",
    color: "bg-blue-500 hover:bg-blue-600"

    }
  ];

  const stats = [
    {
      label: "Active Policies",
      value: dashboard ? (dashboard.motorPolicies + dashboard.lifePolicies).toString() : "0",
      icon: <FileText className="w-6 h-6" />,
      color: "text-blue-600",
      breakdown: dashboard ? {
        motor: dashboard.motorPolicies,
        life: dashboard.lifePolicies
      } : undefined
    },
    {
      label: "Total Claims",
      value: claims.length.toString(),
      icon: <AlertTriangle className="w-6 h-6" />,
      color: "text-orange-600"
    },
    {
      label: "Total Applications",
      value: dashboard?.totalApplications?.toString() ?? "0",
      icon: <Shield className="w-6 h-6" />,
      color: "text-amber-600"
    },
    {
      label: "Premium Paid",
      value: dashboard
        ? `${dashboard.totalPaidAmount.toLocaleString()} ETB`
        : "—",
      icon: <TrendingUp className="w-6 h-6" />,
      color: "text-green-600"
    },
  ];

  const recentActivities = [
    { action: "Health Insurance Premium Paid", date: "Nov 15, 2024", status: "completed" },
    { action: "Auto Insurance Claim Submitted", date: "Nov 10, 2024", status: "pending" },
    { action: "Life Insurance Policy Renewed", date: "Nov 1, 2024", status: "completed" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-amber-700 font-bold">Checking your hive...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 m-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}
      {/* Welcome Section */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-amber-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-2">
            Welcome back, {profile ? `${profile.firstName} ` : (user?.name || 'Valued Customer')}!
          </h1>
          <p className="text-neutral-600 text-lg">Here's what's happening with your insurance today</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="relative group bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-4 sm:p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="order-2 sm:order-1">
                  <p className="text-sm font-medium text-neutral-500 whitespace-nowrap">{stat.label}</p>
                  <p className="text-xl sm:text-2xl font-bold text-neutral-800">{stat.value}</p>
                  {'breakdown' in stat && stat.breakdown && (
                    <div className="flex items-center gap-2 mt-1 text-[10px] sm:text-xs font-semibold text-neutral-400">
                      <span className="flex items-center gap-1"><Car className="w-3 h-3 text-blue-400" />{stat.breakdown.motor}</span>
                      <span className="text-neutral-300">|</span>
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-pink-400" />{stat.breakdown.life}</span>
                    </div>
                  )}
                </div>
                <div className={`order-1 sm:order-2 self-start sm:self-center p-3 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>

              {/* Hover Classification Card */}
              {'breakdown' in stat && stat.breakdown && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-amber-100 p-4 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50">
                  <h4 className="text-xs font-bold text-neutral-800 mb-3 border-b border-neutral-100 pb-2">Policy Classification</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-neutral-600">
                        <Car className="w-4 h-4 text-blue-500" />
                        Motor Policies
                      </div>
                      <span className="font-bold text-neutral-800">{stat.breakdown.motor}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-neutral-600">
                        <Heart className="w-4 h-4 text-pink-500" />
                        Life Policies
                      </div>
                      <span className="font-bold text-neutral-800">{stat.breakdown.life}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Visual Overview Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* 1. Application Status Donut */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-amber-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-neutral-800 mb-6 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-amber-500" />
              Application Status
            </h3>
            <div className="h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Approved', value: dashboard?.approvedApplications || 0, color: '#10b981' },
                      { name: 'Pending', value: (dashboard?.totalApplications || 0) - (dashboard?.approvedApplications || 0), color: '#f59e0b' },
                    ].filter(d => d.value > 0)}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {[
                      { name: 'Approved', color: '#10b981' },
                      { name: 'Pending', color: '#f59e0b' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-neutral-800">{dashboard?.totalApplications || 0}</span>
                <span className="text-[10px] text-neutral-500 font-bold uppercase">Total</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center text-neutral-600">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2" />
                  Approved
                </span>
                <span className="font-bold text-neutral-800">{dashboard?.approvedApplications || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center text-neutral-600">
                  <div className="w-3 h-3 rounded-full bg-amber-500 mr-2" />
                  Pending
                </span>
                <span className="font-bold text-neutral-800">{(dashboard?.totalApplications || 0) - (dashboard?.approvedApplications || 0)}</span>
              </div>
            </div>
          </div>

          {/* 2. Policy Distribution Donut */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-amber-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-neutral-800 mb-6 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-blue-500" />
              Policy Distribution
            </h3>
            <div className="h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Motor', value: dashboard?.motorPolicies || 0, color: '#3b82f6' },
                      { name: 'Life', value: dashboard?.lifePolicies || 0, color: '#ec4899' },
                    ].filter(d => d.value > 0)}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {[
                      { name: 'Motor', color: '#3b82f6' },
                      { name: 'Life', color: '#ec4899' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-neutral-800">
                  {(dashboard?.motorPolicies || 0) + (dashboard?.lifePolicies || 0)}
                </span>
                <span className="text-[10px] text-neutral-500 font-bold uppercase">Policies</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center text-neutral-600">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                  Motor
                </span>
                <span className="font-bold text-neutral-800">{dashboard?.motorPolicies || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center text-neutral-600">
                  <div className="w-3 h-3 rounded-full bg-pink-500 mr-2" />
                  Life
                </span>
                <span className="font-bold text-neutral-800">{dashboard?.lifePolicies || 0}</span>
              </div>
            </div>
          </div>

          {/* 3. Claims Overview Donut */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-amber-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-neutral-800 mb-6 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
              Claims Overview
            </h3>
            <div className="h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Approved', value: claims.filter(c => c.status === 'Approved').length, color: '#10b981' },
                      { name: 'Pending', value: claims.filter(c => c.status === 'Pending').length, color: '#f59e0b' },
                      { name: 'Rejected', value: claims.filter(c => c.status === 'Rejected').length, color: '#ef4444' },
                      { name: 'Paid', value: claims.filter(c => c.status === 'Paid').length, color: '#8b5cf6' },
                    ].filter(d => d.value > 0)}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {[
                      { name: 'Approved', color: '#10b981' },
                      { name: 'Pending', color: '#f59e0b' },
                      { name: 'Rejected', color: '#ef4444' },
                      { name: 'Paid', color: '#8b5cf6' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-neutral-800">{claims.length}</span>
                <span className="text-[10px] text-neutral-500 font-bold uppercase">Claims</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between text-xs p-2 bg-neutral-50 rounded-lg">
                <span className="text-neutral-600">Approved</span>
                <span className="font-bold text-emerald-600">{claims.filter(c => c.status === 'Approved').length}</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-neutral-50 rounded-lg">
                <span className="text-neutral-600">Pending</span>
                <span className="font-bold text-amber-600">{claims.filter(c => c.status === 'Pending').length}</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-neutral-50 rounded-lg">
                <span className="text-neutral-600">Rejected</span>
                <span className="font-bold text-red-600">{claims.filter(c => c.status === 'Rejected').length}</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-neutral-50 rounded-lg">
                <span className="text-neutral-600">Paid</span>
                <span className="font-bold text-purple-600">{claims.filter(c => c.status === 'Paid').length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6 mb-8">
              <h2 className="text-xl font-bold text-neutral-800 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((action, index) => (
                  <Link
                    key={index}
                    to={action.link}
                    className="p-6 rounded-xl border border-neutral-200/50 hover:shadow-md hover:border-amber-300 transition-all group"
                  >
                    <div className="flex items-center mb-4">
                      <div className={`p-3 rounded-xl text-white mr-4 shadow-sm ${action.color}`}>
                        {action.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-neutral-800 group-hover:text-amber-700 transition-colors">
                          {action.title}
                        </h3>
                        <p className="text-sm text-neutral-500">{action.description}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-amber-600 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6">
              <h2 className="text-xl font-bold text-neutral-800 mb-6">Recent Activities</h2>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition-colors">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full mr-3 ${activity.status === 'completed' ? 'bg-green-500' : 'bg-amber-500'
                        }`} />
                      <div>
                        <p className="font-medium text-neutral-800">{activity.action}</p>
                        <p className="text-sm text-neutral-500">{activity.date}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${activity.status === 'completed'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                      }`}>
                      {activity.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Insurance Recommendations */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6">
              <h3 className="text-lg font-bold text-neutral-800 mb-4">Recommended for You</h3>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors">
                  <div className="flex items-center mb-2">
                    <Shield className="w-5 h-5 text-blue-600 mr-2" />
                    <h4 className="font-semibold text-blue-900">Home Insurance</h4>
                  </div>
                  <p className="text-sm text-blue-700 mb-3">Protect your home with comprehensive coverage</p>
                  <Link
                    to="/categories"
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                  >
                    Learn More →
                  </Link>
                </div>

                <div className="p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors">
                  <div className="flex items-center mb-2">
                    <Users className="w-5 h-5 text-green-600 mr-2" />
                    <h4 className="font-semibold text-green-900">Family Plan</h4>
                  </div>
                  <p className="text-sm text-green-700 mb-3">Save 15% with our family insurance bundle</p>
                  <Link
                    to="/categories"
                    className="text-green-600 hover:text-green-700 text-sm font-medium transition-colors"
                  >
                    View Plans →
                  </Link>
                </div>
              </div>
            </div>

            {/* Customer Support */}
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-6">
              <h3 className="text-lg font-bold text-neutral-800 mb-4">Need Help?</h3>
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition-colors">
                  <Star className="w-5 h-5 text-amber-600 mr-3" />
                  <div>
                    <p className="font-medium text-neutral-800">Customer Support</p>
                    <p className="text-sm text-neutral-500">24/7 assistance available</p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition-colors">
                  <FileText className="w-5 h-5 text-amber-600 mr-3" />
                  <div>
                    <p className="font-medium text-neutral-800">Policy Documents</p>
                    <p className="text-sm text-neutral-500">Download your policies</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoustmerDash;

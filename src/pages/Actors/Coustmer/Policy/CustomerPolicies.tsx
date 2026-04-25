import React, { useEffect, useMemo, useState } from "react";
import { getPaidApplications, type Policy } from "../../../../api/Coustomer/Policy/policiesApi";
import {
  FileText,
  DollarSign,
  ShieldCheck,
  CalendarDays,
  Loader2,
  CheckCircle,
  Car,
  Heart
} from "lucide-react";
import SearchBar from "../../../../reusable/UI/SearchBar";
import StatCard from "../../../../components/Customer/policy/StatCard";
import ApplicationCard from "../../../../components/Customer/policy/ApplicationCard";
import ApplicationModal from "../../../../components/Customer/policy/ApplicationModal";

const PaidApplications: React.FC = () => {
  const [applications, setApplications] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<Policy | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'full'>('preview');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'MOTOR' | 'LIFE'>('ALL');

  const loadApplications = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    
    try {
      const data = await getPaidApplications();
      setApplications(data);
      
      if (data.length === 0) {
        setError(
          searchTerm 
            ? "No matching applications found. Try different search terms."
            : "No paid applications found. Once you make a payment for an application, it will appear here."
        );
      }
    } catch (err: any) {
      setError(
        err.response?.status === 404 
          ? "No paid applications found. All paid applications will appear here once available."
          : "Failed to load applications. Please try again later."
      );
      console.error("Error loading applications:", err);
    } finally {
      if (showLoading) setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const filteredApplications = useMemo(() => {
    const q = (searchTerm || "").toLowerCase();
    return applications.filter((app) => {
      // Apply category filter
      if (categoryFilter !== 'ALL' && app.category !== categoryFilter) {
        return false;
      }
      
      // Apply search filter
      const name = app.name ?? "";
      const policyNumber = app.policyNumber ?? "";
      const description = app.description ?? "";
      return (
        name.toLowerCase().includes(q) ||
        policyNumber.toLowerCase().includes(q) ||
        description.toLowerCase().includes(q)
      );
    });
  }, [applications, searchTerm, categoryFilter]);

  const stats = useMemo(() => {
    const total = applications.length;
    const totalValue = applications.reduce((sum, app) => sum + (app.premium || 0), 0);
    const active = applications.filter(app => 
      app.status === "Active" || app.status === "Approved"
    ).length;
    const pendingRenewal = applications.filter(app => 
      app.status === "Pending Renewal" || app.status === "Pending"
    ).length;
    const motorCount = applications.filter(app => app.category === 'MOTOR').length;
    const lifeCount = applications.filter(app => app.category === 'LIFE').length;
    
    return { total, totalValue, active, pendingRenewal, motorCount, lifeCount };
  }, [applications]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadApplications(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4" />
          <p className="text-amber-700 font-medium">Loading your paid applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-white py-8 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-amber-900 mb-2">
              Paid Applications
            </h1>
            <p className="text-amber-700">
              View and manage all your paid insurance applications
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-amber-200 text-amber-700 rounded-xl hover:bg-amber-50 disabled:opacity-50 transition-colors"
            >
              {refreshing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              <span className="font-semibold">Refresh</span>
            </button>
            
            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2.5 rounded-xl">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">{stats.total} Paid</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 text-red-500 mt-0.5 flex-shrink-0">⚠️</div>
              <div>
                <p className="text-red-800 font-medium mb-1">Unable to load applications</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Applications"
            value={stats.total}
            icon={FileText}
            color="emerald"
          />
          
          <StatCard
            title="Total Premium"
            value={`$${stats.totalValue.toLocaleString()}`}
            icon={DollarSign}
            color="amber"
          />
          
          <StatCard
            title="Motor Policies"
            value={stats.motorCount}
            icon={Car}
            color="blue"
          />
          
          <StatCard
            title="Life Policies"
            value={stats.lifeCount}
            icon={Heart}
            color="purple"
          />
        </div>

        {/* Search and Filter */}
        <div className="bg-white border border-amber-100 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 md:items-center">
            <div className="flex-1">
              <SearchBar
                placeholder="Search applications by name, policy number, or description..."
                value={searchTerm}
                onChange={setSearchTerm}
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {/* Category Filters */}
              <div className="flex gap-2">
                <button
                  onClick={() => setCategoryFilter('ALL')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    categoryFilter === 'ALL'
                      ? 'bg-amber-500 text-white'
                      : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  }`}
                >
                  All ({applications.length})
                </button>
                <button
                  onClick={() => setCategoryFilter('MOTOR')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    categoryFilter === 'MOTOR'
                      ? 'bg-blue-500 text-white'
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  Motor ({stats.motorCount})
                </button>
                <button
                  onClick={() => setCategoryFilter('LIFE')}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    categoryFilter === 'LIFE'
                      ? 'bg-purple-500 text-white'
                      : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                  }`}
                >
                  Life ({stats.lifeCount})
                </button>
              </div>
              
              <button className="px-4 py-2.5 bg-amber-50 text-amber-700 rounded-xl text-sm font-semibold hover:bg-amber-100 transition-colors">
                Sort by: Recent
              </button>
            </div>
          </div>
        </div>

        {/* Applications Grid */}
        {filteredApplications.length === 0 ? (
          <div className="bg-white border border-dashed border-amber-200 rounded-2xl p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <FileText className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-2">
                {searchTerm 
                  ? "No matching applications" 
                  : categoryFilter !== 'ALL'
                  ? `No ${categoryFilter.toLowerCase()} applications found`
                  : "No paid applications yet"
                }
              </h3>
              <p className="text-amber-600 mb-6">
                {searchTerm 
                  ? "Try adjusting your search terms"
                  : categoryFilter !== 'ALL'
                  ? `No paid ${categoryFilter.toLowerCase()} insurance applications found.`
                  : "Once you make a payment for your insurance applications, they will appear here."
                }
              </p>
              {(searchTerm || categoryFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter('ALL');
                  }}
                  className="px-4 py-2 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredApplications.map((app) => (
                <ApplicationCard
                  key={app.id}
                  application={app}
                  onPreview={(app) => {
                    setSelectedApplication(app);
                    setViewMode('preview');
                  }}
                  onFullView={(app) => {
                    setSelectedApplication(app);
                    setViewMode('full');
                  }}
                  formatDate={formatDate}
                />
              ))}
            </div>
            
            {/* Results Count */}
            <div className="text-center text-amber-600 text-sm">
              Showing {filteredApplications.length} of {applications.length} application{applications.length !== 1 ? 's' : ''}
              {categoryFilter !== 'ALL' && ` in ${categoryFilter}`}
              {searchTerm && ` matching "${searchTerm}"`}
            </div>
          </>
        )}
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <ApplicationModal
          application={selectedApplication}
          viewMode={viewMode}
          onClose={() => {
            setSelectedApplication(null);
            setViewMode('preview');
          }}
          onViewModeChange={setViewMode}
          formatDate={formatDate}
        />
      )}
    </div>
  );
};

export default PaidApplications;
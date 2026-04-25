import React from "react";
import { TrendingUp } from "lucide-react";
import TrendChart from "../../reusable/UI/TrendChart";

interface TrendsSectionProps {
  trends: any;
  selectedRange: string;
  onRangeChange: (range: string) => void;
}

const TrendsSection: React.FC<TrendsSectionProps> = ({
  trends,
  selectedRange,
  onRangeChange
}) => {
  const chartData = trends
    ? [
      {
        name: "This Week",
        clients: trends.clients.addedThisWeek,
        staff: trends.staff.addedThisWeek,
      },
      {
        name: "This Month",
        clients: trends.clients.addedThisMonth,
        staff: trends.staff.addedThisMonth,
      },
      {
        name: "This Year",
        clients: trends.clients.addedThisYear,
        staff: trends.staff.addedThisYear,
      },
    ]
    : [];

  return (
    <section>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-neutral-800 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2" />
          User Trends
        </h2>
        <select
          value={selectedRange}
          onChange={(e) => onRangeChange(e.target.value)}
          className="bg-white border border-neutral-200 rounded-xl px-4 py-2 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-500 hover:border-amber-300 transition-colors shadow-sm"
        >
          <option value="Monthly">Monthly View</option>
          <option value="Yearly">Yearly View</option>
        </select>
      </div>

      {/* Trend Chart */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-5 hover:shadow-md transition-shadow">
        <TrendChart
          data={chartData}
          title={`User Growth (${selectedRange})`}
        />
      </div>
    </section>
  );
};

export default TrendsSection;
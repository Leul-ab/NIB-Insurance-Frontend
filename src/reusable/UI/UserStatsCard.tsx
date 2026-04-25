import React from "react";
import { TrendingUp } from "lucide-react";

interface UserStatsCardProps {
  period: string;
  value: number;
  borderColor: string;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
}

const UserStatsCard: React.FC<UserStatsCardProps> = ({
  period,
  value,
  borderColor,
  icon,
  bgColor,
  textColor
}) => {
  // Using explicit border colors requires the safelist or dynamic handling
  // but replacing the glass-card structure with standard design.
  return (
    <div className={`bg-white rounded-2xl shadow-sm border p-5 hover:shadow-md transition-all duration-300 ${borderColor}`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 ${bgColor} rounded-lg`}>
          {icon}
        </div>
        <div className={`flex items-center ${textColor} text-xs font-medium`}>
          <TrendingUp className="w-3 h-3 mr-1" />
          {period === "This Week" ? "New" : period === "This Month" ? "Growth" : "Total"}
        </div>
      </div>
      <h4 className="text-xl font-bold text-neutral-800 mb-1">{value}</h4>
      <p className="text-neutral-500 text-xs font-medium uppercase tracking-wide">{period}</p>
    </div>
  );
};

export default UserStatsCard; 
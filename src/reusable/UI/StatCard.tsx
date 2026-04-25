import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  isPositive: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, isPositive }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
          {icon}
        </div>
        <div className={`flex items-center text-xs font-medium ${isPositive ? 'text-green-600' : 'text-amber-600'}`}>
          {isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
          Active
        </div>
      </div>
      <h3 className="text-2xl font-bold text-neutral-800 mb-1">{value}</h3>
      <p className="text-neutral-500 text-xs font-medium uppercase tracking-wide">{title}</p>
    </div>
  );
};

export default StatCard;
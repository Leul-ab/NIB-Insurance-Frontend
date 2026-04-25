// this chart is for showing the status of all applications
// pending,approved and rejected 
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#F59E0B", "#22C55E", "#EF4444"];

interface Props {
  pending: number;
  approved: number;
  rejected: number;
}

const ApplicationStatusChart: React.FC<Props> = ({
  pending,
  approved,
  rejected,
}) => {
  const data = [
    { name: "Pending", value: pending },
    { name: "Approved", value: approved },
    { name: "Rejected", value: rejected },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200/50">
      <h3 className="text-lg font-semibold text-neutral-800 mb-4">
        Application Status
      </h3>

      <div className="h-80">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={4}
              label
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm text-neutral-500 mt-4 text-center">
        Distribution of applications by review status
      </p>
    </div>
  );
};

export default ApplicationStatusChart;

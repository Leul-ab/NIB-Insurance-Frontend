import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#3B82F6", "#8B5CF6"];

interface Props {
  motor: number;
  life: number;
}

const ApplicationTypeChart: React.FC<Props> = ({ motor, life }) => {
  const data = [
    { name: "Motor", value: motor },
    { name: "Life", value: life },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200/50">
      <h3 className="text-lg font-semibold text-neutral-800 mb-4">
        Application Types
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
        Breakdown of motor vs life insurance applications
      </p>
    </div>
  );
};

export default ApplicationTypeChart;

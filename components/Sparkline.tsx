"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

interface SparklineProps {
  data: { close: number }[];
  positive: boolean;
}

export default function Sparkline({ data, positive }: SparklineProps) {
  const chartData = data.map((d, i) => ({ i, v: d.close }));
  const color     = positive ? "#4ADE80" : "#F87171";

  return (
    <ResponsiveContainer width="100%" height={42}>
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          strokeOpacity={0.8}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

"use client";

import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface PriceChartProps {
  data: { date: Date | string; close: number }[];
  positive: boolean;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
}) => {
  if (active && payload?.length) {
    return (
      <div
        className="border border-[#2A2A24] bg-[#0D0D0B] px-3 py-2 shadow-xl"
        style={{ fontFamily: "var(--font-terminal)" }}
      >
        <p className="text-[9px] text-[#7A6035] tracking-widest uppercase mb-1">{label}</p>
        <p className="text-[13px] font-semibold text-[#D4A853] tabular-nums">
          ${Number(payload[0].value).toFixed(2)}
        </p>
      </div>
    );
  }
  return null;
};

export default function PriceChart({ data, positive }: PriceChartProps) {
  const chartData = data.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    price: d.close,
  }));

  const lineColor = positive ? "#4ADE80" : "#F87171";
  const gradId    = `grad-${positive ? "pos" : "neg"}`;

  const prices  = chartData.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const pad      = (maxPrice - minPrice) * 0.08;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={lineColor} stopOpacity={0.18} />
            <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid
          strokeDasharray="1 4"
          stroke="#1A1A18"
          vertical={false}
        />

        <XAxis
          dataKey="date"
          tick={{ fill: "#504840", fontSize: 9, fontFamily: "var(--font-terminal)" }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: "#504840", fontSize: 9, fontFamily: "var(--font-terminal)" }}
          tickLine={false}
          axisLine={false}
          width={58}
          domain={[minPrice - pad, maxPrice + pad]}
          tickFormatter={(v) => `$${v.toFixed(0)}`}
        />

        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#2A2A24", strokeWidth: 1 }} />

        <Area
          type="monotone"
          dataKey="price"
          stroke={lineColor}
          strokeWidth={1.5}
          fill={`url(#${gradId})`}
          dot={false}
          activeDot={{ r: 3, fill: lineColor, strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

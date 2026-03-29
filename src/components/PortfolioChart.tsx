"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type ChartPoint = {
  time: string;
  value: number;
};

export default function PortfolioChart({ data }: { data: ChartPoint[] }) {
  const [isMounted, setIsMounted] = useState(false);

  // Recharts often fails during SSR, this ensures it only renders on the client
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted)
    return (
      <div className="h-full w-full bg-neutral-900/50 animate-pulse rounded-xl" />
    );
  if (!data || data.length === 0)
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No data available
      </div>
    );

  return (
    <div style={{ width: "100%", height: "100%", minHeight: "300px" }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#262626"
            vertical={false}
          />

          <XAxis
            dataKey="time"
            stroke="#525252"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            stroke="#525252"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `₹${val}`}
            domain={["auto", "auto"]} // This prevents the "flat line" look
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#171717",
              border: "1px solid #404040",
              borderRadius: "8px",
            }}
            itemStyle={{ color: "#fff" }}
            labelStyle={{ color: "#737373", marginBottom: "4px" }}
            formatter={(value: any) => [
              `₹${value.toLocaleString("en-IN")}`,
              "Price",
            ]}
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke="#3b82f6" // Switched to Blue for a cleaner 'Terminal' feel
            strokeWidth={2}
            fill="url(#colorValue)"
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

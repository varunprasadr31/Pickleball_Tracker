"use client";

import { format } from "date-fns";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Panel } from "@/components/ui/panel";
import type { WeeklyTrend } from "@/lib/types";

export function WeeklyChart({ trends }: { trends: WeeklyTrend[] }) {
  const data = trends.map((trend) => ({
    label: format(new Date(trend.weekStart), "MMM d"),
    winRate: Math.round(trend.winRate),
    badServes: Number(trend.avgMissedBadServes.toFixed(1)),
    netReturns: Number(trend.avgNetReturnErrors.toFixed(1)),
  }));

  return (
    <Panel className="px-4 py-5">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">
            Weekly Trends
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold text-slate-900">
            Last 8 weeks at a glance
          </h2>
        </div>
        <p className="text-xs text-[color:var(--ink-soft)]">
          Win rate and average errors
        </p>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="rgba(22, 53, 45, 0.08)" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#71817d"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              stroke="#71817d"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 18,
                border: "1px solid rgba(23,53,45,0.08)",
                boxShadow: "0 18px 45px rgba(16,58,48,0.14)",
              }}
            />
            <Line
              type="monotone"
              dataKey="winRate"
              stroke="#0e6958"
              strokeWidth={3}
              dot={{ r: 4, fill: "#0e6958" }}
            />
            <Line
              type="monotone"
              dataKey="badServes"
              stroke="#ef7d44"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="netReturns"
              stroke="#1f8a76"
              strokeWidth={2}
              strokeDasharray="6 6"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

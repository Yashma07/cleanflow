"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { AnalyticsSummary } from "@/lib/analytics";
import { REPORT_STATUS_STYLES } from "@/lib/formatters";

const PIE_COLORS = ["#1c593c", "#7ac618", "#1896a3", "#d97706", "#e11d48"];

export function AnalyticsCharts({ data }: { data: AnalyticsSummary }) {
  const hasMonthlyData = data.monthlyProgress.length > 0;
  const hasStatusData = data.reportsByStatus.length > 0;
  const hasRiverData = data.wasteByRiver.length > 0;

  const formattedStatusData = data.reportsByStatus.map((entry) => ({
    ...entry,
    label: REPORT_STATUS_STYLES[entry.status]?.label ?? entry.status,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Monthly Waste Removed */}
      <div className="surface-card p-6">
        <div className="mb-4">
          <h3 className="font-display text-lg font-bold text-forest-950">
            Waste Removed Over Time (kg)
          </h3>
          <p className="text-xs text-forest-600">
            Measured from completed physical river cleanup events
          </p>
        </div>
        {hasMonthlyData ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dceee2" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#1c593c" }} />
                <YAxis tick={{ fontSize: 12, fill: "#1c593c" }} />
                <Tooltip />
                <Bar
                  dataKey="wasteKg"
                  name="Waste Removed (kg)"
                  fill="#24704a"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChartState message="No completed cleanup events recorded in this view yet." />
        )}
      </div>

      {/* Reports by Status */}
      <div className="surface-card p-6">
        <div className="mb-4">
          <h3 className="font-display text-lg font-bold text-forest-950">
            Pollution Reports by Lifecycle Status
          </h3>
          <p className="text-xs text-forest-600">
            Tracking reports from submission to physical restoration
          </p>
        </div>
        {hasStatusData ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={formattedStatusData}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="45%"
                  innerRadius={38}
                  outerRadius={70}
                  paddingAngle={3}
                >
                  {formattedStatusData.map((entry, idx) => (
                    <Cell
                      key={entry.status}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChartState message="No pollution reports recorded in this view yet." />
        )}
      </div>

      {/* Waste by River */}
      <div className="surface-card p-6 lg:col-span-2">
        <div className="mb-4">
          <h3 className="font-display text-lg font-bold text-forest-950">
            Restoration Output by River &amp; Waterway
          </h3>
          <p className="text-xs text-forest-600">
            Total verified kilograms of waste removed per river
          </p>
        </div>
        {hasRiverData ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.wasteByRiver} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#dceee2" />
                <XAxis type="number" tick={{ fontSize: 12, fill: "#1c593c" }} />
                <YAxis
                  dataKey="riverName"
                  type="category"
                  width={110}
                  tick={{ fontSize: 12, fill: "#133a28" }}
                />
                <Tooltip />
                <Bar
                  dataKey="wasteKg"
                  name="Waste Removed (kg)"
                  fill="#7ac618"
                  radius={[0, 8, 8, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChartState message="Complete a physical river cleanup event to populate river-by-river progress." />
        )}
      </div>
    </div>
  );
}

function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-forest-200 bg-forest-50/50 px-6 text-center text-sm text-forest-700">
      {message}
    </div>
  );
}

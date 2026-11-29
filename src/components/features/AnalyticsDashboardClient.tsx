"use client";

import { useState } from "react";
import { FlaskConical, ShieldCheck } from "lucide-react";
import type { AnalyticsSummary } from "@/lib/analytics";
import { AnalyticsCharts } from "@/components/charts/AnalyticsCharts";
import { formatKg } from "@/lib/formatters";

export function AnalyticsDashboardClient({
  realData,
  combinedData,
}: {
  realData: AnalyticsSummary;
  combinedData: AnalyticsSummary;
}) {
  const [includeSample, setIncludeSample] = useState(false);
  const active = includeSample ? combinedData : realData;

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          {includeSample ? (
            <FlaskConical className="mt-0.5 h-5 w-5 text-amber-600" />
          ) : (
            <ShieldCheck className="mt-0.5 h-5 w-5 text-forest-600" />
          )}
          <div>
            <p className="text-sm font-bold text-forest-950">
              {includeSample
                ? "Preview Mode: Actual + Sample Demo Data"
                : "Strict Mode: Actual Verified Data Only"}
            </p>
            <p className="text-xs text-forest-600">
              {includeSample
                ? `Includes ${realData.sampleCounts.reports} sample reports and ${realData.sampleCounts.events} sample events for visual preview.`
                : "Sample demo records are excluded so your real-world cleanup numbers remain 100% honest."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIncludeSample((prev) => !prev)}
          className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
            includeSample
              ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
              : "border-forest-200 bg-forest-50 text-forest-900 hover:bg-forest-100"
          }`}
        >
          {includeSample ? "Switch to Actual Data Only" : "Preview With Sample Data"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-600">
            Total Reports
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {active.totals.totalReports}
          </p>
          <p className="mt-1 text-xs text-forest-600">
            {active.totals.cleanedReports} marked cleaned
          </p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-600">
            Completed Cleanups
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {active.totals.completedEvents}
          </p>
          <p className="mt-1 text-xs text-forest-600">
            {active.totals.upcomingEvents} upcoming/ongoing
          </p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-600">
            Waste Removed
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {formatKg(active.totals.totalWasteCollectedKg)}
          </p>
          <p className="mt-1 text-xs text-forest-600">Weighed at river sites</p>
        </div>

        <div className="surface-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-600">
            Verified Volunteer Hours
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {active.totals.totalVolunteerHours} hrs
          </p>
          <p className="mt-1 text-xs text-forest-600">
            {active.totals.activeVolunteers} active volunteers
          </p>
        </div>
      </div>

      <AnalyticsCharts data={active} />
    </div>
  );
}

import { getCleaningAnalytics } from "@/lib/analytics";
import { AnalyticsDashboardClient } from "@/components/features/AnalyticsDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [realData, combinedData] = await Promise.all([
    getCleaningAnalytics(false),
    getCleaningAnalytics(true),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-forest-950">
          Cleaning Progress Analytics
        </h2>
        <p className="text-sm text-forest-700">
          Monitor real-world river restoration throughput across reports, events, and
          tonnage removed.
        </p>
      </div>

      <AnalyticsDashboardClient realData={realData} combinedData={combinedData} />
    </div>
  );
}

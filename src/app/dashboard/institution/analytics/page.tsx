import { requireRole } from "@/lib/auth/authorization";
import { getInstitutionAnalyticsAction } from "@/lib/institution/actions";
import { InstitutionAnalyticsView } from "./analytics-view";

export default async function InstitutionAnalyticsPage() {
  await requireRole("institution");

  const analyticsRes = await getInstitutionAnalyticsAction();

  if (!analyticsRes.success || !analyticsRes.analytics) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-4">
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl">
          <h2 className="text-lg font-bold text-red-900">
            Database Error: Failed to Load Institution Analytics
          </h2>
          <p className="text-sm text-red-700 mt-1">
            {analyticsRes.error || "Unable to query authorized institution metrics. Please check server connection."}
          </p>
        </div>
      </div>
    );
  }

  return <InstitutionAnalyticsView initialData={analyticsRes.analytics} />;
}

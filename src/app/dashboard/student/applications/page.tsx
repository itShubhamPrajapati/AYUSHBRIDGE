import Link from "next/link";
import {
  Briefcase,
  Sparkles,
  Building2,
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  FolderSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getStudentApplicationsAction } from "@/lib/application/actions";

export default async function StudentApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: filterStatus } = await searchParams;
  const res = await getStudentApplicationsAction(filterStatus);

  if (!res.success) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">
            Database Error: Failed to Load Applications
          </AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {res.error || "An unexpected error occurred while fetching your application tracking ledger."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const applications = res.applications || [];
  const summary = res.summary || {
    total: 0,
    saved: 0,
    initiated: 0,
    applied: 0,
    inProgress: 0,
    selected: 0,
    rejected: 0,
    withdrawn: 0,
  };

  const filterTabs = [
    { label: "All", value: "all", count: summary.total },
    { label: "Saved", value: "saved", count: summary.saved },
    { label: "Initiated", value: "initiated", count: summary.initiated },
    { label: "Applied", value: "applied", count: summary.applied },
    { label: "In Progress", value: "interview", count: summary.inProgress },
    { label: "Selected", value: "selected", count: summary.selected },
    { label: "Rejected", value: "rejected", count: summary.rejected },
    { label: "Withdrawn", value: "withdrawn", count: summary.withdrawn },
  ];

  const currentTab = filterStatus || "all";

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              My Tracked Applications
            </h1>
            <span className="px-3 py-0.5 bg-emerald-50 text-[#0E382B] rounded-full font-semibold text-[11px] uppercase tracking-wider border border-emerald-200">
              Phase H Lifecycle Ledger
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Truthfully monitor your internship & placement applications, route initiations, and interview milestones.
          </p>
        </div>

        <Link href="/dashboard/student/opportunities">
          <Button size="sm" className="gap-1.5 text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold shadow-xs">
            <FolderSearch className="h-3.5 w-3.5" />
            <span>Discover Opportunities</span>
          </Button>
        </Link>
      </div>

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Total Tracked
          </p>
          <p className="text-2xl font-bold text-slate-900">{summary.total}</p>
        </div>

        {/* Initiated */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 mb-1">
            Initiated
          </p>
          <p className="text-2xl font-bold text-amber-700">{summary.initiated}</p>
        </div>

        {/* Applied */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 mb-1">
            Applied
          </p>
          <p className="text-2xl font-bold text-emerald-700">{summary.applied}</p>
        </div>

        {/* In Progress */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 mb-1">
            In Progress
          </p>
          <p className="text-2xl font-bold text-blue-700">{summary.inProgress}</p>
        </div>

        {/* Selected */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 mb-1">
            Selected
          </p>
          <p className="text-2xl font-bold text-purple-700">{summary.selected}</p>
        </div>

        {/* Rejected */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Closed / Other
          </p>
          <p className="text-2xl font-bold text-slate-700">
            {summary.rejected + summary.withdrawn}
          </p>
        </div>
      </div>

      {/* Filter Tabs Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        {filterTabs.map((tab) => {
          const isActive = currentTab === tab.value;
          return (
            <Link
              key={tab.value}
              href={tab.value === "all" ? "/dashboard/student/applications" : `/dashboard/student/applications?status=${tab.value}`}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-[#0E382B] text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                isActive ? "bg-emerald-900 text-emerald-100" : "bg-slate-100 text-slate-600"
              }`}>
                {tab.count}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Applications Table / Cards */}
      {applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Briefcase className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            No applications tracked yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You have not initiated or tracked any applications under the current filter. Explore verified opportunities to save or direct-apply.
          </p>
          <div className="pt-2">
            <Link href="/dashboard/student/opportunities">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5 font-semibold">
                <FolderSearch className="h-3.5 w-3.5" />
                <span>Explore Opportunities</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-5">Opportunity & Company</th>
                  <th className="py-3.5 px-5">Domain</th>
                  <th className="py-3.5 px-5">Match Score</th>
                  <th className="py-3.5 px-5">Application Status</th>
                  <th className="py-3.5 px-5">Applied Date</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => {
                  const opp = app.opportunity;
                  const matchScore = app.matchScore || 100;

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/50 transition-colors group"
                    >
                      {/* Opportunity & Company */}
                      <td className="py-4 px-5">
                        <div className="font-bold text-slate-900 line-clamp-1">
                          {opp?.title || "Clinical Placement Opportunity"}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                          <Building2 className="h-3 w-3 text-emerald-600 shrink-0" />
                          <span>{opp?.company_name || "AYUSH Healthcare Organization"}</span>
                          <span>&bull;</span>
                          <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>{opp?.location || "India"}</span>
                        </div>
                      </td>

                      {/* Domain */}
                      <td className="py-4 px-5">
                        <span className="text-xs text-slate-600 font-medium">
                          {opp?.domain || "Ayurveda"}
                        </span>
                      </td>

                      {/* Match Score */}
                      <td className="py-4 px-5">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#0E382B] px-2.5 py-0.5 rounded-full font-bold text-[11px] border border-emerald-200">
                          <Sparkles className="h-3 w-3" /> {matchScore}%
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize border ${
                            app.status === "applied"
                              ? "bg-[#ECFDF5] text-[#065F46] border-emerald-200"
                              : app.status === "shortlisted" || app.status === "interview" || app.status === "screening"
                              ? "bg-[#EFF6FF] text-[#1E40AF] border-blue-200"
                              : app.status === "selected" || app.status === "completed"
                              ? "bg-[#FAF5FF] text-[#6B21A8] border-purple-200"
                              : app.status === "initiated"
                              ? "bg-[#FEF3C7] text-[#92400E] border-amber-200"
                              : app.status === "rejected"
                              ? "bg-[#FEE2E2] text-[#991B1B] border-red-200"
                              : "bg-slate-100 text-slate-700 border-slate-300"
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>

                      {/* Applied Date */}
                      <td className="py-4 px-5 text-slate-500 text-xs font-medium">
                        {app.applied_at
                          ? new Date(app.applied_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : app.status === "initiated"
                          ? "Initiated (Pending Confirm)"
                          : "Saved"}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-5 text-right">
                        <Link href={`/dashboard/student/applications/${app.id}`}>
                          <span className="text-emerald-700 font-semibold text-xs hover:underline inline-flex items-center gap-1">
                            <span>View Tracking</span>
                            <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Truthful Information Banner */}
      <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 leading-relaxed">
          <span className="font-bold text-slate-900">Truthful Application Tracking: </span>
          All records above represent your self-organized application lifecycle on AYUSH SkillBridge. Status changes from &quot;Applied&quot; to &quot;Interview&quot; or &quot;Selected&quot; allow you to log personal progress. Official job offers and interview appointments are coordinated directly by recruiting organizations.
        </div>
      </div>
    </div>
  );
}

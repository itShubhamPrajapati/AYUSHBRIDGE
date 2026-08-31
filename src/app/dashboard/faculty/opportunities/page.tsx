import Link from "next/link";
import {
  Briefcase,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireRole } from "@/lib/auth/authorization";
import {
  getFacultyCollaborationOpportunitiesAction,
  getFacultyCollaborationSummaryAction,
} from "@/lib/collaboration/actions";

export default async function FacultyOpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; tab?: string; search?: string }>;
}) {
  await requireRole("faculty");
  const { type: filterType, tab: activeTab = "all", search } = await searchParams;

  const [oppsRes, summaryRes] = await Promise.all([
    getFacultyCollaborationOpportunitiesAction({
      collaboration_type: filterType ? (filterType as import("@/types/domain").CollaborationType) : undefined,
      search,
    }),
    getFacultyCollaborationSummaryAction(),
  ]);

  if (!oppsRes.success) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">
            Database Error: Failed to Load Faculty Opportunities
          </AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {oppsRes.error || "An unexpected error occurred while querying collaboration opportunities."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const allOpportunities = oppsRes.opportunities || [];
  const summary = summaryRes.summary || {
    totalApplications: 0,
    underReview: 0,
    accepted: 0,
    completed: 0,
  };

  // Filter based on selected tab
  let displayedList = allOpportunities;
  if (activeTab === "recommended") {
    displayedList = allOpportunities.filter((o) => o.eligibility?.isEligible);
  } else if (activeTab === "applied") {
    displayedList = allOpportunities.filter(
      (o) => o.facultyApplication && o.facultyApplication.status !== "withdrawn"
    );
  } else if (activeTab === "accepted") {
    displayedList = allOpportunities.filter(
      (o) => o.facultyApplication?.status === "accepted" || o.facultyApplication?.status === "completed"
    );
  }

  const typePills = [
    { label: "All Types", value: "all" },
    { label: "Faculty Internships", value: "faculty_internship" },
    { label: "Industrial Training", value: "industrial_training" },
    { label: "FDPs", value: "fdp" },
    { label: "Consultancy", value: "consultancy" },
    { label: "Research Collaboration", value: "research_collaboration" },
    { label: "Mentorship", value: "mentorship" },
    { label: "Workshops", value: "workshop" },
    { label: "Live Projects", value: "live_industry_project" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Academician Opportunities & Industry Collaboration
            </h1>
            <span className="px-3 py-0.5 bg-emerald-50 text-emerald-800 rounded-full font-semibold text-[11px] uppercase tracking-wider border border-emerald-200">
              Phase J Academician Portal
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Discover sponsored faculty sabbaticals, industrial training, FDPs, consultancies, and collaborative research initiatives.
          </p>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-700">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">My Applications</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.totalApplications}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-700">
              <Clock className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Under Review</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.underReview}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-700">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Accepted Engagements</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.accepted}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Completed Collaborations</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.completed}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-2 overflow-x-auto">
        <Link
          href={`/dashboard/faculty/opportunities?tab=all${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === "all"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>All Opportunities ({allOpportunities.length})</span>
        </Link>

        <Link
          href={`/dashboard/faculty/opportunities?tab=recommended${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === "recommended"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Eligible for Me</span>
          </span>
        </Link>

        <Link
          href={`/dashboard/faculty/opportunities?tab=applied${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === "applied"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>My Applications ({summary.totalApplications})</span>
        </Link>

        <Link
          href={`/dashboard/faculty/opportunities?tab=accepted${filterType ? `&type=${filterType}` : ""}`}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === "accepted"
              ? "bg-[#0E382B] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>Active & Completed ({summary.accepted + summary.completed})</span>
        </Link>
      </div>

      {/* Collaboration Type Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {typePills.map((t) => {
          const isSelected = (!filterType && t.value === "all") || filterType === t.value;
          return (
            <Link
              key={t.value}
              href={`/dashboard/faculty/opportunities?tab=${activeTab}${t.value !== "all" ? `&type=${t.value}` : ""}`}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors border whitespace-nowrap ${
                isSelected
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {/* Grid of Opportunities */}
      {displayedList.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Briefcase className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            No faculty collaboration opportunities are currently published
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try adjusting your filter or check back soon for upcoming industrial training, research sabbaticals, and FDPs.
          </p>
          <div className="pt-2">
            <Link href="/dashboard/faculty/opportunities?tab=all">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold">
                <span>View All Opportunities</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedList.map((opp) => {
            const app = opp.facultyApplication;
            const part = opp.facultyParticipation;

            return (
              <div
                key={opp.id}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-emerald-200">
                      {opp.collaboration_type.replace(/_/g, " ")}
                    </span>

                    {app ? (
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold capitalize ${
                          app.status === "accepted" || app.status === "completed"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                            : app.status === "under_review" || app.status === "shortlisted"
                            ? "bg-blue-100 text-blue-800 border-blue-300"
                            : app.status === "rejected"
                            ? "bg-red-100 text-red-800 border-red-300"
                            : "bg-amber-100 text-amber-800 border-amber-300"
                        }`}
                      >
                        {app.status.replace(/_/g, " ")}
                      </Badge>
                    ) : opp.eligibility?.isEligible ? (
                      <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Eligible
                      </span>
                    ) : null}
                  </div>

                  {/* Title & Organization */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2">
                      {opp.title}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <Building2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="line-clamp-1">{opp.organization_name} &bull; {opp.domain}</span>
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {opp.description}
                  </p>

                  {/* Target Competencies */}
                  {opp.skills && opp.skills.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Target Competencies
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {opp.skills.slice(0, 2).map((s) => (
                          <span
                            key={s.skill_id}
                            className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium"
                          >
                            {s.skill?.name || "Skill"} &bull; {s.minimum_level}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Participation outcome badge if completed */}
                  {part?.participation_status === "completed" && part.outcome && (
                    <div className="p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-[11px] text-purple-900 space-y-0.5">
                      <span className="font-bold block">Outcome Recorded:</span>
                      <span className="line-clamp-1 italic">{part.outcome}</span>
                    </div>
                  )}

                  {/* Metadata Row */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" /> {opp.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3 text-slate-400" /> Cap: {opp.capacity}
                    </span>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="pt-4 mt-2">
                  <Link href={`/dashboard/faculty/opportunities/${opp.id}`}>
                    <Button
                      size="sm"
                      className={`w-full text-xs font-semibold h-9 gap-1 shadow-xs ${
                        app?.status === "accepted" || app?.status === "completed"
                          ? "bg-[#0E382B] hover:bg-[#184F3E] text-white"
                          : app
                          ? "bg-blue-700 hover:bg-blue-800 text-white"
                          : "bg-[#0E382B] hover:bg-[#184F3E] text-white"
                      }`}
                    >
                      <span>{app ? "View Application & Status" : "View Opportunity & Apply"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

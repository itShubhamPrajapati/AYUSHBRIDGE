import Link from "next/link";
import {
  Plus,
  Clock,
  Users,
  Building2,
  FileCheck2,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth/authorization";
import { getOrganizerCollaborationSummaryAction } from "@/lib/collaboration/actions";

export default async function InstitutionCollaborationPage() {
  await requireRole("institution");
  const res = await getOrganizerCollaborationSummaryAction();

  const summary = res.summary || {
    totalOpportunities: 0,
    published: 0,
    draft: 0,
    totalApplicants: 0,
    acceptedParticipants: 0,
  };

  const opportunities = res.opportunities || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Institutional Collaborations & FDPs
            </h1>
            <span className="px-3 py-0.5 bg-purple-50 text-purple-800 rounded-full font-semibold text-[11px] uppercase tracking-wider border border-purple-200">
              Institution Portal
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Organize Faculty Development Programs (FDPs), inter-institutional research sabbaticals, and national clinical training initiatives.
          </p>
        </div>

        <Link href="/dashboard/institution/collaboration/new">
          <Button size="sm" className="gap-1.5 text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>Create Institutional Collaboration</span>
          </Button>
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-700">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Total Programs</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.totalOpportunities}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-700">
              <Globe className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Published</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.published}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-700">
              <Users className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Faculty Applicants</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.totalApplicants}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-700">
              <FileCheck2 className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider">Active Faculty</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.acceptedParticipants}
          </div>
        </div>
      </div>

      {/* Ledger Grid */}
      {opportunities.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Building2 className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">
            No institutional collaboration programs created yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Organize National FDPs, inter-university research challenges, or clinical training programs for faculty members.
          </p>
          <div className="pt-2">
            <Link href="/dashboard/institution/collaboration/new">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold">
                <Plus className="h-3.5 w-3.5 mr-1" />
                <span>Create Institutional Program</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-purple-200">
                    {opp.collaboration_type.replace(/_/g, " ")}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-bold capitalize ${
                      opp.is_published && opp.status === "published"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : opp.status === "draft"
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-slate-100 text-slate-700 border-slate-300"
                    }`}
                  >
                    {opp.status}
                  </Badge>
                </div>

                <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                  {opp.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {opp.description}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" /> {opp.duration}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-slate-900">
                    <Users className="h-3 w-3 text-purple-600" /> {opp.applicantCount || 0} Applicants
                  </span>
                </div>
              </div>

              <div className="pt-4 mt-2 border-t border-slate-100">
                <Link href={`/dashboard/industry/collaboration/${opp.id}/applicants`}>
                  <Button
                    size="sm"
                    className="w-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold h-8"
                  >
                    <span>Manage & Review Applicants ({opp.applicantCount || 0})</span>
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

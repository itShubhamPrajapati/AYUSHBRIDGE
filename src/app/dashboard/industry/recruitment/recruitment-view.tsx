"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Download,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportIndustryRecruitmentCsvAction } from "@/lib/recruitment/actions";
import type { IndustryRecruitmentAnalytics } from "@/types/domain";

interface RecruitmentViewProps {
  analytics: IndustryRecruitmentAnalytics;
}

export function RecruitmentAnalyticsView({ analytics }: RecruitmentViewProps) {
  const [exporting, setExporting] = useState<boolean>(false);
  const [selectedOppId, setSelectedOppId] = useState<string>("all");

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await exportIndustryRecruitmentCsvAction();
      if (res.success && res.csvData && res.filename) {
        const blob = new Blob([res.csvData], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", res.filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert(res.error || "Failed to generate CSV export");
      }
    } catch {
      alert("Error generating export file");
    } finally {
      setExporting(false);
    }
  };

  const activeBreakdowns =
    selectedOppId === "all"
      ? analytics.opportunityBreakdown
      : analytics.opportunityBreakdown.filter((o) => o.opportunityId === selectedOppId);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200">
              Deterministic Analytics
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Recruitment Funnel & Placement Intelligence
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor applicant conversion funnels, mandatory skill alignment, and placement completion metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            disabled={exporting}
            onClick={handleExportCsv}
            className="text-xs h-9 px-3.5 font-semibold gap-1.5 border-slate-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exporting ? "Exporting..." : "Export CSV"}</span>
          </Button>
          <Link href="/dashboard/industry/opportunities/new">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-semibold text-xs h-9 px-4">
              Post Role
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 Executive Recruitment KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Total Applications</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {analytics.totalApplications}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">Across all roles</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Under Screening</span>
          <div className="text-2xl font-bold text-purple-600 mt-1">
            {analytics.screeningCount}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">Initial review</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Shortlisted</span>
          <div className="text-2xl font-bold text-amber-600 mt-1">
            {analytics.shortlistedCount}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">{analytics.shortlistRate}% rate</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Interviews</span>
          <div className="text-2xl font-bold text-indigo-600 mt-1">
            {analytics.interviewCount}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">{analytics.interviewRate}% rate</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Selected</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {analytics.selectedCount}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">{analytics.selectionRate}% rate</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Completed Placements</span>
          <div className="text-2xl font-bold text-teal-600 mt-1">
            {analytics.completedCount}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">{analytics.completionRate}% completion</span>
        </div>
      </div>

      {/* Recruitment Funnel Visualizer */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Deterministic Recruitment Conversion Funnel
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {analytics.activeOpportunities} Active Opportunities
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {/* Step 1: Applications */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
            <span className="text-[11px] font-bold text-slate-500 uppercase">1. Applied</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {analytics.totalApplications}
            </div>
            <span className="text-[10px] text-slate-400 block mt-1">100% Base</span>
          </div>

          {/* Step 2: Screening */}
          <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200 text-center">
            <span className="text-[11px] font-bold text-purple-700 uppercase">2. Screening</span>
            <div className="text-2xl font-black text-purple-700 mt-1">
              {analytics.screeningCount + analytics.shortlistedCount + analytics.interviewCount + analytics.selectedCount + analytics.completedCount}
            </div>
            <span className="text-[10px] text-purple-600 block mt-1">
              Under Active Review
            </span>
          </div>

          {/* Step 3: Shortlisted */}
          <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 text-center">
            <span className="text-[11px] font-bold text-amber-700 uppercase">3. Shortlisted</span>
            <div className="text-2xl font-black text-amber-700 mt-1">
              {analytics.shortlistedCount + analytics.interviewCount + analytics.selectedCount + analytics.completedCount}
            </div>
            <span className="text-[10px] text-amber-600 block mt-1">
              {analytics.shortlistRate}% conversion
            </span>
          </div>

          {/* Step 4: Interview */}
          <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-200 text-center">
            <span className="text-[11px] font-bold text-indigo-700 uppercase">4. Interview</span>
            <div className="text-2xl font-black text-indigo-700 mt-1">
              {analytics.interviewCount + analytics.selectedCount + analytics.completedCount}
            </div>
            <span className="text-[10px] text-indigo-600 block mt-1">
              {analytics.interviewRate}% of shortlisted
            </span>
          </div>

          {/* Step 5: Selected & Placed */}
          <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 text-center">
            <span className="text-[11px] font-bold text-emerald-700 uppercase">5. Selected</span>
            <div className="text-2xl font-black text-emerald-700 mt-1">
              {analytics.selectedCount + analytics.completedCount}
            </div>
            <span className="text-[10px] text-emerald-600 block mt-1">
              {analytics.selectionRate}% final offer
            </span>
          </div>
        </div>
      </div>

      {/* Opportunity Recruitment Ledger */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Opportunity Recruitment Ledger
            </h2>
            <p className="text-xs text-slate-500">
              Comparative recruitment performance across published job openings and internships.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Filter Role:</span>
            <select
              value={selectedOppId}
              onChange={(e) => setSelectedOppId(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-md border border-slate-200 bg-white font-medium text-slate-700"
            >
              <option value="all">All Opportunities ({analytics.opportunityBreakdown.length})</option>
              {analytics.opportunityBreakdown.map((o) => (
                <option key={o.opportunityId} value={o.opportunityId}>
                  {o.opportunityTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeBreakdowns.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No opportunity data available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Opportunity</th>
                  <th className="py-3 px-4">Total Apps</th>
                  <th className="py-3 px-4">Eligible</th>
                  <th className="py-3 px-4">100% Match</th>
                  <th className="py-3 px-4">Shortlisted</th>
                  <th className="py-3 px-4">Interviews</th>
                  <th className="py-3 px-4">Selected</th>
                  <th className="py-3 px-4 text-right">Candidate Pool</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {activeBreakdowns.map((opp) => (
                  <tr key={opp.opportunityId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{opp.opportunityTitle}</div>
                      <div className="text-[10px] text-slate-400 font-normal capitalize">
                        {opp.opportunityType.replace(/_/g, " ")} · {opp.domain}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{opp.totalApplications}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-emerald-600 font-semibold">{opp.eligibleCount}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-emerald-700 font-bold">{opp.match100Count}</span>
                    </td>
                    <td className="py-3.5 px-4 text-amber-600 font-semibold">{opp.shortlistedCount}</td>
                    <td className="py-3.5 px-4 text-indigo-600 font-semibold">{opp.interviewCount}</td>
                    <td className="py-3.5 px-4 text-emerald-600 font-bold">{opp.selectedCount}</td>
                    <td className="py-3.5 px-4 text-right">
                      <Link href={`/dashboard/industry/opportunities/${opp.opportunityId}/candidates`}>
                        <Button size="sm" variant="outline" className="text-xs h-7 px-2.5 font-semibold">
                          <span>View Pool</span>
                          <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Skill Demand vs Candidate Competency Insight */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Skill Demand vs Applicant Supply Insights
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Analyzes required canonical competencies against candidate competency levels for active opportunities.
          </p>
        </div>

        {activeBreakdowns.map((opp) => (
          <div key={opp.opportunityId} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">
                {opp.opportunityTitle}
              </h3>
              <span className="text-[11px] text-slate-500">
                {opp.totalApplications} Total Candidates Evaluated
              </span>
            </div>

            {opp.skillDemandInsights.length === 0 ? (
              <p className="text-xs text-slate-400">No skill requirements defined.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {opp.skillDemandInsights.map((sk, i) => {
                  const total = sk.candidatesMeetingCount + sk.candidatesBelowCount;
                  const pct = total > 0 ? Math.round((sk.candidatesMeetingCount / total) * 100) : 0;

                  return (
                    <div key={i} className="p-3 bg-white rounded-lg border border-slate-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-slate-800">{sk.skillName}</span>
                        <Badge variant="outline" className="text-[9px] capitalize">{sk.requiredLevel}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                        <span>Meeting Requirement: <strong>{sk.candidatesMeetingCount}</strong></span>
                        <span>Below: <strong>{sk.candidatesBelowCount}</strong></span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

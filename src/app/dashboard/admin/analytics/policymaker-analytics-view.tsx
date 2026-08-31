"use client";

import * as React from "react";
import {
  TrendingUp,
  Download,
  Users,
  Award,
  BarChart3,
  ShieldCheck,
  Building,
  Filter,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportPolicymakerAnalyticsCSVAction } from "@/lib/policymaker/actions";
import type {
  PolicymakerExecutiveKPIs,
  SkillDemandSupplyItem,
  InstitutionBenchmarkRow,
} from "@/lib/policymaker/policy-analytics-engine";

interface PolicymakerAnalyticsViewProps {
  kpis: PolicymakerExecutiveKPIs;
  skills: SkillDemandSupplyItem[];
  institutions: InstitutionBenchmarkRow[];
}

export function PolicymakerAnalyticsView({
  kpis,
  skills,
  institutions,
}: PolicymakerAnalyticsViewProps) {
  const [selectedDomain, setSelectedDomain] = React.useState("all");
  const [isExporting, setIsExporting] = React.useState(false);

  const filteredSkills = selectedDomain === "all"
    ? skills
    : skills.filter((s) => s.domain.toLowerCase().includes(selectedDomain.toLowerCase()));

  const handleExportCSV = async () => {
    setIsExporting(true);
    const res = await exportPolicymakerAnalyticsCSVAction({ domain: selectedDomain === "all" ? undefined : selectedDomain });
    setIsExporting(false);

    if (res.success && res.csvContent) {
      const blob = new Blob([res.csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `AYUSH_SkillBridge_National_Analytics_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              National AYUSH Skill Intelligence & Policymaker Dashboard
            </h1>
            <Badge className="bg-[#0E382B] text-white text-xs font-bold">
              Ministry of Ayush • SIH 26044
            </Badge>
          </div>
          <p className="text-xs text-slate-500">
            System-wide data intelligence across student populations, verified skill coverage, clinical internships, and industry placement conversion.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5"
            onClick={handleExportCSV}
            disabled={isExporting}
          >
            <Download className="h-3.5 w-3.5" />
            {isExporting ? "Exporting..." : "Export Sanitized CSV"}
          </Button>
        </div>
      </div>

      {/* Domain Filters */}
      <div className="flex items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
        <div className="flex items-center gap-2 font-semibold text-slate-700">
          <Filter className="h-4 w-4 text-emerald-600" />
          <span>Filter by AYUSH Domain:</span>
        </div>
        <div className="flex items-center gap-2">
          {["all", "Ayurveda", "Research", "Regulatory"].map((dom) => (
            <Button
              key={dom}
              size="sm"
              variant={selectedDomain === dom ? "default" : "outline"}
              className={`text-xs capitalize ${selectedDomain === dom ? "bg-[#0E382B] text-white" : ""}`}
              onClick={() => setSelectedDomain(dom)}
            >
              {dom}
            </Button>
          ))}
        </div>
      </div>

      {/* Executive KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-xs space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-blue-600" /> Registered Students
          </span>
          <div className="text-2xl font-extrabold text-slate-900">
            {kpis.totalActiveStudents}
          </div>
          <span className="text-[10px] text-slate-400">National Talent Pool</span>
        </div>

        {/* Verified Skill Coverage */}
        <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-xs space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Verified Skill Coverage
          </span>
          <div className="text-2xl font-extrabold text-emerald-700">
            {kpis.verifiedSkillCoveragePercent}%
          </div>
          <span className="text-[10px] text-slate-400">Proof-Backed Competencies</span>
        </div>

        {/* Internship Completion */}
        <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-xs space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase flex items-center gap-1">
            <Award className="h-3.5 w-3.5 text-purple-600" /> Internship Completion Rate
          </span>
          <div className="text-2xl font-extrabold text-purple-700">
            {kpis.internshipCompletionPercent}%
          </div>
          <span className="text-[10px] text-slate-400">Clinical Case Supervised</span>
        </div>

        {/* Placement Conversion */}
        <div className="p-4 rounded-xl border border-stone-200 bg-white shadow-xs space-y-1">
          <span className="text-[11px] font-medium text-slate-500 uppercase flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-amber-600" /> Placement Conversion
          </span>
          <div className="text-2xl font-extrabold text-amber-700">
            {kpis.placementConversionPercent}%
          </div>
          <span className="text-[10px] text-slate-400">Selected / Applied Ratio</span>
        </div>
      </div>

      {/* Skill Demand vs Supply Intelligence */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" /> National AYUSH Skill Demand vs Qualified Student Supply ({filteredSkills.length})
          </h2>
          <Badge variant="outline" className="text-xs">
            Deterministic Classification
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Canonical Skill Name</th>
                <th className="py-2.5 px-3">Domain</th>
                <th className="py-2.5 px-3 text-center">Industry Demand</th>
                <th className="py-2.5 px-3 text-center">Qualified Supply</th>
                <th className="py-2.5 px-3 text-center">Coverage</th>
                <th className="py-2.5 px-3 text-center">Supply Tier</th>
                <th className="py-2.5 px-3 text-center">Bridge Programs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSkills.map((s) => (
                <tr key={s.skillId} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-semibold text-slate-900">
                    {s.skillName}
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {s.domain}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-800">
                    {s.industryDemand}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-emerald-700">
                    {s.qualifiedSupply}
                  </td>
                  <td className="py-3 px-3 text-center font-medium">
                    {s.coveragePercent}%
                  </td>
                  <td className="py-3 px-3 text-center">
                    <Badge
                      className={
                        s.tier === "Strong Supply"
                          ? "bg-emerald-600 text-white text-[10px]"
                          : s.tier === "Moderate Supply"
                          ? "bg-blue-600 text-white text-[10px]"
                          : s.tier === "Skill Shortage"
                          ? "bg-amber-600 text-white text-[10px]"
                          : "bg-red-600 text-white text-[10px]"
                      }
                    >
                      {s.tier}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 text-center text-slate-600">
                    {s.learningProgramsCount} Training Programs
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Institution Benchmarking Table */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Building className="h-5 w-5 text-blue-600" /> Institutional Performance Benchmarking ({institutions.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Institution Name</th>
                <th className="py-2.5 px-3">Domain</th>
                <th className="py-2.5 px-3 text-center">Student Population</th>
                <th className="py-2.5 px-3 text-center">Verified Skill %</th>
                <th className="py-2.5 px-3 text-center">Assessment %</th>
                <th className="py-2.5 px-3 text-center">Internship %</th>
                <th className="py-2.5 px-3 text-center">Placement Conversion %</th>
                <th className="py-2.5 px-3 text-center">Faculty Collabs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {institutions.map((inst) => (
                <tr key={inst.institutionId} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-semibold text-slate-900">
                    {inst.institutionName}
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {inst.domain}
                  </td>
                  <td className="py-3 px-3 text-center font-bold">
                    {inst.totalStudents}
                  </td>
                  <td className="py-3 px-3 text-center font-medium text-emerald-700">
                    {inst.verifiedSkillCoveragePercent}%
                  </td>
                  <td className="py-3 px-3 text-center font-medium">
                    {inst.assessmentCompletionPercent}%
                  </td>
                  <td className="py-3 px-3 text-center font-medium">
                    {inst.internshipParticipationPercent}%
                  </td>
                  <td className="py-3 px-3 text-center font-medium text-amber-700">
                    {inst.placementConversionPercent}%
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-purple-700">
                    {inst.facultyCollaborationCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

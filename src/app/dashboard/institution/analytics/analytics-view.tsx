"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Users,
  Award,
  CheckCircle2,
  GraduationCap,
  Download,
  Filter,
  AlertTriangle,
  BookOpen,
  Briefcase,
  ShieldCheck,
  Search,
} from "lucide-react";
import {
  getInstitutionAnalyticsAction,
  exportInstitutionAnalyticsCsvAction,
} from "@/lib/institution/actions";
import type {
  InstitutionAnalyticsSummary,
} from "@/types/domain";
import type { InstitutionAnalyticsFiltersInput } from "@/lib/validation/institution";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AnalyticsViewProps {
  initialData: InstitutionAnalyticsSummary;
}

export function InstitutionAnalyticsView({ initialData }: AnalyticsViewProps) {
  const [data, setData] = useState<InstitutionAnalyticsSummary>(initialData);
  const [selectedTab, setSelectedTab] = useState<
    "skills" | "assessments" | "learning" | "placements" | "gaps" | "demand" | "departments" | "roster"
  >("skills");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [programFilter, setProgramFilter] = useState<string>("all");
  const [timePeriod, setTimePeriod] = useState<"30d" | "90d" | "1y" | "all">("all");
  const [rosterSearch, setRosterSearch] = useState<string>("");
  const [exporting, setExporting] = useState<boolean>(false);

  // Handle filter changes
  const applyFilter = async (newDept: string, newProg: string, newTime: "30d" | "90d" | "1y" | "all") => {
    const filters: InstitutionAnalyticsFiltersInput = {
      department_id: newDept === "all" ? undefined : newDept,
      academic_program: newProg === "all" ? undefined : newProg,
      time_period: newTime,
    };
    const res = await getInstitutionAnalyticsAction(filters);
    if (res.success && res.analytics) {
      setData(res.analytics);
    }
  };

  // Handle CSV export
  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const res = await exportInstitutionAnalyticsCsvAction({
        department_id: departmentFilter === "all" ? undefined : departmentFilter,
        academic_program: programFilter === "all" ? undefined : programFilter,
        time_period: timePeriod,
      });

      if (res.success && res.csvContent && res.fileName) {
        const blob = new Blob([res.csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", res.fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } finally {
      setExporting(false);
    }
  };

  const kpis = data.executiveKPIs;
  const filteredRoster = data.studentRoster.filter(
    (s) =>
      s.fullName.toLowerCase().includes(rosterSearch.toLowerCase()) ||
      s.departmentName.toLowerCase().includes(rosterSearch.toLowerCase()) ||
      s.program.toLowerCase().includes(rosterSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {data.institution.name}
            </h1>
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full font-semibold text-xs border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Verified Institution Portal</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {data.institution.location} &bull; Deterministic Institutional Skill Development & Placement Intelligence
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={handleExportCsv}
            disabled={exporting}
            variant="outline"
            className="text-xs h-9 px-3.5 border-slate-300 flex items-center gap-1.5 shadow-xs"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            <span>{exporting ? "Generating CSV..." : "Export Analytics CSV"}</span>
          </Button>

          <Link href="/dashboard/institution">
            <Button size="sm" variant="ghost" className="text-xs h-9 px-3 text-slate-600">
              &larr; Overview
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Control Strip */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              applyFilter(e.target.value, programFilter, timePeriod);
            }}
            className="text-xs rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-800 focus:ring-1 focus:ring-[#0E382B]"
          >
            <option value="all">All Departments ({data.executiveKPIs.totalStudents} students)</option>
            {data.departmentMetrics.map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.departmentName}
              </option>
            ))}
          </select>

          {/* Academic Program Filter */}
          <select
            value={programFilter}
            onChange={(e) => {
              setProgramFilter(e.target.value);
              applyFilter(departmentFilter, e.target.value, timePeriod);
            }}
            className="text-xs rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-800 focus:ring-1 focus:ring-[#0E382B]"
          >
            <option value="all">All Academic Programs</option>
            <option value="BAMS (Ayurvedacharya)">BAMS (Ayurvedacharya)</option>
          </select>
        </div>

        {/* Time Period Filter Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg">
          {(["30d", "90d", "1y", "all"] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTimePeriod(t);
                applyFilter(departmentFilter, programFilter, t);
              }}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                timePeriod === t
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t === "30d" ? "30 Days" : t === "90d" ? "90 Days" : t === "1y" ? "1 Year" : "All Time"}
            </button>
          ))}
        </div>
      </div>

      {/* 8 Executive KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Enrolled Student Population
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-slate-900">{kpis.totalStudents}</p>
              <p className="text-[11px] text-slate-500 mt-1">Authorized AYUSH Scholars</p>
            </div>
            <Users className="h-6 w-6 text-slate-400" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Verified Skill Coverage
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-emerald-700">
                {kpis.averageVerifiedSkillCoverage}%
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{kpis.studentsWithVerifiedSkills} of {kpis.totalStudents} verified</p>
            </div>
            <Award className="h-6 w-6 text-emerald-600" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Clinical Assessment Rate
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-blue-700">
                {kpis.assessmentCompletionRate}%
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Submitted OSCE attempts</p>
            </div>
            <CheckCircle2 className="h-6 w-6 text-blue-600" />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Placement-Ready Students
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-purple-700">
                {kpis.placementReadyStudentCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">100% matched on active role</p>
            </div>
            <GraduationCap className="h-6 w-6 text-purple-600" />
          </div>
        </div>

        {/* KPI 5 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Learning Participation
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-teal-700">
                {kpis.learningParticipationCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Active course learners</p>
            </div>
            <BookOpen className="h-6 w-6 text-teal-600" />
          </div>
        </div>

        {/* KPI 6 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Learning Completion Rate
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-indigo-700">
                {kpis.learningCompletionRate}%
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Certified program completion</p>
            </div>
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
          </div>
        </div>

        {/* KPI 7 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Application Participation
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-amber-700">
                {kpis.applicationParticipationCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Students with active applications</p>
            </div>
            <Briefcase className="h-6 w-6 text-amber-600" />
          </div>
        </div>

        {/* KPI 8 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Priority Skill Gap Scholars
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-rose-700">
                {kpis.majorSkillGapStudentCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Scholars needing bridge training</p>
            </div>
            <AlertTriangle className="h-6 w-6 text-rose-600" />
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-px">
        {[
          { id: "skills", label: "Skill Distribution" },
          { id: "assessments", label: "Clinical Assessments" },
          { id: "learning", label: "Industry Learning" },
          { id: "placements", label: "Placement Pipeline" },
          { id: "gaps", label: "Skill Gap Bridges" },
          { id: "demand", label: "Industry Demand vs Supply" },
          { id: "departments", label: "Department Matrix" },
          { id: "roster", label: "Student Roster" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id as typeof selectedTab)}
            className={`text-xs font-semibold px-4 py-2.5 border-b-2 transition-all whitespace-nowrap ${
              selectedTab === tab.id
                ? "border-[#0E382B] text-[#0E382B] font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Skill Distribution */}
      {selectedTab === "skills" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Canonical AYUSH Skill Genome Distribution
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Aggregate student competency level distribution across standardized taxonomy modules
            </p>
          </div>

          <div className="space-y-4">
            {data.skillDistribution.map((item) => (
              <div
                key={item.skillId}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{item.skillName}</h4>
                    <span className="text-[11px] font-medium text-slate-500">{item.categoryName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-300 text-xs">
                      Avg Confidence: {item.averageConfidence}%
                    </Badge>
                    <Badge variant="outline" className="text-slate-700 bg-slate-100 border-slate-300 text-xs">
                      {item.verifiedEvidenceCount} Verified Proofs
                    </Badge>
                  </div>
                </div>

                {/* Horizontal Segmented Bar */}
                <div className="space-y-1.5">
                  <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
                    {item.expertCount > 0 && (
                      <div
                        style={{ width: `${(item.expertCount / kpis.totalStudents) * 100}%` }}
                        className="bg-purple-600"
                        title={`Expert: ${item.expertCount}`}
                      />
                    )}
                    {item.advancedCount > 0 && (
                      <div
                        style={{ width: `${(item.advancedCount / kpis.totalStudents) * 100}%` }}
                        className="bg-emerald-600"
                        title={`Advanced: ${item.advancedCount}`}
                      />
                    )}
                    {item.intermediateCount > 0 && (
                      <div
                        style={{ width: `${(item.intermediateCount / kpis.totalStudents) * 100}%` }}
                        className="bg-blue-500"
                        title={`Intermediate: ${item.intermediateCount}`}
                      />
                    )}
                    {item.beginnerCount > 0 && (
                      <div
                        style={{ width: `${(item.beginnerCount / kpis.totalStudents) * 100}%` }}
                        className="bg-amber-500"
                        title={`Beginner: ${item.beginnerCount}`}
                      />
                    )}
                    {item.unassessedCount > 0 && (
                      <div
                        style={{ width: `${(item.unassessedCount / kpis.totalStudents) * 100}%` }}
                        className="bg-slate-300"
                        title={`Unassessed: ${item.unassessedCount}`}
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-purple-600 inline-block"></span> Expert ({item.expertCount})</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-600 inline-block"></span> Advanced ({item.advancedCount})</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-500 inline-block"></span> Intermediate ({item.intermediateCount})</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500 inline-block"></span> Beginner ({item.beginnerCount})</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-300 inline-block"></span> Unassessed ({item.unassessedCount})</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Clinical Assessments */}
      {selectedTab === "assessments" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Clinical Assessment & OSCE Benchmarking
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Objective skill evaluations, standardized OSCE benchmark attempts, and pass rates
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">Submitted Attempts</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {data.assessmentAnalytics.submittedAttempts}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Across clinical modules</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">Average Score</span>
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                {data.assessmentAnalytics.averageScorePercentage}%
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Mean OSCE performance</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">Standard Pass Rate</span>
              <p className="text-2xl font-bold text-blue-700 mt-1">
                {data.assessmentAnalytics.overallPassRate}%
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Score &ge; 70% threshold</p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-800">Assessment Type Breakdown</h4>
            <div className="divide-y divide-slate-100 text-xs">
              {data.assessmentAnalytics.assessmentTypeBreakdown.map((t) => (
                <div key={t.type} className="py-2.5 flex items-center justify-between">
                  <span className="capitalize font-medium text-slate-700">{t.type} Benchmarks</span>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-500">{t.attemptCount} attempts</span>
                    <span className="font-semibold text-emerald-700">{t.averageScore}% avg score</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Industry Learning */}
      {selectedTab === "learning" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Industry Learning & Certification Programs
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Student engagement in industry-partnered training, certifications, and technical workshops
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">Total Enrollments</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">{data.learningAnalytics.totalEnrollments}</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">In Progress</span>
              <p className="text-2xl font-bold text-amber-700 mt-1">{data.learningAnalytics.inProgressCount}</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">Completed</span>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{data.learningAnalytics.completedCount}</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-semibold text-slate-500">Certificates Earned</span>
              <p className="text-2xl font-bold text-purple-700 mt-1">{data.learningAnalytics.certificatesEarnedCount}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Placement Pipeline */}
      {selectedTab === "placements" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Student Placement & Internship Readiness
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Deterministic readiness tiers and active application tracking across verified opportunities
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/40">
              <span className="text-xs font-semibold text-purple-800">Application Ready</span>
              <p className="text-2xl font-bold text-purple-900 mt-1">
                {data.placementAnalytics.readinessTiers.applicationReady}
              </p>
              <p className="text-[11px] text-purple-700 mt-0.5">100% matched on &ge;1 role</p>
            </div>

            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
              <span className="text-xs font-semibold text-emerald-800">Nearly Ready</span>
              <p className="text-2xl font-bold text-emerald-900 mt-1">
                {data.placementAnalytics.readinessTiers.nearlyReady}
              </p>
              <p className="text-[11px] text-emerald-700 mt-0.5">80–99% match threshold</p>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40">
              <span className="text-xs font-semibold text-amber-800">Developing</span>
              <p className="text-2xl font-bold text-amber-900 mt-1">
                {data.placementAnalytics.readinessTiers.developing}
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">In assessment phase</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40">
              <span className="text-xs font-semibold text-slate-700">Not Started</span>
              <p className="text-2xl font-bold text-slate-800 mt-1">
                {data.placementAnalytics.readinessTiers.notStarted}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">0 assessed skills</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Skill Gap Bridges */}
      {selectedTab === "gaps" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Institutional Skill Gap & Learning Program Bridges
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Identified competency gaps mapped directly to published industry training programs
            </p>
          </div>

          <div className="space-y-4">
            {data.skillGaps.map((gap) => (
              <div
                key={gap.skillId}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{gap.skillName}</h4>
                    <span className="text-xs text-slate-500">{gap.categoryName}</span>
                  </div>
                  <Badge variant="outline" className="text-rose-700 bg-rose-50 border-rose-300 text-xs">
                    {gap.affectedStudentCount} Scholars Affected
                  </Badge>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Recommended Bridge Programs:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {gap.recommendedPrograms.map((prog) => (
                      <div
                        key={prog.id}
                        className="p-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">{prog.title}</p>
                          <p className="text-[10px] text-slate-500">{prog.companyName} &bull; {prog.programType}</p>
                        </div>
                        <Link href="/dashboard/student/learning">
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-[#0E382B]">
                            View &rarr;
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Industry Demand vs Supply */}
      {selectedTab === "demand" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Industry Demand vs. Student Skill Supply
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              *Based on active opportunities currently published on AYUSH SkillBridge platform
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Skill / Competency</th>
                  <th className="py-3 px-4 text-center">Industry Demand (Opportunities)</th>
                  <th className="py-3 px-4 text-center">Qualified Students</th>
                  <th className="py-3 px-4 text-center">Net Institutional Gap</th>
                  <th className="py-3 px-4 text-right">Coverage Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.demandVsSupply.map((item) => (
                  <tr key={item.skillId} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {item.skillName}
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-700">
                      {item.industryDemandOpportunitiesCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-700">
                      {item.studentsAtOrAboveLevelCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-rose-600">
                      {item.gapCount > 0 ? `-${item.gapCount}` : "0 (Met)"}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge variant="outline" className={item.coverageRatio >= 100 ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-amber-50 text-amber-700 border-amber-300"}>
                        {item.coverageRatio}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 7: Department Matrix */}
      {selectedTab === "departments" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Department Performance Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Comparative metrics across authorized institution departments
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4 text-center">Student Population</th>
                  <th className="py-3 px-4 text-center">Verified Skill Coverage</th>
                  <th className="py-3 px-4 text-center">Assessments Submitted</th>
                  <th className="py-3 px-4 text-center">Learning Completion</th>
                  <th className="py-3 px-4 text-right">Placement Ready</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.departmentMetrics.map((dept) => (
                  <tr key={dept.departmentId} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {dept.departmentName}
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-700">
                      {dept.studentCount}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300">
                        {dept.verifiedSkillCoverage}%
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-700">
                      {dept.assessmentCompletionRate}%
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-700">
                      {dept.learningCompletionRate}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-purple-700">
                      {dept.placementReadyCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 8: Student Roster (Privacy-Preserved) */}
      {selectedTab === "roster" && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Authorized Student Roster (Privacy-Guarded)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Demonstrated skill progress & placement readiness (*private contact info and document files redacted)
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search scholars..."
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:ring-1 focus:ring-[#0E382B]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Scholar Name</th>
                  <th className="py-3 px-4">Department & Program</th>
                  <th className="py-3 px-4 text-center">Verified Skills</th>
                  <th className="py-3 px-4 text-center">Assessments</th>
                  <th className="py-3 px-4 text-center">Learning</th>
                  <th className="py-3 px-4 text-right">Placement Ready</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoster.map((scholar) => (
                  <tr key={scholar.id} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {scholar.fullName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <div>{scholar.departmentName}</div>
                      <div className="text-[10px] text-slate-400">{scholar.program} (Grad: {scholar.graduationYear})</div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-700">
                      {scholar.verifiedSkillsCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-700">
                      {scholar.completedAssessmentsCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-slate-700">
                      {scholar.completedLearningCount}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {scholar.placementReady ? (
                        <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-[10px]">
                          100% Ready
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-slate-500 border-slate-300 text-[10px]">
                          In Progress
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

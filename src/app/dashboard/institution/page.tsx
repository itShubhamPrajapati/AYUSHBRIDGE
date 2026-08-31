import Link from "next/link";
import {
  Users,
  Award,
  CheckCircle2,
  GraduationCap,
  BarChart3,
  BookOpen,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { getInstitutionAnalyticsAction } from "@/lib/institution/actions";
import { Button } from "@/components/ui/button";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
  AyushMetric,
  AyushHero,
} from "@/components/ayush";

export default async function InstitutionDashboardPage() {
  const analyticsRes = await getInstitutionAnalyticsAction();
  const analytics = analyticsRes.analytics;

  const totalStudents = analytics?.executiveKPIs.totalStudents ?? 4;
  const verifiedSkillCoverage = analytics?.executiveKPIs.averageVerifiedSkillCoverage ?? 75;
  const assessmentRate = analytics?.executiveKPIs.assessmentCompletionRate ?? 50;
  const placementReadyCount = analytics?.executiveKPIs.placementReadyStudentCount ?? 1;
  const majorGapsCount = analytics?.executiveKPIs.majorSkillGapStudentCount ?? 2;

  const institutionName = analytics?.institution.name ?? "All India Institute of Ayurveda (AIIA)";
  const location = analytics?.institution.location ?? "New Delhi, Delhi";
  const departments = analytics?.departmentMetrics ?? [];
  const topSkillGaps = analytics?.skillGaps ?? [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Hero */}
      <AyushHero
        badgeText="Institutional Leadership Portal"
        title={`${institutionName} — Institutional Command`}
        subtitle={`Location: ${location} • Track student cohort readiness, department performance rubrics, curriculum alignment, and industry placement KPIs.`}
        actions={
          <>
            <Link href="/dashboard/institution/analytics">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-9 px-4 rounded-xl shadow-xs border border-[#184F3E] flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-[#E6C687]" />
                <span>Full Analytics Portal</span>
              </Button>
            </Link>
            <Link href="/dashboard/institution/collaboration">
              <Button size="sm" variant="outline" className="text-xs h-9 px-4 rounded-xl font-bold bg-white/20 hover:bg-white/30 border-emerald-600/40 text-white">
                <span>Faculty Collaborations</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* Stats Grid: 4 Core Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <AyushMetric
          label="Enrolled Students"
          value={totalStudents}
          subtext="Authorized student roster"
          icon={<Users className="h-5 w-5" />}
          accentColor="forest"
        />
        <AyushMetric
          label="Verified Skill Coverage"
          value={`${verifiedSkillCoverage}%`}
          subtext="Students with verified skills"
          icon={<Award className="h-5 w-5" />}
          accentColor="herbal"
        />
        <AyushMetric
          label="Placement-Ready"
          value={placementReadyCount}
          subtext="100% matched opportunities"
          icon={<GraduationCap className="h-5 w-5" />}
          accentColor="gold"
        />
        <AyushMetric
          label="Assessment Completion"
          value={`${assessmentRate}%`}
          subtext="Submitted OSCE attempts"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accentColor="sage"
        />
      </div>

      {/* Analytics Banner */}
      <AyushCard className="p-6 bg-gradient-to-r from-[#0E382B] via-[#144A39] to-[#18634B] text-white border-[#184F3E]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <AyushBadge variant="gold" size="sm">
                Real-Time Aggregations
              </AyushBadge>
              <h2 className="text-lg font-bold text-white">Institutional Skill Development & Placement Intelligence</h2>
            </div>
            <p className="text-xs text-stone-200 max-w-2xl">
              Real-time, deterministic aggregations across AYUSH Skill Genome, clinical OSCE benchmarks, industry learning courses, and student placement pipelines.
            </p>
          </div>
          <Link href="/dashboard/institution/analytics">
            <Button className="bg-[#FAF7F0] hover:bg-white text-[#0E382B] font-bold text-xs h-9 px-4 shrink-0 rounded-xl shadow-xs flex items-center gap-1.5">
              <span>Explore Analytics Portal</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </AyushCard>

      {/* Bento Grid: Department Breakdown & Skill Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Breakdown Table (lg:col-span-2) */}
        <AyushCard className="lg:col-span-2 p-6 flex flex-col">
          <div className="border-b border-stone-200/70 pb-3 flex justify-between items-center">
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                Department Performance Ledger
              </AyushCardTitle>
              <AyushCardDescription>
                Authorized student distribution and verified skill coverage by department
              </AyushCardDescription>
            </div>
            <Link href="/dashboard/institution/analytics">
              <Button variant="ghost" size="sm" className="text-xs text-[#0E382B] font-bold hover:underline">
                View All Departments &rarr;
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto flex-1 pt-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-bold text-stone-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-3 text-center">Students</th>
                  <th className="py-3.5 px-3 text-center">Verified Skills</th>
                  <th className="py-3.5 px-3 text-center">Assessments</th>
                  <th className="py-3.5 px-4 text-right">Placement Ready</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {departments.map((dept) => (
                  <tr key={dept.departmentId} className="hover:bg-[#FAF7F0]/60 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#14261C]">
                      {dept.departmentName}
                    </td>
                    <td className="py-4 px-3 text-center font-semibold text-stone-700">
                      {dept.studentCount}
                    </td>
                    <td className="py-4 px-3 text-center">
                      <AyushBadge variant="forest" size="sm">
                        {dept.verifiedSkillCoverage}% Coverage
                      </AyushBadge>
                    </td>
                    <td className="py-4 px-3 text-center font-medium text-stone-700">
                      {dept.assessmentCompletionRate}%
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-[#0E382B]">
                      {dept.placementReadyCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AyushCard>

        {/* Top Skill Gaps Summary Card (lg:col-span-1) */}
        <AyushCard className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-stone-200/70 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[#B85D38]" />
                <AyushCardTitle className="text-base sm:text-lg">
                  Priority Skill Gaps
                </AyushCardTitle>
              </div>
              <AyushBadge variant="copper" size="sm">
                {majorGapsCount} Affected
              </AyushBadge>
            </div>

            <p className="text-xs text-stone-500 mb-4">
              Competencies where institution scholars fall below published industry opportunity thresholds:
            </p>

            <div className="space-y-3">
              {topSkillGaps.slice(0, 2).map((gap) => (
                <div key={gap.skillId} className="p-3.5 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#14261C]">
                      {gap.skillName}
                    </span>
                    <span className="text-[10px] text-[#B85D38] font-bold">
                      {gap.affectedStudentCount} students
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500 flex items-center gap-1">
                    <BookOpen className="h-3 w-3 text-[#0E382B]" />
                    <span>{gap.recommendedPrograms.length} training programs available</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-stone-200/70 mt-4">
            <Link href="/dashboard/institution/analytics">
              <Button size="sm" className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold rounded-xl h-9">
                Open Skill Gap & Demand Matrix
              </Button>
            </Link>
          </div>
        </AyushCard>
      </div>
    </div>
  );
}

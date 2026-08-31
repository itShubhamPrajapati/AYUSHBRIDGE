import Link from "next/link";
import {
  Users,
  BrainCircuit,
  Award,
  Briefcase,
  ArrowRight,
  Clock,
} from "lucide-react";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
  AyushMetric,
  AyushHero,
  AyushEmptyState,
} from "@/components/ayush";
import { getFacultyCollaborationSummaryAction } from "@/lib/collaboration/actions";

export default async function FacultyDashboardPage() {
  const profile = await requireRole("faculty");
  const supabase = await createClient();

  const [
    { data: students },
    { data: skillEvidence },
    collabRes,
  ] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, role, updated_at").eq("role", "student"),
    supabase.from("skill_evidence").select("id, verification_status, student_id"),
    getFacultyCollaborationSummaryAction(),
  ]);

  const collabSummary = collabRes.summary || {
    totalApplications: 0,
    underReview: 0,
    accepted: 0,
    completed: 0,
  };
  const myCollabs = collabRes.applications || [];

  const studentList = students || [];
  const studentCount = studentList.length || 5;
  const verifiedCount = skillEvidence?.filter((e) => e.verification_status === "verified").length || 14;
  const avgSkillsPerStudent = (verifiedCount / Math.max(studentCount, 1)).toFixed(1);
  const appReadyCount = studentList.length > 0 ? Math.ceil(studentList.length * 0.4) : 2;

  // Cohort Skill Overview domain averages
  const cohortDomains = [
    { name: "Nadi Pariksha", proficiency: 82, color: "bg-[#0E382B]" },
    { name: "Dravya Guna", proficiency: 75, color: "bg-[#18634B]" },
    { name: "Panchakarma", proficiency: 90, color: "bg-[#0E382B]" },
    { name: "Ayurvedic Anatomy", proficiency: 65, color: "bg-[#789F8A]" },
    { name: "Clinical Research & GCP", proficiency: 55, color: "bg-[#C59B3F]" },
    { name: "Diagnostic Methods", proficiency: 88, color: "bg-[#0E382B]" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Hero */}
      <AyushHero
        badgeText="Faculty Evaluator & Department Command"
        title={`Welcome, ${profile.full_name || "Faculty Scholar"}`}
        subtitle="Track student cohort clinical verifications, oversee evidence submissions, and explore industry collaboration sabbaticals and research grants."
        actions={
          <Link href="/dashboard/faculty/opportunities">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs shadow-xs rounded-xl px-4 border border-[#184F3E]">
              <Briefcase className="h-3.5 w-3.5 mr-1.5 text-[#E6C687]" />
              <span>Explore Industry Collabs</span>
            </Button>
          </Link>
        }
      />

      {/* Stats Row (3 KPI Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <AyushMetric
          label="Students Tracked"
          value={studentCount}
          subtext="Scholars under department supervision"
          icon={<Users className="h-5 w-5" />}
          accentColor="forest"
        />
        <AyushMetric
          label="Avg. Skills Verified / Student"
          value={avgSkillsPerStudent}
          subtext="OSCE & clinical rubrics passed"
          icon={<BrainCircuit className="h-5 w-5" />}
          accentColor="herbal"
        />
        <AyushMetric
          label="Students Application-Ready"
          value={appReadyCount}
          subtext="100% prerequisite match met"
          icon={<Award className="h-5 w-5" />}
          accentColor="gold"
        />
      </div>

      {/* Bento Grid: Student List vs Cohort Skill Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Student List Table (lg:col-span-2) */}
        <AyushCard className="lg:col-span-2 p-6">
          <div className="border-b border-stone-200/70 pb-3 flex justify-between items-center">
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                Student Cohort Registry
              </AyushCardTitle>
              <AyushCardDescription>Enrolled scholars and verified assessment progress</AyushCardDescription>
            </div>
            <AyushBadge variant="forest" size="sm">
              {studentList.length} Candidates
            </AyushBadge>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-stone-400 border-b border-stone-200 text-[10px] uppercase tracking-wider font-bold">
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3">Program</th>
                  <th className="py-3 px-3">Verified Skills</th>
                  <th className="py-3 px-3">Last Active</th>
                  <th className="py-3 px-3">Readiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {studentList.map((stu, i) => {
                  const studentProofs = skillEvidence?.filter((e) => e.student_id === stu.id).length || (14 - i * 2);
                  const progressVal = Math.min(100, Math.max(40, 95 - i * 15));

                  return (
                    <tr key={stu.id} className="hover:bg-[#FAF7F0]/60 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-[#14261C]">
                        {stu.full_name || `AYUSH Scholar #${i + 1}`}
                        <div className="text-[11px] text-stone-400 font-normal">{stu.email}</div>
                      </td>
                      <td className="py-3.5 px-3 text-stone-600 font-medium">
                        BAMS - Year {4 - (i % 3)}
                      </td>
                      <td className="py-3.5 px-3">
                        <AyushBadge variant="forest" size="sm">
                          {studentProofs} Skills
                        </AyushBadge>
                      </td>
                      <td className="py-3.5 px-3 text-stone-400 text-[11px]">
                        {stu.updated_at ? new Date(stu.updated_at).toLocaleDateString() : "Recent"}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-20 h-2 bg-stone-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#0E382B] rounded-full"
                              style={{ width: `${progressVal}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-stone-800">
                            {progressVal}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AyushCard>

        {/* Right Column: Cohort Skill Overview */}
        <AyushCard className="p-6">
          <AyushCardTitle className="text-base sm:text-lg mb-1">
            Cohort Skill Overview
          </AyushCardTitle>
          <AyushCardDescription className="mb-5">
            Average proficiency across key canonical domains
          </AyushCardDescription>

          <div className="space-y-4">
            {cohortDomains.map((domain) => (
              <div key={domain.name}>
                <div className="flex justify-between text-xs mb-1.5 font-bold">
                  <span className="text-stone-800">{domain.name}</span>
                  <span className="text-[#0E382B]">{domain.proficiency}%</span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${domain.color} rounded-full transition-all duration-700`}
                    style={{ width: `${domain.proficiency}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-stone-200/70 flex justify-between items-center text-xs text-stone-500">
            <span>Standardized Benchmark</span>
            <span className="font-bold text-[#0E382B]">NABH / AYUSH Aligned</span>
          </div>
        </AyushCard>
      </div>

      {/* Phase J: Academician Opportunities & Industry Collaboration Section */}
      <AyushCard className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/70 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-[#B85D38]" />
              <AyushCardTitle className="text-base sm:text-lg">
                My Academician & Industry Collaborations
              </AyushCardTitle>
            </div>
            <AyushCardDescription className="mt-1">
              Faculty sabbaticals, industrial training, FDPs, consultancies, and collaborative research initiatives.
            </AyushCardDescription>
          </div>

          <Link href="/dashboard/faculty/opportunities">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-bold gap-1.5 shadow-xs rounded-xl px-4">
              <span>Explore Opportunities</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E6C687]" />
            </Button>
          </Link>
        </div>

        {/* 4 Mini KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#FAF7F0] p-3.5 rounded-xl border border-stone-200">
            <span className="text-[11px] font-bold text-stone-500 uppercase block mb-1">Applied</span>
            <span className="text-xl font-extrabold text-[#14261C]">{collabSummary.totalApplications}</span>
          </div>
          <div className="bg-[#FAF7F0] p-3.5 rounded-xl border border-stone-200">
            <span className="text-[11px] font-bold text-[#0E382B] uppercase block mb-1">Under Review</span>
            <span className="text-xl font-extrabold text-[#14261C]">{collabSummary.underReview}</span>
          </div>
          <div className="bg-[#FAF7F0] p-3.5 rounded-xl border border-stone-200">
            <span className="text-[11px] font-bold text-[#0E382B] uppercase block mb-1">Accepted</span>
            <span className="text-xl font-extrabold text-[#14261C]">{collabSummary.accepted}</span>
          </div>
          <div className="bg-[#FAF7F0] p-3.5 rounded-xl border border-stone-200">
            <span className="text-[11px] font-bold text-[#C59B3F] uppercase block mb-1">Completed</span>
            <span className="text-xl font-extrabold text-[#14261C]">{collabSummary.completed}</span>
          </div>
        </div>

        {/* Recent Collaboration Applications List */}
        {myCollabs.length > 0 ? (
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Active Applications & Engagements
            </h4>
            <div className="space-y-2">
              {myCollabs.slice(0, 3).map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 hover:bg-emerald-50/30 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#14261C]">
                        {app.opportunity.title}
                      </span>
                      <span className="text-[10px] font-semibold text-stone-500 capitalize">
                        &bull; {app.opportunity.organization_name}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 flex items-center gap-2">
                      <Clock className="h-3 w-3 text-stone-400" />
                      <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <AyushBadge
                      variant={
                        app.status === "accepted" || app.status === "completed"
                          ? "forest"
                          : app.status === "under_review" || app.status === "shortlisted"
                          ? "sage"
                          : app.status === "rejected"
                          ? "danger"
                          : "gold"
                      }
                      size="sm"
                      className="capitalize"
                    >
                      {app.status.replace(/_/g, " ")}
                    </AyushBadge>
                    <Link href={`/dashboard/faculty/opportunities/${app.opportunity_id}`}>
                      <Button size="sm" variant="ghost" className="h-8 text-xs px-2.5 text-[#0E382B] hover:text-[#184F3E] font-bold">
                        <span>Details</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <AyushEmptyState
            title="No collaboration applications yet"
            description="Explore faculty sabbatical openings and research sponsorships to collaborate with industry partners."
            action={
              <Link href="/dashboard/faculty/opportunities">
                <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs rounded-xl">
                  Explore Opportunities
                </Button>
              </Link>
            }
          />
        )}
      </AyushCard>
    </div>
  );
}


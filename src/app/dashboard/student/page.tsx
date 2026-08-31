import Link from "next/link";
import {
  FileCheck2,
  Award,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Building2,
  MapPin,
  Rocket,
  ShieldCheck,
  Clock,
  BookOpen,
  BrainCircuit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AyushCard,
  AyushCardTitle,
  AyushCardDescription,
  AyushBadge,
  AyushMetric,
  AyushSectionHeader,
  AyushHero,
  AyushEmptyState,
} from "@/components/ayush";
import { requireRole } from "@/lib/auth/authorization";
import { getStudentSkillGenomeAction } from "@/lib/assessment/actions";
import { getOpportunitiesAction } from "@/lib/opportunity/actions";
import { getStudentApplicationsAction } from "@/lib/application/actions";
import { getStudentLearningSummaryAction, getLearningProgramsAction } from "@/lib/learning/actions";
import { DomainRadarChart, type RadarDataPoint } from "@/components/ui/radar-chart";

export default async function StudentDashboardPage() {
  const profile = await requireRole("student");
  const [genomeResult, oppResult, appResult, learningSumResult, learningProgResult] = await Promise.all([
    getStudentSkillGenomeAction(),
    getOpportunitiesAction(),
    getStudentApplicationsAction(),
    getStudentLearningSummaryAction(),
    getLearningProgramsAction(),
  ]);

  if (!genomeResult.success) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">Database Error: Failed to Load Skill Genome</AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {genomeResult.error || "An unexpected error occurred while querying your student skill profile."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const genome = genomeResult.data;
  const totalAssessed = genome?.total_assessed_skills || 0;
  const totalEvidence = genome?.total_verified_evidence || 0;
  const recentAttempts = genome?.recent_attempts || [];
  const categories = genome?.categories || [];

  const opportunities = oppResult.opportunities || [];
  const appReadyCount = opportunities.filter((o) => o.match.applicationReady).length;
  const topOpportunities = opportunities.slice(0, 3);

  const applications = appResult.applications || [];

  const learningSummary = learningSumResult.summary || {
    totalEnrolled: 0,
    inProgress: 0,
    completed: 0,
    certificatesEarned: 0,
  };

  const recommendedPrograms = (learningProgResult.programs || [])
    .filter((p) => p.relevance?.isRecommended)
    .slice(0, 3);

  const radarData: RadarDataPoint[] = categories.length > 0
    ? categories.map((cat) => ({
        domain: cat.name,
        shortName: cat.name.split(" ")[0] || "Domain",
        score: Math.round(cat.average_confidence || 0),
        assessedCount: cat.assessed_count || 0,
        totalSkills: Math.max((cat.skills || []).length, 1),
      }))
    : [
        { domain: "Ayurveda Clinical", shortName: "Ayurveda", score: 0, assessedCount: 0, totalSkills: 4 },
        { domain: "Yoga & Naturopathy", shortName: "Yoga", score: 0, assessedCount: 0, totalSkills: 3 },
        { domain: "Unani Medicine", shortName: "Unani", score: 0, assessedCount: 0, totalSkills: 3 },
        { domain: "Siddha Therapeutics", shortName: "Siddha", score: 0, assessedCount: 0, totalSkills: 3 },
        { domain: "Homeopathy", shortName: "Homeopathy", score: 0, assessedCount: 0, totalSkills: 3 },
        { domain: "Clinical Research & GCP", shortName: "Research", score: 0, assessedCount: 0, totalSkills: 4 },
      ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      {/* Top Greeting & Hero Card */}
      <AyushHero
        badgeText="Personal Career Command Center"
        title={`Welcome, ${profile.full_name || "AYUSH Scholar"}`}
        subtitle="Your AYUSH clinical competency journey is progressing with evidence-backed skill genome verifications and direct industry matching."
        actions={
          <>
            <Link href="/dashboard/student/assessments">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs shadow-sm rounded-xl px-4 border border-[#184F3E]">
                <FileCheck2 className="h-3.5 w-3.5 mr-1.5 text-[#E6C687]" />
                <span>Take Clinical Assessment</span>
              </Button>
            </Link>
            <Link href="/dashboard/student/portfolio">
              <Button variant="outline" size="sm" className="font-semibold text-xs rounded-xl bg-white/20 hover:bg-white/30 border-emerald-600/40 text-white">
                <Award className="h-3.5 w-3.5 mr-1.5 text-[#E6C687]" />
                <span>Digital Portfolio</span>
              </Button>
            </Link>
            <Link href="/dashboard/student/skills">
              <Button variant="outline" size="sm" className="font-semibold text-xs rounded-xl bg-white/20 hover:bg-white/30 border-emerald-600/40 text-white">
                <BrainCircuit className="h-3.5 w-3.5 mr-1.5 text-[#E6C687]" />
                <span>Skill Genome</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* 4-Stat Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <AyushMetric
          label="Verified Skills"
          value={totalAssessed}
          subtext="Clinical genome benchmarks"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accentColor="forest"
        />
        <AyushMetric
          label="Evidence Items"
          value={totalEvidence}
          subtext="OSCE & ward log proofs"
          icon={<ShieldCheck className="h-5 w-5" />}
          accentColor="herbal"
        />
        <AyushMetric
          label="Learning Enrolled"
          value={learningSummary.totalEnrolled}
          subtext={`${learningSummary.completed} completed · ${learningSummary.certificatesEarned} certs`}
          icon={<BookOpen className="h-5 w-5" />}
          accentColor="sage"
        />
        <AyushMetric
          label="Direct Apply Ready"
          value={appReadyCount}
          subtext="100% Match & Eligible"
          icon={<Rocket className="h-5 w-5" />}
          accentColor="gold"
        />
      </div>

      {/* Middle Section: Radar Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Skill Genome Radar Matrix */}
        <AyushCard className="lg:col-span-7 p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                Ayurvedic Competency Radar
              </AyushCardTitle>
              <AyushCardDescription>
                Multivariate 6-Domain AYUSH verified proficiency distribution
              </AyushCardDescription>
            </div>
            <Link
              href="/dashboard/student/skills"
              className="text-[#0E382B] hover:underline text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <span>View Full Genome</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Radar Chart Component */}
          <div className="flex-1 flex items-center justify-center rounded-2xl bg-[#FAF7F0]/60 border border-stone-200/60 p-4 relative min-h-[300px]">
            <DomainRadarChart data={radarData} size={320} className="w-full max-w-[340px]" />
          </div>
        </AyushCard>

        {/* Right 5 Cols: Recent Assessment Activity */}
        <AyushCard className="lg:col-span-5 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <AyushCardTitle className="text-base sm:text-lg">
                Recent Evaluations
              </AyushCardTitle>
              <AyushBadge variant="sage" size="sm">OSCE Benchmarks</AyushBadge>
            </div>

            <div className="space-y-3">
              {recentAttempts.length === 0 ? (
                <AyushEmptyState
                  icon={<FileCheck2 className="h-6 w-6" />}
                  title="No evaluations yet"
                  description="Complete a standardized OSCE clinical assessment to benchmark your skills."
                  action={
                    <Link href="/dashboard/student/assessments">
                      <Button variant="outline" size="sm" className="text-xs rounded-xl">
                        <span>Take Assessment</span>
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  }
                />
              ) : (
                recentAttempts.slice(0, 3).map((att) => {
                  const isMet = att.percentage >= 80;
                  const isPartial = att.percentage >= 50 && att.percentage < 80;

                  return (
                    <Link
                      key={att.id}
                      href={`/dashboard/student/assessments/${att.assessment_id}/result`}
                      className="block"
                    >
                      <div className="flex items-start justify-between p-3.5 border border-stone-200/70 rounded-xl bg-[#FAF7F0]/50 hover:bg-emerald-50/60 hover:border-emerald-300 transition-all group">
                        <div className="flex gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-100/70 flex items-center justify-center text-[#0E382B] shrink-0 font-bold">
                            <Sparkles className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-[#14261C] group-hover:text-[#0E382B] transition-colors line-clamp-1">
                              {att.assessment?.title || "Skill Evaluation"}
                            </h4>
                            <p className="text-[11px] text-stone-500 mt-0.5">
                              {att.submitted_at
                                ? `Completed ${new Date(att.submitted_at).toLocaleDateString()}`
                                : "Submitted"}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0 pl-2">
                          <span className="text-sm font-extrabold text-[#0E382B]">
                            {att.percentage}%
                          </span>
                          <AyushBadge
                            variant={isMet ? "forest" : isPartial ? "gold" : "danger"}
                            size="sm"
                            className="mt-1"
                          >
                            {isMet ? "MET (80%+)" : isPartial ? "PARTIAL" : "REVIEW"}
                          </AyushBadge>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <Link href="/dashboard/student/assessments" className="mt-4">
            <Button variant="outline" size="sm" className="w-full text-xs font-semibold py-2 rounded-xl">
              View All Assessments
            </Button>
          </Link>
        </AyushCard>
      </div>

      {/* Recommended Industry Learning & Training */}
      {recommendedPrograms.length > 0 && (
        <AyushCard className="p-6">
          <div className="flex items-center justify-between mb-4 border-b border-stone-200/70 pb-3">
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                Skill-Bridge Learning Programs
              </AyushCardTitle>
              <AyushCardDescription>
                Industry-sponsored courses targeting your specific competency gaps
              </AyushCardDescription>
            </div>
            <Link
              href="/dashboard/student/learning"
              className="text-xs font-bold text-[#0E382B] hover:underline flex items-center gap-1"
            >
              <span>Explore All Learning</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedPrograms.map((prog) => (
              <Link
                key={prog.id}
                href={`/dashboard/student/learning/${prog.id}`}
                className="block p-4 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <AyushBadge variant="forest" size="sm">
                    {prog.program_type}
                  </AyushBadge>
                  <AyushBadge variant="gold" size="sm">
                    Closes Skill Gap
                  </AyushBadge>
                </div>
                <h4 className="text-xs font-bold text-[#14261C] group-hover:text-[#0E382B] transition-colors line-clamp-1">
                  {prog.title}
                </h4>
                <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
                  {prog.company_name || "AYUSH Healthcare Partner"} &bull; {prog.duration}
                </p>
              </Link>
            ))}
          </div>
        </AyushCard>
      )}

      {/* Applications Quick Overview */}
      {applications.length > 0 && (
        <AyushCard className="p-6">
          <div className="flex items-center justify-between mb-4 border-b border-stone-200/70 pb-3">
            <div>
              <AyushCardTitle className="text-base sm:text-lg">
                Active Tracked Applications
              </AyushCardTitle>
              <AyushCardDescription>Your real-time recruitment lifecycle status</AyushCardDescription>
            </div>
            <Link
              href="/dashboard/student/applications"
              className="text-xs font-bold text-[#0E382B] hover:underline flex items-center gap-1"
            >
              <span>View All ({applications.length})</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {applications.slice(0, 3).map((app) => (
              <Link
                key={app.id}
                href={`/dashboard/student/applications/${app.id}`}
                className="block p-4 rounded-xl border border-stone-200/80 bg-[#FAF7F0]/40 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <AyushBadge
                    variant={
                      app.status === "applied"
                        ? "forest"
                        : app.status === "interview" || app.status === "shortlisted"
                        ? "herbal"
                        : app.status === "selected" || app.status === "completed"
                        ? "gold"
                        : "sage"
                    }
                    size="sm"
                  >
                    {app.status}
                  </AyushBadge>
                  <span className="text-[11px] text-stone-400 font-medium flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : "Tracked"}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#14261C] group-hover:text-[#0E382B] transition-colors line-clamp-1">
                  {app.opportunity?.title || "Clinical Placement"}
                </h4>
                <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
                  {app.opportunity?.company_name || "AYUSH Healthcare"}
                </p>
              </Link>
            ))}
          </div>
        </AyushCard>
      )}

      {/* Bottom Section: Recommended Opportunities for You */}
      <div>
        <AyushSectionHeader
          title="Matched Industry Opportunities"
          subtitle="Grounded in your authoritative AYUSH clinical competencies and verified evidence"
          action={
            <Link
              href="/dashboard/student/opportunities"
              className="text-xs font-bold text-[#0E382B] hover:underline flex items-center gap-1"
            >
              <span>View All Opportunities</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          }
          className="mb-4"
        />

        {topOpportunities.length === 0 ? (
          <AyushEmptyState
            title="No matching opportunities yet"
            description="Complete clinical skill assessments to automatically match with industry openings."
            action={
              <Link href="/dashboard/student/assessments">
                <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white rounded-xl text-xs">
                  Take Assessment
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {topOpportunities.map((opp) => {
              const matchScore = opp.match.matchScore;
              return (
                <AyushCard
                  key={opp.id}
                  className="p-5 hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100/70 flex items-center justify-center text-[#0E382B] border border-emerald-200/60">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <AyushBadge
                        variant={matchScore >= 80 ? "forest" : matchScore >= 50 ? "gold" : "sage"}
                        size="sm"
                      >
                        <Sparkles className="h-3 w-3 mr-0.5" /> {matchScore}% Match
                      </AyushBadge>
                    </div>
                    <h4 className="text-sm font-bold text-[#14261C] line-clamp-1 mb-1">
                      {opp.title}
                    </h4>
                    <p className="text-xs text-stone-500 flex items-center gap-1 line-clamp-1">
                      <MapPin className="h-3 w-3 shrink-0 text-[#B85D38]" />
                      <span>{opp.company_name} &bull; {opp.location}</span>
                    </p>
                  </div>

                  <Link href={`/dashboard/student/opportunities/${opp.id}`} className="mt-5">
                    <Button
                      size="sm"
                      className="w-full bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs h-9 shadow-sm rounded-xl"
                    >
                      <span>{opp.match.applicationReady ? "Direct Apply (100% Ready)" : "View Compatibility"}</span>
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </Link>
                </AyushCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

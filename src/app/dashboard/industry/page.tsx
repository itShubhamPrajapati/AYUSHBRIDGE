import Link from "next/link";
import {
  Briefcase,
  Users,
  Plus,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  UserCheck,
  Building2,
  Calendar,
} from "lucide-react";
import { requireRole } from "@/lib/auth/authorization";
import { getIndustryOpportunitiesAction } from "@/lib/opportunity/actions";
import { getIndustryRecruitmentAnalyticsAction } from "@/lib/recruitment/actions";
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

export default async function IndustryDashboardPage() {
  const profile = await requireRole("industry");

  const [oppRes, analyticsRes] = await Promise.all([
    getIndustryOpportunitiesAction(),
    getIndustryRecruitmentAnalyticsAction(),
  ]);

  const opportunities = oppRes.opportunities || [];
  const analytics = analyticsRes.analytics;

  const totalOpps = opportunities.length || 0;
  const publishedCount = opportunities.filter((o) => o.status === "published").length || 0;
  const draftCount = opportunities.filter((o) => o.status === "draft").length || 0;
  const totalApps = analytics?.totalApplications || 0;
  const inPipeline = (analytics?.screeningCount || 0) + (analytics?.shortlistedCount || 0) + (analytics?.interviewCount || 0);
  const selectedAndCompleted = (analytics?.selectedCount || 0) + (analytics?.completedCount || 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Hero */}
      <AyushHero
        badgeText="Verified Industry Partner"
        title={`Enterprise Talent Portal: ${profile.full_name || "AYUSH Enterprise"}`}
        subtitle="Manage clinical recruitment pipelines, review verified candidate portfolios, inspect standardized OSCE evidence, and issue deterministic job offers."
        actions={
          <>
            <Link href="/dashboard/industry/recruitment">
              <Button size="sm" variant="outline" className="font-bold text-xs rounded-xl bg-white/20 hover:bg-white/30 border-emerald-600/40 text-white">
                <BarChart3 className="h-4 w-4 mr-1.5 text-[#E6C687]" />
                <span>Recruitment Funnel</span>
              </Button>
            </Link>
            <Link href="/dashboard/industry/collaboration">
              <Button size="sm" variant="outline" className="font-bold text-xs rounded-xl bg-white/20 hover:bg-white/30 border-emerald-600/40 text-white">
                <Building2 className="h-4 w-4 mr-1.5 text-[#E6C687]" />
                <span>Faculty Collabs</span>
              </Button>
            </Link>
            <Link href="/dashboard/industry/opportunities/new">
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs rounded-xl px-4 border border-[#184F3E]">
                <Plus className="h-4 w-4 mr-1.5 text-[#E6C687]" />
                <span>Post Opportunity</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <AyushMetric
          label="Active Opportunities"
          value={publishedCount}
          subtext={`${draftCount} drafts · ${totalOpps} total`}
          icon={<Briefcase className="h-5 w-5" />}
          accentColor="forest"
        />
        <AyushMetric
          label="Applications Received"
          value={totalApps}
          subtext={`${analytics?.appliedCount || 0} pending review`}
          icon={<Users className="h-5 w-5" />}
          accentColor="herbal"
        />
        <AyushMetric
          label="In Candidate Pipeline"
          value={inPipeline}
          subtext={`${analytics?.shortlistedCount || 0} shortlisted · ${analytics?.interviewCount || 0} interviews`}
          icon={<UserCheck className="h-5 w-5" />}
          accentColor="sage"
        />
        <AyushMetric
          label="Selected & Placed"
          value={selectedAndCompleted}
          subtext={`${analytics?.completedCount || 0} completed`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accentColor="gold"
        />
      </div>

      {/* Recruitment Funnel Quick Strip */}
      <AyushCard className="p-5 bg-gradient-to-r from-[#0E382B] to-[#184F3E] text-white border-[#184F3E]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <AyushBadge variant="gold" size="sm">
                Deterministic Funnel
              </AyushBadge>
              <h2 className="text-base font-bold text-white">Active Recruitment Pipeline</h2>
            </div>
            <p className="text-xs text-stone-200 mt-1">
              Shortlist Rate: <strong className="text-white">{analytics?.shortlistRate || 0}%</strong> · Interview Rate: <strong className="text-white">{analytics?.interviewRate || 0}%</strong> · Selection Rate: <strong className="text-white">{analytics?.selectionRate || 0}%</strong>
            </p>
          </div>
          <Link href="/dashboard/industry/recruitment">
            <Button size="sm" className="bg-[#FAF7F0] hover:bg-white text-[#0E382B] text-xs font-bold rounded-xl gap-1 shadow-xs">
              <span>View Full Funnel</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </AyushCard>

      {/* Active Opportunities Table */}
      <AyushCard className="p-6">
        <div className="border-b border-stone-200/70 pb-4 flex items-center justify-between">
          <div>
            <AyushCardTitle className="text-base sm:text-lg">
              Published Roles & Candidate Pools
            </AyushCardTitle>
            <AyushCardDescription>
              Review verified candidates, inspect skill match breakdowns, and record interview decisions.
            </AyushCardDescription>
          </div>
          <Link href="/dashboard/industry/opportunities">
            <Button variant="ghost" size="sm" className="text-xs text-stone-600 font-bold gap-1">
              <span>Manage Roles</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {opportunities.length === 0 ? (
          <AyushEmptyState
            icon={<Briefcase className="h-8 w-8" />}
            title="No Opportunities Posted Yet"
            description="Post your first internship or clinical opening to begin receiving verified student applications."
            action={
              <Link href="/dashboard/industry/opportunities/new">
                <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs gap-1.5 rounded-xl">
                  <Plus className="h-4 w-4" /> Post Opportunity
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-stone-100 pt-2">
            {opportunities.map((opp) => {
              const oppAnalytics = analytics?.opportunityBreakdown.find((o) => o.opportunityId === opp.id);
              const appCount = oppAnalytics?.totalApplications || 0;
              const shortlisted = oppAnalytics?.shortlistedCount || 0;
              const selected = oppAnalytics?.selectedCount || 0;
              const match100 = oppAnalytics?.match100Count || 0;

              return (
                <div key={opp.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#FAF7F0]/50 transition-colors rounded-xl px-2">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-[#14261C] truncate">
                        {opp.title}
                      </h3>
                      <AyushBadge variant="parchment" size="sm" className="capitalize">
                        {opp.opportunity_type.replace(/_/g, " ")}
                      </AyushBadge>
                      <AyushBadge
                        variant={opp.status === "published" ? "forest" : "outline"}
                        size="sm"
                      >
                        {opp.status}
                      </AyushBadge>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-stone-500 flex-wrap">
                      <span>{opp.domain}</span>
                      <span>·</span>
                      <span>{opp.location || "Pan-India"} ({opp.work_mode})</span>
                      {opp.deadline && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-[#B85D38]" />
                            Deadline: {new Date(opp.deadline).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-bold text-[#14261C]">
                        {appCount} Applicants
                      </div>
                      <div className="text-[10px] text-stone-400 font-medium">
                        {match100} Direct Apply · {shortlisted} Shortlisted · {selected} Selected
                      </div>
                    </div>

                    <Link href={`/dashboard/industry/opportunities/${opp.id}/candidates`}>
                      <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs gap-1 rounded-xl px-3.5 shadow-xs">
                        <span>Candidate Pool</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AyushCard>
    </div>
  );
}

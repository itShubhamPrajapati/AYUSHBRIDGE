import Link from "next/link";
import {
  Briefcase,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  Building2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  BrainCircuit,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AyushCard,
  AyushBadge,
  AyushHero,
  AyushEmptyState,
} from "@/components/ayush";
import { getOpportunitiesAction } from "@/lib/opportunity/actions";

export default async function StudentOpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : undefined;
  const type = typeof params.type === "string" ? (params.type as unknown as never) : undefined;
  const domain = typeof params.domain === "string" ? params.domain : undefined;
  const workMode = typeof params.mode === "string" ? (params.mode as unknown as never) : undefined;
  const sortBy = typeof params.sort === "string" ? (params.sort as unknown as never) : "best_match";

  const res = await getOpportunitiesAction({
    query,
    type,
    domain,
    work_mode: workMode,
    sort_by: sortBy,
  });

  if (!res.success) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Alert variant="destructive" className="border-red-300">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-sm font-semibold">Database Error: Failed to Load Opportunities</AlertTitle>
          <AlertDescription className="text-xs mt-1">
            {res.error || "An unexpected error occurred while querying the opportunity database."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const opportunities = res.opportunities || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <AyushHero
        badgeText="100% Deterministic Match & Direct Apply"
        title="AYUSH Career Opportunities"
        subtitle="Discover verified clinical research fellowships, hospital rotations, and industry R&D apprenticeships. Matches are scored deterministically against your live Skill Genome and verified evidence."
        actions={
          <Link href="/dashboard/student/skills">
            <Button variant="outline" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-emerald-600/40 text-xs rounded-xl font-bold">
              <BrainCircuit className="h-3.5 w-3.5 mr-1.5 text-[#E6C687]" />
              <span>View Skill Genome</span>
            </Button>
          </Link>
        }
      />

      {/* Filter / Search Bar */}
      <AyushCard className="p-4">
        <form method="GET" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
            <input
              type="text"
              name="q"
              defaultValue={query || ""}
              placeholder="Search by role, company, or domain..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-stone-200 bg-[#FAF7F0]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B]"
            />
          </div>

          <div>
            <select
              name="domain"
              defaultValue={domain || ""}
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-[#FAF7F0]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-stone-700"
            >
              <option value="">All Domains</option>
              <option value="Ayurveda Clinical Research">Clinical Research</option>
              <option value="Herbal Drug Formulation">Herbal Drug R&D</option>
              <option value="AYUSH Health Informatics">Health Informatics</option>
              <option value="Clinical Ayurveda">Clinical Practice</option>
            </select>
          </div>

          <div>
            <select
              name="mode"
              defaultValue={workMode || ""}
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-[#FAF7F0]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-stone-700"
            >
              <option value="">All Work Modes</option>
              <option value="on_site">On-Site</option>
              <option value="hybrid">Hybrid</option>
              <option value="remote">Remote</option>
            </select>
          </div>

          <div className="flex gap-2">
            <select
              name="sort"
              defaultValue={sortBy || "best_match"}
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-[#FAF7F0]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E382B] text-stone-700"
            >
              <option value="best_match">Best Skill Match</option>
              <option value="deadline">Closest Deadline</option>
              <option value="newest">Recently Posted</option>
            </select>
            <Button type="submit" size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs px-3.5 rounded-xl font-bold">
              <Filter className="h-3.5 w-3.5 mr-1 text-[#E6C687]" /> Filter
            </Button>
          </div>
        </form>
      </AyushCard>

      {/* Opportunity Cards Grid */}
      {opportunities.length === 0 ? (
        <AyushEmptyState
          icon={<Briefcase className="h-8 w-8" />}
          title="No Opportunities Found"
          description="Try adjusting your search terms, domain filters, or work mode preferences."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {opportunities.map((opp) => {
            const matchScore = opp.match.matchScore;
            const matchCoverage = opp.match.matchCoverage;
            const isEligible = opp.match.eligibility.eligible;
            const isReady = opp.match.applicationReady;

            return (
              <AyushCard
                key={opp.id}
                className="group flex flex-col justify-between p-5 hover:border-[#0E382B] hover:shadow-md transition-all"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100/70 text-[#0E382B] border border-emerald-200/60 font-bold">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#14261C]">
                            {opp.company_name}
                          </span>
                          {opp.is_demo && (
                            <AyushBadge variant="gold" size="sm">
                              Demo Role
                            </AyushBadge>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-1.5 mt-0.5">
                          <MapPin className="h-3 w-3 text-[#B85D38]" />
                          <span>{opp.location}</span>
                          <span>•</span>
                          <span className="capitalize">{opp.work_mode.replace("_", "-")}</span>
                        </div>
                      </div>
                    </div>

                    {/* Match Score */}
                    <div className="text-right">
                      <AyushBadge
                        variant={matchScore >= 80 ? "forest" : matchScore >= 50 ? "gold" : "sage"}
                        size="md"
                        className="font-bold"
                      >
                        <Sparkles className="h-3 w-3 mr-0.5" />
                        <span>{matchScore}% Match</span>
                      </AyushBadge>
                      <div className="text-[10px] text-stone-400 mt-0.5 font-medium">
                        Coverage: {matchCoverage}%
                      </div>
                    </div>
                  </div>

                  {/* Title & Domain */}
                  <Link href={`/dashboard/student/opportunities/${opp.id}`}>
                    <h2 className="text-base font-bold text-[#14261C] group-hover:text-[#0E382B] transition-colors">
                      {opp.title}
                    </h2>
                  </Link>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    <AyushBadge variant="parchment" size="sm" className="capitalize">
                      {opp.opportunity_type.replace(/_/g, " ")}
                    </AyushBadge>
                    <AyushBadge variant="parchment" size="sm">
                      {opp.domain}
                    </AyushBadge>

                    {isEligible ? (
                      <AyushBadge variant="success" size="sm">
                        <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" /> Eligible: PASS
                      </AyushBadge>
                    ) : (
                      <AyushBadge variant="danger" size="sm">
                        <AlertCircle className="h-2.5 w-2.5 mr-0.5" /> Ineligible
                      </AyushBadge>
                    )}

                    {isReady ? (
                      <AyushBadge variant="forest" size="sm">
                        <ShieldCheck className="h-2.5 w-2.5 mr-0.5" /> Direct Apply Ready
                      </AyushBadge>
                    ) : (
                      <AyushBadge variant="outline" size="sm">
                        <ShieldAlert className="h-2.5 w-2.5 mr-0.5 text-amber-500" /> Pending Criteria
                      </AyushBadge>
                    )}
                  </div>

                  <p className="text-xs text-stone-600 mt-3 line-clamp-2 leading-relaxed">
                    {opp.description}
                  </p>

                  {/* Required Skills Badges */}
                  <div className="mt-4 pt-3 border-t border-stone-100">
                    <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                      Required Skills:
                    </span>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {opp.skills?.slice(0, 4).map((os) => {
                        const isSkillMet = opp.match.satisfiedSkills.some(
                          (sm) => sm.skill.id === os.skill_id
                        );
                        return (
                          <AyushBadge
                            key={os.id}
                            variant={isSkillMet ? "forest" : "parchment"}
                            size="sm"
                          >
                            {os.skill?.name || "Skill"}
                            {os.is_mandatory && " *"}
                          </AyushBadge>
                        );
                      })}
                      {(opp.skills?.length || 0) > 4 && (
                        <span className="text-[10px] text-stone-400 self-center">
                          +{(opp.skills?.length || 0) - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-stone-400 font-medium flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      Deadline: {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : "Rolling"}
                    </span>
                  </div>

                  <Link href={`/dashboard/student/opportunities/${opp.id}`}>
                    <Button
                      size="sm"
                      className={`text-xs font-bold rounded-xl px-4 shadow-xs ${
                        isReady
                          ? "bg-[#0E382B] hover:bg-[#184F3E] text-white"
                          : "bg-stone-800 hover:bg-stone-900 text-white"
                      }`}
                    >
                      <span>{isReady ? "Direct Apply" : "View Compatibility"}</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </AyushCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

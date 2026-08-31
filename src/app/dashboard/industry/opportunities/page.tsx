import Link from "next/link";
import {
  Briefcase,
  Plus,
  Users,
  Clock,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getIndustryOpportunitiesAction } from "@/lib/opportunity/actions";

export default async function IndustryOpportunitiesPage() {
  const res = await getIndustryOpportunitiesAction();
  const opportunities = res.opportunities || [];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge className="bg-emerald-100 text-[#0E382B] border-emerald-300">
                Industry Portal
              </Badge>
              <span className="text-xs text-stone-500">AYUSH Talent Discovery</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
              Opportunity Governance & Candidate Discovery
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
              Post industry clinical roles, research fellowships, and internships with structured
              competency requirements and discover verified, eligible AYUSH candidates.
            </p>
          </div>
          <Link href="/dashboard/industry/opportunities/new">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs gap-1.5">
              <Plus className="h-4 w-4" /> Post New Opportunity
            </Button>
          </Link>
        </div>
      </div>

      {/* Opportunity List */}
      {opportunities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 p-12 text-center bg-white">
          <Briefcase className="mx-auto h-10 w-10 text-stone-400 mb-3" />
          <h3 className="text-sm font-semibold text-stone-800">
            No Opportunities Posted Yet
          </h3>
          <p className="text-xs text-stone-500 mt-1 mb-4">
            Create your first clinical fellowship, research trainee, or informatics role.
          </p>
          <Link href="/dashboard/industry/opportunities/new">
            <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs">
              <Plus className="h-4 w-4 mr-1.5" /> Post Opportunity
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs transition-all hover:border-stone-300"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge
                      variant={opp.status === "published" ? "default" : "outline"}
                      className={`text-[10px] capitalize ${
                        opp.status === "published" ? "bg-[#0E382B] text-white" : ""
                      }`}
                    >
                      {opp.status}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {opp.opportunity_type.replace(/_/g, " ")}
                    </Badge>
                    {opp.is_demo && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-300">
                        Demo Role
                      </Badge>
                    )}
                    <span className="text-[11px] text-stone-400">
                      Posted on {new Date(opp.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-stone-900">
                    {opp.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-stone-500 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-stone-400" />
                      {opp.location}
                    </span>
                    <span>•</span>
                    <span className="capitalize">{opp.work_mode.replace("_", "-")}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-stone-400" />
                      {opp.duration}
                    </span>
                    {opp.stipend && (
                      <>
                        <span>•</span>
                        <span className="font-medium text-stone-700">
                          {opp.stipend}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link href={`/dashboard/industry/opportunities/${opp.id}/candidates`}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs gap-1.5 border-emerald-300 text-[#0E382B] hover:bg-emerald-50"
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>View Ranked Candidates</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

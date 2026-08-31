import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Users,
  Globe,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth/authorization";
import {
  getOpportunityApplicantsAction,
  publishCollaborationOpportunityAction,
  closeCollaborationOpportunityAction,
} from "@/lib/collaboration/actions";
import { ApplicantReviewControls } from "./applicant-review-controls";

export default async function IndustryOpportunityApplicantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("industry");
  const { id } = await params;

  const res = await getOpportunityApplicantsAction(id);

  if (!res.success || !res.opportunity) {
    notFound();
  }

  const opp = res.opportunity;
  const applicants = res.applicants || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <Link
          href="/dashboard/industry/collaboration"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Collaborations
        </Link>
      </div>

      {/* Opportunity Overview Card */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border border-emerald-200">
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

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {opp.title}
          </h1>

          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Duration: {opp.duration}</span>
            <span>&bull;</span>
            <span>Capacity: {opp.capacity}</span>
            <span>&bull;</span>
            <span>Applicants: {applicants.length}</span>
          </div>
        </div>

        {/* Status Actions */}
        <div className="flex items-center gap-2">
          {opp.status === "draft" && (
            <form
              action={async () => {
                "use server";
                await publishCollaborationOpportunityAction(opp.id);
              }}
            >
              <Button size="sm" className="bg-[#0E382B] hover:bg-[#184F3E] text-white text-xs font-semibold gap-1">
                <Globe className="h-3 w-3" />
                <span>Publish Opportunity</span>
              </Button>
            </form>
          )}

          {opp.status === "published" && (
            <form
              action={async () => {
                "use server";
                await closeCollaborationOpportunityAction(opp.id);
              }}
            >
              <Button size="sm" variant="outline" className="text-xs font-semibold gap-1 border-slate-300">
                <Lock className="h-3 w-3" />
                <span>Close Registrations</span>
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* Applicants Ledger */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-sm font-bold text-slate-900">
            Faculty Applicants ({applicants.length})
          </h2>
        </div>

        {applicants.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-2">
            <Users className="h-8 w-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">
              No faculty applications received yet
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Once published, faculty academicians meeting your eligibility parameters will submit expressions of interest.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {applicants.map((app) => (
              <ApplicantReviewControls key={app.id} application={app} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

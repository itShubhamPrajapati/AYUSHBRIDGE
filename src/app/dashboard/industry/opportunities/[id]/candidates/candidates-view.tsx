"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { reviewStudentApplicationAction } from "@/lib/recruitment/actions";
import type {
  OpportunityWithSkills,
  RecruiterCandidateView,
  ApplicationStatus,
} from "@/types/domain";

interface CandidatesViewProps {
  opportunity: OpportunityWithSkills;
  initialCandidates: RecruiterCandidateView[];
}

export function CandidatesView({
  opportunity,
  initialCandidates,
}: CandidatesViewProps) {
  const [candidates, setCandidates] = useState<RecruiterCandidateView[]>(initialCandidates);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [matchFilter, setMatchFilter] = useState<string>("all");
  const [eligibleOnly, setEligibleOnly] = useState<boolean>(false);
  const [mandatoryOnly, setMandatoryOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Filter candidates
  const filtered = candidates.filter((c) => {
    if (statusFilter !== "all" && c.currentStatus !== statusFilter) return false;
    if (matchFilter === "100" && c.matchScore < 100) return false;
    if (matchFilter === "90" && c.matchScore < 90) return false;
    if (matchFilter === "80" && c.matchScore < 80) return false;
    if (eligibleOnly && !c.isEligible) return false;
    if (mandatoryOnly && c.mandatorySkillsMetCount < c.mandatorySkillsTotal) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = c.candidateName.toLowerCase().includes(q);
      const matchProg = c.academicProgram.toLowerCase().includes(q);
      const matchInst = c.institutionName.toLowerCase().includes(q);
      if (!matchName && !matchProg && !matchInst) return false;
    }
    return true;
  });

  const handleQuickStatusChange = async (
    applicationId: string,
    nextStatus: ApplicationStatus,
    note?: string
  ) => {
    setUpdatingId(applicationId);
    try {
      const res = await reviewStudentApplicationAction({
        applicationId,
        nextStatus,
        recruiterNote: note || `Updated to ${nextStatus}`,
      });

      if (res.success && res.updatedStatus) {
        setCandidates((prev) =>
          prev.map((item) =>
            item.applicationId === applicationId
              ? { ...item, currentStatus: res.updatedStatus! }
              : item
          )
        );
      } else {
        alert(res.error || "Failed to update status");
      }
    } catch {
      alert("Error updating application status");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case "applied":
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px]">Applied</Badge>;
      case "screening":
        return <Badge className="bg-purple-50 text-purple-700 border-purple-200 text-[10px]">Screening</Badge>;
      case "shortlisted":
        return <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">Shortlisted</Badge>;
      case "interview":
        return <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-[10px]">Interview</Badge>;
      case "selected":
        return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">Selected</Badge>;
      case "completed":
        return <Badge className="bg-teal-50 text-teal-700 border-teal-200 text-[10px]">Completed</Badge>;
      case "rejected":
        return <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-[10px]">Rejected</Badge>;
      case "withdrawn":
        return <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-[10px]">Withdrawn</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px]">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/industry/opportunities"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Opportunities
        </Link>
        <Link
          href="/dashboard/industry/recruitment"
          className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold hover:underline"
        >
          <span>Recruitment Funnel</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Opportunity Summary Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200">
                Recruitment Pool
              </Badge>
              <Badge variant="outline" className="text-[10px] capitalize">
                {opportunity.opportunity_type.replace(/_/g, " ")}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {opportunity.domain}
              </Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Candidate Pool: {opportunity.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Review received student applications, evaluate deterministic skill match & eligibility, and manage the candidate selection lifecycle.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
                Total Applicants
              </div>
              <div className="text-xl font-bold text-slate-900">
                {candidates.length} Profiles
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Notice Card */}
      <div className="rounded-lg bg-blue-50/70 border border-blue-200/80 p-3.5 text-xs text-blue-900 flex items-center gap-2.5">
        <Lock className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          <strong>Privacy-Preserved Candidate Projection:</strong> Recruiter views display verified skill profiles, evidence proofs, academic eligibility, and portfolio highlights. Private contact phone numbers, unshared files, and raw secret answers remain protected.
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search candidates by name, degree, or institution..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Filter className="h-3.5 w-3.5" />
              <span>Status:</span>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-md border border-slate-200 bg-white font-medium text-slate-700"
            >
              <option value="all">All Stages ({candidates.length})</option>
              <option value="applied">Applied ({candidates.filter((c) => c.currentStatus === "applied").length})</option>
              <option value="screening">Screening ({candidates.filter((c) => c.currentStatus === "screening").length})</option>
              <option value="shortlisted">Shortlisted ({candidates.filter((c) => c.currentStatus === "shortlisted").length})</option>
              <option value="interview">Interview ({candidates.filter((c) => c.currentStatus === "interview").length})</option>
              <option value="selected">Selected ({candidates.filter((c) => c.currentStatus === "selected").length})</option>
              <option value="completed">Completed ({candidates.filter((c) => c.currentStatus === "completed").length})</option>
              <option value="rejected">Rejected ({candidates.filter((c) => c.currentStatus === "rejected").length})</option>
            </select>

            <select
              value={matchFilter}
              onChange={(e) => setMatchFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-md border border-slate-200 bg-white font-medium text-slate-700"
            >
              <option value="all">All Match Scores</option>
              <option value="100">100% Perfect Match</option>
              <option value="90">90%+ High Match</option>
              <option value="80">80%+ Match</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 pt-1 border-t border-slate-100 flex-wrap">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(e) => setEligibleOnly(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
            />
            <span>Eligible Only</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={mandatoryOnly}
              onChange={(e) => setMandatoryOnly(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
            />
            <span>All Mandatory Skills Met</span>
          </label>
          <span className="ml-auto text-slate-400 text-[11px]">
            Showing {filtered.length} of {candidates.length} candidate applications
          </span>
        </div>
      </div>

      {/* Candidate Applications Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <Users className="mx-auto h-10 w-10 text-slate-400 mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">
            No Candidate Applications Found
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {candidates.length === 0
              ? "No applications have been received for this opportunity yet."
              : "No candidate applications match the selected filter criteria."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Candidate & Affiliation</th>
                  <th className="py-3 px-4">Match %</th>
                  <th className="py-3 px-4">Eligibility</th>
                  <th className="py-3 px-4">Mandatory Skills</th>
                  <th className="py-3 px-4">Evidence & OSCE</th>
                  <th className="py-3 px-4">Portfolio</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((candidate) => {
                  const isUpdating = updatingId === candidate.applicationId;

                  return (
                    <tr
                      key={candidate.applicationId}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Candidate & Affiliation */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-sm">
                          {candidate.candidateName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {candidate.academicProgram} · {candidate.graduationYear || 2026}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {candidate.institutionName}
                        </div>
                      </td>

                      {/* Match % */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <Badge
                            className={`font-bold text-xs ${
                              candidate.matchScore === 100
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                : candidate.matchScore >= 80
                                ? "bg-blue-100 text-blue-800 border-blue-300"
                                : "bg-amber-100 text-amber-800 border-amber-300"
                            }`}
                          >
                            {candidate.matchScore}%
                          </Badge>
                          {candidate.isApplicationReady && (
                            <span title="100% Match & Verified - Ready to Apply">
                              <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Eligibility */}
                      <td className="py-3.5 px-4">
                        {candidate.isEligible ? (
                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] flex items-center gap-1 w-fit">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Eligible</span>
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-[10px] flex items-center gap-1 w-fit">
                            <AlertCircle className="h-3 w-3" />
                            <span>Ineligible</span>
                          </Badge>
                        )}
                      </td>

                      {/* Mandatory Skills */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">
                          {candidate.mandatorySkillsMetCount}/{candidate.mandatorySkillsTotal} Met
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {candidate.mandatorySkillsTotal === 0
                            ? "No mandatory reqs"
                            : candidate.mandatorySkillsMetCount === candidate.mandatorySkillsTotal
                            ? "All requirements met"
                            : `${candidate.mandatorySkillsTotal - candidate.mandatorySkillsMetCount} missing/below`}
                        </div>
                      </td>

                      {/* Evidence & Assessment */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>{candidate.verifiedSkillsCount} verified skills</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {candidate.assessmentsCompletedCount > 0
                            ? `OSCE Avg: ${candidate.averageAssessmentScore}%`
                            : "No OSCE submitted"}
                        </div>
                      </td>

                      {/* Portfolio Preview */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 text-slate-700 font-medium">
                          <BookOpen className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                          <span>{candidate.portfolioCompletenessScore}% Complete</span>
                        </div>
                        {candidate.hasPublicPortfolio && candidate.portfolioShareToken && (
                          <Link
                            href={`/portfolio/${candidate.portfolioShareToken}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-[10px] text-emerald-600 hover:underline mt-0.5"
                          >
                            <span>Public Link</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </Link>
                        )}
                      </td>

                      {/* Current Stage */}
                      <td className="py-3.5 px-4">
                        {getStatusBadge(candidate.currentStatus)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <Link
                            href={`/dashboard/industry/opportunities/${opportunity.id}/candidates/${candidate.applicationId}`}
                          >
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-8 px-2.5 font-semibold text-slate-700"
                            >
                              <span>Dossier</span>
                              <ArrowRight className="h-3 w-3 ml-1" />
                            </Button>
                          </Link>

                          {/* Stage Transition Quick Actions */}
                          {candidate.currentStatus === "applied" && (
                            <Button
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleQuickStatusChange(candidate.applicationId, "screening")}
                              className="text-[11px] h-8 px-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium"
                            >
                              Screen
                            </Button>
                          )}

                          {candidate.currentStatus === "screening" && (
                            <Button
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleQuickStatusChange(candidate.applicationId, "shortlisted")}
                              className="text-[11px] h-8 px-2.5 bg-amber-700 hover:bg-amber-800 text-white font-medium"
                            >
                              Shortlist
                            </Button>
                          )}

                          {candidate.currentStatus === "shortlisted" && (
                            <Button
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleQuickStatusChange(candidate.applicationId, "interview")}
                              className="text-[11px] h-8 px-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-medium"
                            >
                              Interview
                            </Button>
                          )}

                          {candidate.currentStatus === "interview" && (
                            <Button
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleQuickStatusChange(candidate.applicationId, "selected")}
                              className="text-[11px] h-8 px-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium"
                            >
                              Select
                            </Button>
                          )}

                          {candidate.currentStatus === "selected" && (
                            <Button
                              size="sm"
                              disabled={isUpdating}
                              onClick={() =>
                                handleQuickStatusChange(
                                  candidate.applicationId,
                                  "completed",
                                  "Internship successfully completed."
                                )
                              }
                              className="text-[11px] h-8 px-2.5 bg-teal-700 hover:bg-teal-800 text-white font-medium"
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

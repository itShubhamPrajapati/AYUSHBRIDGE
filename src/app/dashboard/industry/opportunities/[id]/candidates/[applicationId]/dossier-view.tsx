"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen,
  ExternalLink,
  Award,
  Briefcase,
  History,
  FileCheck2,
  BrainCircuit,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { reviewStudentApplicationAction } from "@/lib/recruitment/actions";
import {
  ALLOWED_RECRUITER_TRANSITIONS,
} from "@/lib/validation/application";
import type {
  OpportunityWithSkills,
  RecruiterCandidateView,
  ApplicationStatus,
} from "@/types/domain";

interface DossierViewProps {
  opportunity: OpportunityWithSkills;
  initialCandidate: RecruiterCandidateView;
}

export function CandidateDossierView({
  opportunity,
  initialCandidate,
}: DossierViewProps) {
  const [candidate, setCandidate] = useState<RecruiterCandidateView>(initialCandidate);
  const [selectedNextStatus, setSelectedNextStatus] = useState<ApplicationStatus | "">("");
  const [recruiterNote, setRecruiterNote] = useState<string>(candidate.recruiterNotes || "");
  const [placementOutcome, setPlacementOutcome] = useState<string>(candidate.placementOutcome || "");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);

  const allowedTransitions = ALLOWED_RECRUITER_TRANSITIONS[candidate.currentStatus] || [];

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNextStatus) return;

    setIsSubmitting(true);
    setActionSuccessMessage(null);
    setActionErrorMessage(null);

    try {
      const res = await reviewStudentApplicationAction({
        applicationId: candidate.applicationId,
        nextStatus: selectedNextStatus as ApplicationStatus,
        recruiterNote: recruiterNote || undefined,
        placementOutcome: selectedNextStatus === "completed" ? placementOutcome : undefined,
      });

      if (res.success && res.updatedStatus) {
        setActionSuccessMessage(`Application successfully transitioned to ${res.updatedStatus.toUpperCase()}`);
        setCandidate((prev) => ({
          ...prev,
          currentStatus: res.updatedStatus!,
          recruiterNotes: recruiterNote,
          placementOutcome: selectedNextStatus === "completed" ? placementOutcome : prev.placementOutcome,
          statusHistory: [
            ...prev.statusHistory,
            {
              id: `hist-${Date.now()}`,
              application_id: prev.applicationId,
              from_status: prev.currentStatus,
              to_status: res.updatedStatus!,
              changed_by: "current-recruiter",
              note: recruiterNote || `Status updated to ${res.updatedStatus}`,
              created_at: new Date().toISOString(),
              changed_by_name: "You (Recruiter)",
            },
          ],
        }));
        setSelectedNextStatus("");
      } else {
        setActionErrorMessage(res.error || "Failed to update application status");
      }
    } catch {
      setActionErrorMessage("An unexpected error occurred while updating status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case "applied":
        return <Badge className="bg-blue-50 text-blue-800 border-blue-200">Applied</Badge>;
      case "screening":
        return <Badge className="bg-purple-50 text-purple-800 border-purple-200">Under Screening</Badge>;
      case "shortlisted":
        return <Badge className="bg-amber-50 text-amber-800 border-amber-200">Shortlisted</Badge>;
      case "interview":
        return <Badge className="bg-indigo-50 text-indigo-800 border-indigo-200">Interview Scheduled</Badge>;
      case "selected":
        return <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200">Candidate Selected</Badge>;
      case "completed":
        return <Badge className="bg-teal-50 text-teal-800 border-teal-200">Placement Completed</Badge>;
      case "rejected":
        return <Badge className="bg-rose-50 text-rose-800 border-rose-200">Application Rejected</Badge>;
      case "withdrawn":
        return <Badge className="bg-slate-100 text-slate-700 border-slate-200">Withdrawn by Student</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Back Navigation */}
      <div>
        <Link
          href={`/dashboard/industry/opportunities/${opportunity.id}/candidates`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Candidate Pool ({opportunity.title})
        </Link>
      </div>

      {/* Candidate Dossier Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className="bg-slate-900 text-white text-xs">
                Candidate Dossier
              </Badge>
              {getStatusBadge(candidate.currentStatus)}
              {candidate.isApplicationReady && (
                <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 flex items-center gap-1 text-xs">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  <span>100% Match & Verified</span>
                </Badge>
              )}
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              {candidate.candidateName}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Applied for <strong>{opportunity.title}</strong> · {candidate.academicProgram} ({candidate.degree})
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-center">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Skill Match</div>
              <div className="text-2xl font-bold text-emerald-600">
                {candidate.matchScore}%
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Eligibility</div>
              <div className="text-xs font-bold text-slate-900 mt-1">
                {candidate.isEligible ? (
                  <span className="text-emerald-600 flex items-center gap-0.5 justify-center">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Eligible
                  </span>
                ) : (
                  <span className="text-rose-600 flex items-center gap-0.5 justify-center">
                    <AlertCircle className="h-3.5 w-3.5" /> Ineligible
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Academic Details Strip */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-medium">Institution</span>
            <span className="font-semibold text-slate-800">{candidate.institutionName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-medium">Department</span>
            <span className="font-semibold text-slate-800">{candidate.departmentName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-medium">Graduation Year</span>
            <span className="font-semibold text-slate-800">{candidate.graduationYear || "2026"}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-medium">Academic CGPA</span>
            <span className="font-semibold text-slate-800">{candidate.cgpa ? `${candidate.cgpa} / 10.0` : "8.5 / 10.0"}</span>
          </div>
        </div>
      </div>

      {/* Recruiter Action Console */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-md border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-bold">Recruiter Review & Stage Transition Console</h2>
          </div>
          <span className="text-xs text-slate-400">
            Current Stage: <strong className="text-emerald-400 uppercase">{candidate.currentStatus}</strong>
          </span>
        </div>

        {actionSuccessMessage && (
          <div className="p-3 bg-emerald-950/80 border border-emerald-700 text-emerald-200 text-xs rounded-lg flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{actionSuccessMessage}</span>
          </div>
        )}

        {actionErrorMessage && (
          <div className="p-3 bg-rose-950/80 border border-rose-700 text-rose-200 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{actionErrorMessage}</span>
          </div>
        )}

        {allowedTransitions.length === 0 ? (
          <div className="p-4 bg-slate-800/60 rounded-lg text-xs text-slate-300">
            This application is in a terminal stage (<strong>{candidate.currentStatus}</strong>). No further stage transitions are permitted.
          </div>
        ) : (
          <form onSubmit={handleStatusSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Next Recruitment Stage:
                </label>
                <select
                  value={selectedNextStatus}
                  onChange={(e) => setSelectedNextStatus(e.target.value as ApplicationStatus)}
                  required
                  className="w-full text-xs py-2 px-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">-- Choose Stage Transition --</option>
                  {allowedTransitions.map((st) => (
                    <option key={st} value={st}>
                      Move to {st.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              {selectedNextStatus === "completed" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Placement / Internship Outcome:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Clinical Research Internship completed successfully."
                    value={placementOutcome}
                    onChange={(e) => setPlacementOutcome(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Internal Recruiter Note (Private to Organization):
              </label>
              <textarea
                rows={2}
                placeholder="Add private evaluation comments, interview feedback, or onboarding notes..."
                value={recruiterNote}
                onChange={(e) => setRecruiterNote(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="submit"
                disabled={!selectedNextStatus || isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 px-5"
              >
                {isSubmitting ? "Updating..." : "Confirm Stage Transition"}
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mandatory Competencies Matrix */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Mandatory Skill Requirements
              </h2>
            </div>
            <Badge variant="outline" className="text-xs">
              {candidate.mandatorySkillsMetCount}/{candidate.mandatorySkillsTotal} Met
            </Badge>
          </div>

          {candidate.mandatorySkillsBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500">No mandatory skills defined for this opportunity.</p>
          ) : (
            <div className="space-y-2.5">
              {candidate.mandatorySkillsBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                    item.isMet
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-rose-50/50 border-rose-200"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.skillName}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Required: <span className="font-medium capitalize">{item.requiredLevel}</span> · Candidate: <span className="font-medium capitalize">{item.candidateLevel}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.isVerified && (
                      <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px]">
                        Verified
                      </Badge>
                    )}
                    {item.isMet ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-rose-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Mock Interview Advisory Summary */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-purple-600" />
              <h2 className="text-sm font-bold text-slate-900">
                AI Mock Interview Summary
              </h2>
            </div>
            <Badge className="bg-purple-50 text-purple-800 border-purple-200 text-[10px]">
              Advisory Only
            </Badge>
          </div>

          <div className="p-3 bg-purple-50/60 rounded-lg text-xs text-purple-900 border border-purple-200">
            <strong>Advisory Evaluation Notice:</strong> AI interview scores provide automated benchmark practice signals only. They have <strong>zero authority</strong> on hiring decisions or skill verification.
          </div>

          {candidate.interviewSummary && candidate.interviewSummary.completed ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-600">Mock Interview Score:</span>
                <span className="font-bold text-sm text-purple-700">
                  {candidate.interviewSummary.overallScore || 85} / 100
                </span>
              </div>

              <div>
                <span className="font-semibold text-slate-800 block mb-1">Demonstrated Strengths:</span>
                <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                  {candidate.interviewSummary.strengths.map((str, i) => (
                    <li key={i}>{str}</li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="font-semibold text-slate-800 block mb-1">Recommended Growth Areas:</span>
                <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                  {candidate.interviewSummary.improvements.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No AI mock interview recorded for this candidate profile yet.
            </p>
          )}
        </div>
      </div>

      {/* Portfolio & Evidence Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
            <BookOpen className="h-4 w-4 text-blue-500" />
            <span>Digital Portfolio</span>
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {candidate.portfolioCompletenessScore}% Complete
          </div>
          {candidate.hasPublicPortfolio && candidate.portfolioShareToken ? (
            <Link
              href={`/portfolio/${candidate.portfolioShareToken}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:underline mt-1 font-semibold"
            >
              <span>View Public Portfolio</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          ) : (
            <span className="text-[11px] text-slate-400 block mt-1">Private Portfolio Settings</span>
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
            <Award className="h-4 w-4 text-emerald-500" />
            <span>Industry Learning</span>
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {candidate.learningProgramsCompletedCount} Programs
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">Verified industry certifications</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
            <FileCheck2 className="h-4 w-4 text-indigo-500" />
            <span>Clinical OSCE Scores</span>
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {candidate.assessmentsCompletedCount > 0 ? `${candidate.averageAssessmentScore}% Avg` : "0 Submitted"}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            {candidate.assessmentsCompletedCount} standardized attempts
          </span>
        </div>
      </div>

      {/* Audit History Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-slate-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Recruitment Lifecycle Audit Trail
          </h2>
        </div>

        {candidate.statusHistory.length === 0 ? (
          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
            Initial application submitted on {candidate.appliedAt ? new Date(candidate.appliedAt).toLocaleDateString() : "recent date"}.
          </div>
        ) : (
          <div className="relative pl-6 space-y-4 border-l-2 border-slate-200 ml-2">
            {candidate.statusHistory.map((item, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-emerald-600 ring-4 ring-white" />
                <div className="text-xs font-bold text-slate-900 uppercase">
                  Stage: {item.to_status}
                </div>
                <div className="text-[11px] text-slate-500">
                  {new Date(item.created_at).toLocaleString()} · Changed by: {item.changed_by_name || "Recruiter"}
                </div>
                {item.note && (
                  <p className="text-xs text-slate-700 mt-1 bg-slate-50 p-2.5 rounded-md">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
